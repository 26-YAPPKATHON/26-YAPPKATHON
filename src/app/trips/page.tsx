import { connection } from "next/server";
import { House, SquareDot } from "lucide-react";
import { AppBar, AppFrame, BottomNav } from "@/components/noel/app-shell";
import { PageHeading } from "@/components/noel/content";
import { DEPARTURE_REGIONS, type DepartureRegion } from "@/domains/trips/constants";
import { getTrips } from "@/domains/trips/queries";
import { TripFilters } from "@/domains/trips/components/trip-filters";
import { TripList } from "@/domains/trips/components/trip-list";
import { routes } from "@/lib/routes";

export const metadata = { title: "여행 찾기 | Noël, Solo" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parseRegion(value: string | undefined): DepartureRegion {
  return DEPARTURE_REGIONS.find((r) => r.value === value)?.value ?? "all";
}

export default async function TripsPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const q = (first(params.q) ?? "").trim().slice(0, 50);
  const region = parseRegion(first(params.region));
  const trips = await getTrips({ q, region });

  return (
    <AppFrame>
      <AppBar logoHref={routes.landing} />
      <main className="flex flex-1 flex-col gap-4 px-page pt-4 pb-8">
        <PageHeading title="크리스마스에 어디 갈까요?" />
        <TripFilters q={q} region={region} />
        <TripList trips={trips} q={q} region={region} />
      </main>
      <BottomNav
        items={[
          { href: routes.trips, label: "홈", icon: <House />, active: true },
          { href: routes.me, label: "내 여행", icon: <SquareDot /> },
        ]}
      />
    </AppFrame>
  );
}
