import "server-only";
import { db } from "@/lib/db";
import type { ApplyTrip } from "./constants";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 신청할 여행. 없거나 잘못된 id면 null. */
export async function getApplyTrip(id: string): Promise<ApplyTrip | null> {
  if (!UUID.test(id)) return null;
  // 팀 DB에는 Prisma 모델의 일부 컬럼이 없다. 필요한 컬럼만 골라 읽는다.
  const row = await db.travelPackage.findUnique({
    where: { id },
    select: {
      id: true,
      recruitmentStatus: true,
      recruitmentDeadline: true,
      originCity: true,
      visitDate: true,
      roundTripFareKrw: true,
      outboundOriginStop: true,
      returnDepartureAt: true,
      festival: { select: { title: true } },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    title: row.festival.title,
    departureRegion: row.originCity,
    visitDate: row.visitDate?.toISOString().slice(0, 10) ?? null,
    fare: row.roundTripFareKrw,
    originStop: row.outboundOriginStop,
    returnDepartAt: row.returnDepartureAt?.toISOString() ?? null,
    open:
      row.recruitmentStatus === "open" &&
      (!row.recruitmentDeadline || row.recruitmentDeadline.getTime() > Date.now()),
  };
}
