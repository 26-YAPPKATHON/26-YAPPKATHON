import { FESTIVALS } from "@/domains/winter-shuttle/constants";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AppBar, AppFrame, BottomActionBar } from "@/components/noel/app-shell";
import { TripDetailContent, TripDetailCta } from "@/domains/trips/components/trip-detail";
import { getTrip } from "@/domains/trips/queries";

export const metadata = { title: "여행 상세 | Noël, Solo" };

export default async function TripDetailPage({ params }: PageProps<"/trips/[tripId]">) {
  // 빌드 때가 아니라 요청 때 DB를 읽는다.
  await connection();

  const { tripId } = await params;
  const trip = await getTrip(tripId);
  if (!trip) notFound();

  const demo = FESTIVALS.find(
    (f) =>
      trip.departureRegion === "서울" &&
      trip.status !== "closed" &&
      f.title === trip.festival.title &&
      (!trip.visitDate || trip.visitDate === f.date.slice(0, 10).replaceAll(".", "-")),
  );
  return (
    <AppFrame>
      <AppBar title="여행 상세" backHref="/trips" />
      <main className="flex flex-1 flex-col">
        <TripDetailContent trip={trip} />
      </main>
      <BottomActionBar>
        <TripDetailCta trip={trip} demo={demo} />
      </BottomActionBar>
    </AppFrame>
  );
}
