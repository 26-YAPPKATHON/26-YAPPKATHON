import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AppFrame } from "@/components/noel/app-shell";
import { SleighStudio } from "@/domains/apply/components/sleigh-studio";
import { getApplyTrip } from "@/domains/apply/queries";
import { getMyApplication } from "@/lib/my-application";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "썰매 꾸미기 | Noël, Solo" };

export default async function TripSleighPage({ params }: PageProps<"/trips/[tripId]/sleigh">) {
  await connection();

  const { tripId } = await params;
  const trip = await getApplyTrip(tripId);
  if (!trip) notFound();
  if (!trip.open || (await getMyApplication(trip.id))) redirect(routes.status(trip.id));

  return (
    <AppFrame>
      <main className="flex flex-1 flex-col *:flex-1">
        <SleighStudio key={trip.id} tripId={trip.id} />
      </main>
    </AppFrame>
  );
}
