import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { DEPARTURE_REGIONS, type DepartureRegion, type TripSummary } from "../constants";
import { TripCard } from "./trip-card";

export function TripList({
  trips,
  q,
  region,
}: {
  trips: TripSummary[];
  q: string;
  region: DepartureRegion;
}) {
  if (trips.length === 0) return <TripListEmpty q={q} region={region} />;

  return (
    <ul className="flex flex-col gap-4" aria-label="여행 목록">
      {trips.map((trip) => (
        <li key={trip.id}>
          <TripCard trip={trip} />
        </li>
      ))}
    </ul>
  );
}

function TripListEmpty({ q, region }: { q: string; region: DepartureRegion }) {
  const regionLabel = DEPARTURE_REGIONS.find((r) => r.value === region)?.label;
  const title = q
    ? `'${q}'(으)로 찾는 여행이 없어요`
    : region !== "all"
      ? `아직 ${regionLabel} 여행이 없어요`
      : "아직 열린 여행이 없어요";

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-10 text-center">
      <Image
        src="/illustrations/winter-clay-snow.webp"
        alt=""
        width={160}
        height={160}
        className="size-28 rounded-full object-cover"
      />
      <div className="flex flex-col gap-1">
        <p className="text-label font-bold text-primary">{title}</p>
        <p className="text-caption text-muted-foreground">
          다른 축제 이름이나 지역으로 찾아보거나, 전체 여행을 둘러보세요.
        </p>
      </div>
      {(q || region !== "all") && (
        <Button asChild variant="outline" size="sm">
          <Link href={routes.trips}>전체 여행 보기</Link>
        </Button>
      )}
    </div>
  );
}
