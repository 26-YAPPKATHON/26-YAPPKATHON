import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AppBar, AppFrame, BottomActionBar } from "@/components/noel/app-shell";
import { Button } from "@/components/ui/button";
import { TripStatus } from "@/domains/status/components/trip-status";
import { getTripStatus } from "@/domains/status/queries";
import { routes } from "@/lib/routes";

export const metadata = { title: "모집·배차 현황 | Noël, Solo" };

/** 좌석 배정 화면은 아직 시연 여행만 있다 (src/domains/boarding/fixtures.ts) */
const DEMO_SEAT_TRIP = "imsil";

export default async function TripStatusPage({ params }: PageProps<"/trips/[tripId]/status">) {
  await connection();

  const { tripId } = await params;
  const { trip, application } = await getTripStatus(tripId);
  if (!trip) notFound();
  if (!application) redirect(routes.trip(trip.id));

  return (
    <AppFrame>
      <AppBar
        action={
          <Link
            href={routes.me}
            className="rounded-md bg-accent px-3 py-2 text-caption font-medium text-accent-foreground hover:bg-olive-soft"
          >
            나의 여행
          </Link>
        }
      />
      <main className="flex flex-1 flex-col gap-4 px-page pt-5 pb-4">
        <TripStatus trip={trip} application={application} />
      </main>
      <BottomActionBar>
        <Button size="cta" disabled>
          {trip.phase === "cancelled" ? "출발하지 않는 여행이에요" : "출발 확정 후 좌석 확인 가능"}
        </Button>
        <Link
          href={routes.seat(DEMO_SEAT_TRIP)}
          className="rounded-md border border-dashed border-cinnamon bg-cinnamon-soft py-2 text-center text-micro text-secondary-foreground"
        >
          시연: 좌석 배정 결과 보기
        </Link>
      </BottomActionBar>
    </AppFrame>
  );
}
