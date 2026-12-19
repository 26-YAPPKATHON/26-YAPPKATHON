import { festivalMedia } from "../../lib/festival-media";
import "server-only";
import { db } from "@/lib/db";
import { ApiError } from "./validation";

// Read only columns already present in the deployed, unmigrated schema.
export async function productionRead(request: Request, path: string[]) {
  const params = new URL(request.url).searchParams;
  const category = params.get("category");
  if (category && !["christmas", "snow", "market"].includes(category))
    throw new ApiError("INVALID_INPUT");
  const rows = await db.travelPackage.findMany({
    where: {
      ...(path[1] ? { id: path[1] } : {}),
      ...(params.get("q")
        ? { festival: { title: { contains: params.get("q")!, mode: "insensitive" } } }
        : {}),
      ...(params.get("departureRegion") ? { originCity: params.get("departureRegion")! } : {}),
    },
    select: {
      id: true,
      originCity: true,
      visitDate: true,
      roundTripFareKrw: true,
      recruitmentTarget: true,
      capacity: true,
      registeredCount: true,
      recruitmentDeadline: true,
      outboundOriginStop: true,
      outboundDestinationStop: true,
      returnOriginStop: true,
      returnDestinationStop: true,
      outboundDepartureAt: true,
      outboundArrivalAt: true,
      returnDepartureAt: true,
      returnArrivalAt: true,
      festival: { select: { title: true, region: true, venue: true, sourceUrl: true } },
    },
  });
  const cards = rows.map((p) => ({
    id: p.id,
    title: p.festival.title,
    category: null,
    imageUrl: festivalMedia(p.festival.title)?.image ?? null,
    date: p.visitDate?.toISOString().slice(0, 10) ?? null,
    departureRegion: p.originCity,
    fare: p.roundTripFareKrw,
    ageMin: null,
    ageMax: null,
    joined: p.registeredCount,
    target: p.recruitmentTarget,
    capacity: p.capacity,
    status: "unavailable",
    applied: false,
  }));
  if (path.length === 1) return { festivals: category ? [] : cards };
  if (!rows[0]) throw new ApiError("NOT_FOUND");
  const p = rows[0];
  return {
    ...cards[0],
    destination: p.festival.region,
    place: p.festival.venue,
    deadlineAt: p.recruitmentDeadline,
    deposit: 10000,
    balance: p.roundTripFareKrw === null ? null : p.roundTripFareKrw - 10000,
    description: "운영 일정과 참여 조건 확정 후 모집 예정입니다.",
    source: p.festival.sourceUrl,
    stops: [],
    tripType: "서울 출발 왕복 패키지",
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
