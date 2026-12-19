import { festivalMedia } from "../../lib/festival-media";
import "server-only";
import { isGender, recruitment, vacancies } from "@/lib/recruitment.mjs";
import { productionRead } from "./production";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Prisma, TravelPackage, Festival, Application } from "@/generated/prisma/client";
import { ApiError, profileInput, type Profile } from "./validation";
import { ownSleigh, submittedPairs } from "./sleigh";
import { seatsFor } from "@/lib/couples";
import { validConfig } from "@/lib/sleigh-config";
import { errorStatus } from "./constants";
type Tx = Prisma.TransactionClient;
const withRiders = {
  festival: true,
  applications: {
    where: { status: { not: "cancelled" } },
    select: { accountId: true, account: { select: { profile: true } } },
  },
} as const;
type Package = TravelPackage & {
  festival: Festival;
  applications: { accountId: string; account: { profile: Prisma.JsonValue } }[];
};
function countsFor(p: Package) {
  return p.scheduleStatus === "confirmed"
    ? recruitment(
        p.recruitmentTarget,
        p.capacity,
        p.registeredCount,
        p.applications.map((a) => (a.account.profile as Profile | null)?.gender),
      )
    : null;
}
async function lockProfile(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM noel_accounts WHERE id=${id}::uuid FOR UPDATE`;
  const account = await tx.account.findUniqueOrThrow({ where: { id } });
  return account.profile as Profile | null;
}
const loopback = (host: string) => ["localhost", "127.0.0.1", "[::1]"].includes(host);
export function localDemo(request: Request) {
  try {
    return (
      process.env.NODE_ENV !== "production" &&
      process.env.NOEL_LOCAL_DEMO === "1" &&
      loopback(new URL(process.env.DATABASE_URL ?? "").hostname) &&
      loopback(new URL(request.url).hostname)
    );
  } catch {
    return false;
  }
}
async function account(request: Request, optional = false) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith("noel_session="))
    ?.slice(13);
  const s = token
    ? await db.session.findUnique({ where: { token }, include: { account: true } })
    : null;
  if (s && s.expiresAt > new Date()) return s.account;
  if (optional) return null;
  throw new ApiError("UNAUTHORIZED");
}
async function body(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 8192) throw 0;
    return JSON.parse(text);
  } catch {
    throw new ApiError("INVALID_INPUT");
  }
}
function legs(p: Package) {
  return {
    outbound: {
      origin: p.outboundOriginStop,
      destination: p.outboundDestinationStop,
      departAt: p.outboundDepartureAt,
      arriveAt: p.outboundArrivalAt,
    },
    return: {
      origin: p.returnOriginStop,
      destination: p.returnDestinationStop,
      departAt: p.returnDepartureAt,
      arriveAt: p.returnArrivalAt,
    },
  };
}
function card(p: Package, applied = false) {
  return {
    id: p.id,
    title: p.festival.title,
    category: p.category,
    imageUrl: festivalMedia(p.festival.title)?.image ?? null,
    date: p.visitDate?.toISOString().slice(0, 10) ?? null,
    departureRegion: p.originCity,
    fare: p.roundTripFareKrw,
    ageMin: p.ageMin,
    ageMax: p.ageMax,
    joined: p.registeredCount,
    counts: countsFor(p),
    target: p.recruitmentTarget,
    capacity: p.capacity,
    status:
      p.recruitmentStatus === "open"
        ? "recruiting"
        : p.dispatchStatus === "confirmed"
          ? "confirmed"
          : p.recruitmentStatus,
    applied,
  };
}
function payment(a: Application) {
  return {
    deposit: a.depositPaid ? "paid" : "not_yet",
    balance: a.balancePaid ? "paid" : "not_yet",
  };
}
function application(a: Application, p: Package) {
  return {
    applicationId: a.id,
    status: a.status,
    payment: {
      ...payment(a),
      balanceAmount: (p.roundTripFareKrw ?? 10000) - 10000,
      balanceDueAt: p.balanceDueAt,
    },
    festival: { ...card(p), deadlineAt: p.recruitmentDeadline },
    stop: (p.stops as { id: string; name: string }[]).find((s) => s.id === a.stopId),
    cancelReason: a.cancelReason,
    refund: a.refund,
    refundReview: a.refund === "requested" ? "pending" : null,
    hasTicket: a.status === "ticketed",
  };
}
async function locked<T>(id: string, fn: (tx: Tx, p: Package) => Promise<T>) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM festival_travel_packages WHERE id=${id}::uuid FOR UPDATE`;
    const p = await tx.travelPackage.findUnique({ where: { id }, include: withRiders });
    if (!p) throw new ApiError("NOT_FOUND");
    return fn(tx, p);
  });
}
async function cancel(tx: Tx, id: string, reason: string) {
  return tx.application.update({
    where: { id },
    data: { status: "cancelled", cancelReason: reason, refund: "requested" },
  });
}
async function reconcile(tx: Tx, p: Package) {
  if (
    p.recruitmentStatus === "open" &&
    p.recruitmentDeadline &&
    p.recruitmentDeadline <= new Date()
  ) {
    await tx.application.updateMany({
      where: { packageId: p.id, status: { not: "cancelled" } },
      data: { status: "cancelled", cancelReason: "not_enough_people", refund: "requested" },
    });
    await tx.travelPackage.update({
      where: { id: p.id },
      data: { recruitmentStatus: "cancelled", registeredCount: 0 },
    });
  } else if (p.balanceDueAt && p.balanceDueAt <= new Date()) {
    const expired = await tx.application.updateMany({
      where: { packageId: p.id, status: "balance_due", balancePaid: false },
      data: { status: "cancelled", cancelReason: "balance_expired", refund: "requested" },
    });
    if (expired.count)
      await tx.travelPackage.update({
        where: { id: p.id },
        data: { registeredCount: { decrement: expired.count } },
      });
  }
}
export async function handle(request: Request, path: string[]): Promise<Response> {
  try {
    const method = request.method;
    const resourceId =
      path[0] === "festivals"
        ? path[1]
        : path[0] === "me" && path[1] === "applications"
          ? path[2]
          : path[0] === "demo" && path[1] === "festivals"
            ? path[2]
            : undefined;
    if (
      resourceId &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resourceId)
    )
      throw new ApiError("NOT_FOUND");
    if (process.env.NODE_ENV === "production") {
      if (path[0] === "demo") throw new ApiError("NOT_FOUND");
      if (path[0] === "me" || (path[0] === "festivals" && method !== "GET"))
        throw new ApiError("UNAUTHORIZED");
      if (path[0] === "festivals" && method === "GET" && path.length <= 2)
        return json(await productionRead(request, path));
      throw new ApiError("NOT_FOUND");
    }
    if (!["GET", "HEAD"].includes(method)) {
      const origin = request.headers.get("origin");
      if (!origin || new URL(origin).host !== request.headers.get("host"))
        throw new ApiError("FORBIDDEN");
    }
    if (path.join("/") === "demo/session" && method === "POST") {
      if (!localDemo(request)) throw new ApiError("NOT_FOUND");
      const input = await body(request);
      if (
        !Number.isInteger(input.birthYear) ||
        input.birthYear < 1900 ||
        input.birthYear > new Date().getUTCFullYear()
      )
        throw new ApiError("INVALID_INPUT");
      const a = await db.account.create({ data: { birthYear: input.birthYear } });
      const token = randomBytes(32).toString("hex");
      await db.session.create({
        data: { token, accountId: a.id, expiresAt: new Date(Date.now() + 86400000) },
      });
      return Response.json(
        { authenticated: true },
        {
          headers: {
            "Set-Cookie": `noel_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
            "Cache-Control": "no-store",
          },
        },
      );
    }
    const publicRead = path[0] === "festivals" && method === "GET";
    const user = await account(request, publicRead);
    if (path[0] === "me" && path[1] === "profile" && path.length === 2) {
      if (method === "GET") return json({ profile: user!.profile });
      if (method === "PUT") {
        const profile = profileInput(await body(request));
        await db.$transaction(async (tx) => {
          const current = await lockProfile(tx, user!.id);
          if (
            current?.gender !== profile.gender &&
            (await tx.application.count({
              where: { accountId: user!.id, status: { not: "cancelled" } },
            }))
          )
            throw new ApiError("INVALID_STATE");
          await tx.account.update({ where: { id: user!.id }, data: { profile } });
        });
        return json({ profile });
      }
    }
    if (path[0] === "festivals" && method === "GET") {
      const category = new URL(request.url).searchParams.get("category");
      const query = new URL(request.url).searchParams.get("q")?.trim();
      const region = new URL(request.url).searchParams.get("departureRegion");
      if (category && !["christmas", "snow", "market"].includes(category))
        throw new ApiError("INVALID_INPUT");
      if (path.length === 1) {
        const rows = await db.travelPackage.findMany({
          where: {
            ...(category ? { category } : {}),
            ...(query ? { festival: { title: { contains: query, mode: "insensitive" } } } : {}),
            ...(region ? { originCity: region } : {}),
          },
          include: withRiders,
        });
        return json({
          festivals: rows.map((p) =>
            card(
              p,
              p.applications.some((a) => a.accountId === user?.id),
            ),
          ),
        });
      }
      if (path.length === 2) {
        const p = await db.travelPackage.findUnique({
          where: { id: path[1] },
          include: withRiders,
        });
        if (!p) throw new ApiError("NOT_FOUND");
        return json({
          ...card(
            p,
            !!user &&
              !!(await db.application.findFirst({
                where: { accountId: user.id, packageId: p.id, status: { not: "cancelled" } },
              })),
          ),
          destination: p.festival.region,
          place: p.festival.venue,
          deadlineAt: p.recruitmentDeadline,
          deposit: 10000,
          balance: p.roundTripFareKrw === null ? null : p.roundTripFareKrw - 10000,
          description: "서울 출발 왕복 패키지. 도착 후 일정은 자유예요.",
          source: p.festival.sourceUrl,
          stops: p.stops,
          tripType: "서울 출발 왕복 패키지",
          ...legs(p),
        });
      }
    }
    if (
      path[0] === "festivals" &&
      path[2] === "applications" &&
      path.length === 3 &&
      method === "POST"
    ) {
      const input = await body(request);
      if (typeof input.stopId !== "string") throw new ApiError("INVALID_INPUT");
      const result = await locked(path[1], async (tx, p) => {
        const existing = await tx.application.findUnique({
          where: { accountId_packageId: { accountId: user!.id, packageId: p.id } },
        });
        if (existing) {
          if (existing.status === "cancelled") throw new ApiError("ALREADY_APPLIED");
          return {
            applicationId: existing.id,
            status: existing.status,
            payment: payment(existing),
            festival: card(p),
          };
        }
        if (!user!.profile) throw new ApiError("ONBOARDING_REQUIRED");
        if (
          /^(서울|경기|인천)/.test(p.festival.region) ||
          p.roundTripFareKrw === null ||
          p.roundTripFareKrw < 10000
        )
          throw new ApiError("INVALID_STATE");
        const replacement =
          input.replacement === true &&
          localDemo(request) &&
          p.recruitmentStatus === "closed" &&
          !!p.recruitmentTarget &&
          p.registeredCount < p.recruitmentTarget &&
          !(await tx.application.count({ where: { packageId: p.id, status: "ticketed" } })) &&
          !!p.outboundDepartureAt &&
          p.outboundDepartureAt > new Date();
        const age = new Date().getUTCFullYear() - user!.birthYear;
        if (age < p.ageMin || age > p.ageMax) throw new ApiError("AGE_NOT_ALLOWED");
        if (
          (!replacement && p.recruitmentStatus !== "open") ||
          p.scheduleStatus !== "confirmed" ||
          !p.recruitmentDeadline ||
          (!replacement && p.recruitmentDeadline <= new Date())
        )
          throw new ApiError(p.recruitmentStatus === "closed" ? "FESTIVAL_FULL" : "INVALID_STATE");
        if (!p.recruitmentTarget || p.registeredCount >= p.recruitmentTarget)
          throw new ApiError("FESTIVAL_FULL");
        if (!(p.stops as { id: string }[]).some((s) => s.id === input.stopId))
          throw new ApiError("INVALID_INPUT", { stopId: "탑승지를 확인해 주세요" });
        if (!localDemo(request) || process.env.NOEL_TEST_PAYMENT_FAIL === "1")
          throw new ApiError("INVALID_STATE");
        const profile = await lockProfile(tx, user!.id);
        if (!profile) throw new ApiError("ONBOARDING_REQUIRED");
        const gender: unknown = isGender(profile.gender) ? profile.gender : input.gender;
        if (gender !== "male" && gender !== "female") throw new ApiError("INVALID_INPUT");
        const counts = countsFor(p);
        if (!counts) throw new ApiError("INVALID_STATE");
        if (counts[gender] >= counts.limit) throw new ApiError("FESTIVAL_FULL");
        if (profile.gender !== gender)
          await tx.account.update({
            where: { id: user!.id },
            data: { profile: { ...profile, gender } },
          });
        const closes = p.registeredCount + 1 >= p.recruitmentTarget;
        await tx.travelPackage.update({
          where: { id: p.id },
          data: {
            registeredCount: { increment: 1 },
            ...(closes ? { recruitmentStatus: "closed" } : {}),
          },
          select: { id: true },
        });
        const a = await tx.application.create({
          data: {
            accountId: user!.id,
            packageId: p.id,
            stopId: input.stopId,
            status:
              replacement && p.dispatchStatus === "confirmed"
                ? "balance_due"
                : closes || replacement
                  ? "waiting_dispatch"
                  : "recruiting",
          },
        });
        if (closes)
          await tx.application.updateMany({
            where: { packageId: p.id, status: "recruiting" },
            data: { status: "waiting_dispatch" },
          });
        return {
          applicationId: a.id,
          status: a.status,
          payment: payment(a),
          festival: card(
            await tx.travelPackage.findUniqueOrThrow({ where: { id: p.id }, include: withRiders }),
          ),
        };
      });
      return json(result, 201);
    }
    if (path.join("/") === "me/applications" && method === "GET") {
      const rows = await db.application.findMany({ where: { accountId: user!.id } });
      for (const a of rows) await locked(a.packageId, (tx, p) => reconcile(tx, p));
      const current = await db.application.findMany({
        where: { accountId: user!.id },
        include: { package: { include: withRiders } },
      });
      return json({ applications: current.map((a) => application(a, a.package)) });
    }
    if (path[0] === "demo" && path[1] === "festivals" && path.length === 4 && method === "POST") {
      if (!localDemo(request)) throw new ApiError("NOT_FOUND");
      return json(
        await locked(path[2], async (tx, p) => {
          const mine = await tx.application.findUnique({
            where: { accountId_packageId: { accountId: user!.id, packageId: p.id } },
          });
          if (!mine || (mine.status === "cancelled" && path[3] !== "refund-complete"))
            throw new ApiError("FORBIDDEN");
          if (path[3] === "refund-complete") {
            const refunded = await tx.application.updateMany({
              where: { packageId: p.id, status: "cancelled", refund: "requested" },
              data: { refund: "completed" },
            });
            return { completed: refunded.count, testOnly: true };
          }
          if (path[3] === "cancel") {
            const data = await body(request);
            if (!["dispatch_failed", "not_enough_people"].includes(data.reason))
              throw new ApiError("INVALID_INPUT");
            await tx.application.updateMany({
              where: { packageId: p.id, status: { not: "cancelled" } },
              data: { status: "cancelled", cancelReason: data.reason, refund: "requested" },
            });
            const updated = await tx.travelPackage.update({
              where: { id: p.id },
              data: {
                recruitmentStatus: "cancelled",
                dispatchStatus: "failed",
                registeredCount: 0,
              },
              include: withRiders,
            });
            return { festival: card(updated), myStatus: "cancelled" };
          }
          if (path[3] === "fill") {
            if (p.recruitmentStatus === "closed")
              return { festival: card(p), myStatus: "waiting_dispatch" };
            if (
              p.recruitmentStatus !== "open" ||
              !p.recruitmentTarget ||
              !p.recruitmentDeadline ||
              p.recruitmentDeadline <= new Date()
            )
              throw new ApiError("INVALID_STATE");
            const slots = vacancies(countsFor(p));
            if (slots.length !== p.recruitmentTarget - p.registeredCount)
              throw new ApiError("INVALID_STATE");
            for (let i = p.registeredCount; i < p.recruitmentTarget; i++) {
              const a = await tx.account.create({
                data: {
                  birthYear: 1990 + (i % 10),
                  profile: {
                    gender: slots[i - p.registeredCount],
                    mbti: i % 2 ? "E" : "I",
                    interests: [interestsForDemo(i)],
                    avoid: ["any"],
                    intro: "축제를 함께 즐겨요",
                  },
                },
              });
              await tx.application.create({
                data: {
                  accountId: a.id,
                  packageId: p.id,
                  stopId: mine.stopId,
                  status: "waiting_dispatch",
                },
              });
            }
            const updated = await tx.travelPackage.update({
              where: { id: p.id },
              data: { registeredCount: p.recruitmentTarget, recruitmentStatus: "closed" },
              include: withRiders,
            });
            await tx.application.updateMany({
              where: { packageId: p.id, status: "recruiting" },
              data: { status: "waiting_dispatch" },
            });
            return { festival: card(updated), myStatus: "waiting_dispatch" };
          }
          if (path[3] === "dispatch") {
            if (p.recruitmentStatus !== "closed") throw new ApiError("INVALID_STATE");
            const due = p.balanceDueAt ?? new Date(Date.now() + 86400000);
            const updated = await tx.travelPackage.update({
              where: { id: p.id },
              data: { dispatchStatus: "confirmed", balanceDueAt: due },
              include: withRiders,
            });
            await tx.application.updateMany({
              where: { packageId: p.id, status: "waiting_dispatch" },
              data: { status: "balance_due" },
            });
            return { festival: card(updated), myStatus: "balance_due", balanceDueAt: due };
          }
          throw new ApiError("NOT_FOUND");
        }),
      );
    }
    if (path[0] === "me" && path[1] === "applications" && path[2]) {
      const a = await db.application.findUnique({ where: { id: path[2] } });
      if (!a) throw new ApiError("NOT_FOUND");
      if (a.accountId !== user!.id) throw new ApiError("FORBIDDEN");
      // Expiry is committed separately so an error response cannot roll it back.
      await locked(a.packageId, (tx, p) => reconcile(tx, p));
      return json(
        await locked(a.packageId, async (tx, p) => {
          const current = await tx.application.findUniqueOrThrow({ where: { id: a.id } });
          if (
            path.length === 4 &&
            path[3] === "sleigh" &&
            (method === "GET" || method === "POST")
          ) {
            if (
              current.accountId !== user!.id ||
              current.packageId !== p.id ||
              p.scheduleStatus !== "confirmed" ||
              !["open", "closed"].includes(p.recruitmentStatus)
            )
              throw new ApiError("INVALID_STATE");
            return ownSleigh(tx, current, method === "POST" ? await body(request) : undefined);
          }
          if (path.length === 3 && method === "DELETE") {
            if (current.cancelReason === "user_cancelled") return application(current, p);
            if (
              p.recruitmentStatus !== "open" ||
              !p.recruitmentDeadline ||
              p.recruitmentDeadline <= new Date() ||
              current.status !== "recruiting"
            )
              throw new ApiError("INVALID_STATE");
            const cancelled = await cancel(tx, a.id, "user_cancelled");
            const updated = await tx.travelPackage.update({
              where: { id: p.id },
              data: { registeredCount: { decrement: 1 } },
              include: withRiders,
            });
            return application(cancelled, updated);
          }
          if (path[3] === "balance" && path.length === 4 && method === "POST") {
            if (current.status === "ticketed") return application(current, p);
            if (
              current.status !== "balance_due" ||
              p.dispatchStatus !== "confirmed" ||
              !p.balanceDueAt ||
              p.balanceDueAt <= new Date() ||
              !localDemo(request) ||
              process.env.NOEL_TEST_PAYMENT_FAIL === "1"
            )
              throw new ApiError("INVALID_STATE");
            const riders = await tx.application.findMany({
              where: {
                packageId: p.id,
                status: "balance_due",
                depositPaid: true,
                refund: null,
                cancelReason: null,
                seat: null,
              },
              include: { account: true, sleigh: true },
              orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            });
            const mine = riders.find((r) => r.id === current.id);
            if (!mine || !validConfig(mine.sleigh?.decorations))
              throw new ApiError("SLEIGH_REQUIRED");
            const pairs = submittedPairs(riders);
            if (!mine.balancePaid) {
              await tx.application.update({ where: { id: mine.id }, data: { balancePaid: true } });
              mine.balancePaid = true;
            }
            const paid = new Set(riders.filter((r) => r.balancePaid).map((r) => r.id));
            const issued = await tx.application.findMany({
              where: { packageId: p.id, seat: { not: null } },
              select: { seat: true, mateSeat: true },
            });
            const occupied = new Set(issued.flatMap((r) => [r.seat, r.mateSeat]));
            const free = Array.from({ length: Math.floor((p.capacity ?? 0) / 2) }, (_, i) =>
              seatsFor(i),
            ).filter((c) => !occupied.has(c.womanSeat) && !occupied.has(c.manSeat));
            for (const [i, c] of pairs.entries()) {
              if (!paid.has(c.womanId) || !paid.has(c.manId)) continue;
              if (!free[i]) throw new ApiError("INVALID_STATE");
              const { womanSeat, manSeat } = free[i];
              await tx.application.update({
                where: { id: c.womanId },
                data: { status: "ticketed", seat: womanSeat, mateSeat: manSeat },
              });
              await tx.application.update({
                where: { id: c.manId },
                data: { status: "ticketed", seat: manSeat, mateSeat: womanSeat },
              });
            }
            return application(await tx.application.findUniqueOrThrow({ where: { id: a.id } }), p);
          }
          if (path[3] === "ticket" && path.length === 4 && method === "GET") {
            if (current.status !== "ticketed") throw new ApiError("INVALID_STATE");
            return {
              festival: { title: p.festival.title, date: p.visitDate?.toISOString().slice(0, 10) },
              meetingPoint: p.outboundOriginStop,
              departAt: p.outboundDepartureAt,
              bus: "1호차",
              seat: {
                number: current.seat,
                position: current.seat?.match(/[AD]$/) ? "창가" : "통로",
              },
              mateSeat: current.mateSeat,
              contact: "운영 담당자",
              tripType: "서울 출발 왕복 패키지",
              qr: current.ticketReference,
              ...legs(p),
            };
          }
          throw new ApiError("NOT_FOUND");
        }),
      );
    }
    throw new ApiError("NOT_FOUND");
  } catch (error) {
    const e = error instanceof ApiError ? error : null;
    const code =
      e?.code ??
      ((error as { code?: string })?.code === "P2023"
        ? "NOT_FOUND"
        : process.env.NODE_ENV === "production"
          ? "SERVICE_UNAVAILABLE"
          : "SERVER_ERROR");
    return json(
      {
        error: {
          code,
          message:
            (
              {
                UNAUTHORIZED: "로그인이 필요해요",
                FORBIDDEN: "내 신청만 볼 수 있어요",
                INVALID_INPUT: "입력을 확인해 주세요",
                SLEIGH_REQUIRED: "내 썰매를 먼저 꾸미고 제출해 주세요.",
                SERVER_ERROR: "잠시 후 다시 시도해 주세요",
                SERVICE_UNAVAILABLE: "서비스 준비 중이에요. 잠시 후 다시 시도해 주세요",
              } as Record<string, string>
            )[code] ?? code,
          ...(e?.fields ? { fields: e.fields } : {}),
        },
      },
      code === "SERVICE_UNAVAILABLE" ? 503 : (errorStatus[code] ?? 500),
    );
  }
}
function interestsForDemo(i: number) {
  return ["사진", "전시", "카페"][i % 3];
}
function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
}
