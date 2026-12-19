import type { PackageView } from "./package-client";
export function sleighEntry(view: PackageView | null, tripId: string) {
  if (!view?.loggedIn || !view.user || view.mode !== "LOCAL_TEST") return;
  const trip = view.trips.find((t) => t.id === tripId);
  if (!trip || trip.status === "CANCELLED") return;
  return view.entries.find(
    (e) =>
      e.user === view.user &&
      e.trip === trip.id &&
      e.state === "ACTIVE" &&
      e.deposit === "PAID" &&
      e.balance !== "EXPIRED" &&
      e.refund === "NONE",
  );
}
