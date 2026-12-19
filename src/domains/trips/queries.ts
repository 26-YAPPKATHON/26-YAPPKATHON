import "server-only";
import { db } from "@/lib/db";
import {
  DEPOSIT_KRW,
  PARTICIPANT_AGE,
  type DepartureRegion,
  type TripDetail,
  type TripStatus,
} from "./constants";

// 팀 DB(Supabase)에는 아직 0_init 마이그레이션만 적용돼 있어, Prisma 모델의 일부 컬럼
// (category, age_min, age_max, stops …)이 실제 테이블에 없다. 그래서 있는 컬럼만 골라 읽는다.
const tripSelect = {
  id: true,
  recruitmentStatus: true,
  originCity: true,
  visitDate: true,
  roundTripFareKrw: true,
  capacity: true,
  registeredCount: true,
  recruitmentDeadline: true,
  outboundOriginStop: true,
  outboundDestinationStop: true,
  outboundDepartureAt: true,
  outboundArrivalAt: true,
  returnDepartureAt: true,
  festival: {
    select: {
      title: true,
      edition: true,
      region: true,
      venue: true,
      startDate: true,
      endDate: true,
      sourceUrl: true,
    },
  },
} as const;

type Row = Awaited<ReturnType<typeof readRows>>[number];
function readRows(where: object) {
  return db.travelPackage.findMany({
    where,
    select: tripSelect,
    orderBy: [{ visitDate: { sort: "asc", nulls: "last" } }, { festival: { startDate: "asc" } }],
  });
}

// DB date 컬럼은 KST 자정이 UTC 전날 15시로 읽힌다. 한국 날짜로 바꾼다.
const kstDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(d);

function status(row: Row): TripStatus {
  // 마감 시각이 지나면 DB 상태가 아직 open이어도 신청을 받지 않는다.
  if (row.recruitmentStatus === "recruiting" || row.recruitmentStatus === "open")
    return row.recruitmentDeadline && row.recruitmentDeadline <= new Date()
      ? "closed"
      : "recruiting";
  if (row.recruitmentStatus === "closed" || row.recruitmentStatus === "full") return "closed";
  return "preparing";
}

function toDetail(row: Row): TripDetail {
  return {
    id: row.id,
    status: status(row),
    festival: {
      ...row.festival,
      startDate: kstDay(row.festival.startDate),
      endDate: kstDay(row.festival.endDate),
    },
    departureRegion: row.originCity,
    visitDate: row.visitDate && kstDay(row.visitDate),
    fare: row.roundTripFareKrw,
    ageRange: PARTICIPANT_AGE,
    joined: row.registeredCount,
    capacity: row.capacity,
    deadlineAt: row.recruitmentDeadline?.toISOString() ?? null,
    image: null,
    outbound: {
      originStop: row.outboundOriginStop,
      destinationStop: row.outboundDestinationStop,
      departAt: row.outboundDepartureAt?.toISOString() ?? null,
      arriveAt: row.outboundArrivalAt?.toISOString() ?? null,
    },
    returnDepartAt: row.returnDepartureAt?.toISOString() ?? null,
    deposit: DEPOSIT_KRW,
  };
}

/** 홈 목록. q는 축제 이름·지역 검색, region은 출발 지역. */
export async function getTrips({
  q,
  region = "all",
}: { q?: string; region?: DepartureRegion } = {}): Promise<TripDetail[]> {
  const text = q?.trim();
  const rows = await readRows({
    ...(region !== "all" ? { originCity: region } : {}),
    ...(text
      ? {
          OR: [
            { festival: { title: { contains: text, mode: "insensitive" } } },
            { festival: { region: { contains: text, mode: "insensitive" } } },
          ],
        }
      : {}),
  });
  return rows.map(toDetail);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 여행 상세. 없거나 잘못된 id면 null. */
export async function getTrip(id: string): Promise<TripDetail | null> {
  if (!UUID.test(id)) return null;
  const [row] = await readRows({ id });
  return row ? toDetail(row) : null;
}
