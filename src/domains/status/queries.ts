import "server-only";
import { db } from "@/lib/db";
import { getMyApplication, getMyApplications, type MyApplication } from "@/lib/my-application";
import type { StatusTrip, TripPhase } from "./constants";

// 실제 테이블에 있는 컬럼만 읽는다 (dispatch_status, stops 등은 아직 없다. src/domains/trips/queries.ts 참고).
const statusSelect = {
  id: true,
  recruitmentStatus: true,
  originCity: true,
  visitDate: true,
  capacity: true,
  registeredCount: true,
  recruitmentTarget: true,
  recruitmentDeadline: true,
  festival: { select: { title: true } },
} as const;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readRows(ids: string[]) {
  return db.travelPackage.findMany({ where: { id: { in: ids } }, select: statusSelect });
}
type Row = Awaited<ReturnType<typeof readRows>>[number];

const kstDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(d);

function phase(row: Row, now: Date): TripPhase {
  const status = row.recruitmentStatus;
  if (status === "cancelled") return "cancelled";
  const open = status === "open" || status === "recruiting";
  if (!open && status !== "closed" && status !== "full") return "preparing";
  // 마감 시각이 지났으면 DB 상태가 아직 바뀌지 않았어도 마감으로 본다.
  if (open && (!row.recruitmentDeadline || row.recruitmentDeadline > now)) return "recruiting";
  const filled = row.recruitmentTarget !== null && row.registeredCount >= row.recruitmentTarget;
  return filled ? "dispatching" : "closed";
}

async function readTrips(ids: string[]): Promise<StatusTrip[]> {
  const valid = ids.filter((id) => UUID.test(id));
  if (valid.length === 0) return [];
  const now = new Date();
  return (await readRows(valid)).map((row) => ({
    id: row.id,
    title: row.festival.title,
    phase: phase(row, now),
    departureRegion: row.originCity,
    visitDate: row.visitDate ? kstDay(row.visitDate) : null,
    registered: row.registeredCount,
    capacity: row.capacity,
    target: row.recruitmentTarget,
    deadlineAt: row.recruitmentDeadline?.toISOString() ?? null,
  }));
}

/** 08 현황. 여행이 없으면 trip이 null, 신청하지 않았으면 application이 null. */
export async function getTripStatus(
  tripId: string,
): Promise<{ trip: StatusTrip | null; application: MyApplication | null }> {
  const [[trip = null], application] = await Promise.all([
    readTrips([tripId]),
    getMyApplication(tripId),
  ]);
  return { trip, application };
}

/** 내 여행 목록 (최근 신청 순). DB에서 사라진 여행은 뺀다. */
export async function getMyTrips(): Promise<{ trip: StatusTrip; application: MyApplication }[]> {
  const applications = await getMyApplications();
  const trips = new Map(
    (await readTrips(applications.map((a) => a.tripId))).map((trip) => [trip.id, trip]),
  );
  return applications.flatMap((application) => {
    const trip = trips.get(application.tripId);
    return trip ? [{ trip, application }] : [];
  });
}
