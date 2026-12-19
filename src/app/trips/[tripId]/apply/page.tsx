import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AppBar, AppFrame } from "@/components/noel/app-shell";
import { ApplyForm } from "@/domains/apply/components/apply-form";
import { ApplyHeading, ApplySummary } from "@/domains/apply/components/apply-summary";
import { boardingPointsIn } from "@/domains/apply/constants";
import { getApplyTrip } from "@/domains/apply/queries";
import { findBoardingPoint } from "@/lib/boarding-points";
import { getMyApplication } from "@/lib/my-application";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "신청하기 | Noël, Solo" };

export default async function TripApplyPage({ params }: PageProps<"/trips/[tripId]/apply">) {
  await connection();

  const { tripId } = await params;
  const trip = await getApplyTrip(tripId);
  if (!trip) notFound();
  if (!trip.open || (await getMyApplication(trip.id))) redirect(routes.status(trip.id));

  const points = boardingPointsIn(trip.departureRegion);
  const origin = findBoardingPoint(trip.originStop);
  const defaultStopId = points.find((p) => p.id === origin?.id)?.id ?? "";

  return (
    <AppFrame>
      <AppBar title="신청하기" backHref={routes.sleigh(trip.id)} />
      <main className="flex flex-1 flex-col">
        <ApplyHeading trip={trip} />
        <ApplyForm key={trip.id} tripId={trip.id} points={points} defaultStopId={defaultStopId}>
          <ApplySummary trip={trip} />
        </ApplyForm>
      </main>
    </AppFrame>
  );
}
