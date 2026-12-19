import { demoRoster } from "./demo-roster";
import {
  active,
  configurationValid,
  depositPayment,
  ensure,
  scheduleValid,
  tripCounts,
  type PackageState,
  type Trip,
} from "./package-model";

export function recruitDemoGuests(s: PackageState, t: Trip, applicant?: "male" | "female") {
  if (
    t.status !== "OPEN" ||
    t.target !== 10 ||
    s.now >= t.deadline ||
    !scheduleValid(t) ||
    !configurationValid(t)
  )
    return;
  const counts = tripCounts(s, t);
  if (!counts) return;
  const rows = active(s, t.id);
  const guests = new Set(s.people.filter((p) => p.guest).map((p) => p.id));
  const virtual = rows.filter((e) => !guests.has(e.user));
  const remaining = {
    male: 4 - virtual.filter((e) => e.gender === "male").length,
    female: 4 - virtual.filter((e) => e.gender === "female").length,
  };
  if (applicant) {
    ensure(rows.length === 9 && counts[applicant] === 5, "성별 모집 현황을 확인해 주세요.");
    remaining[applicant === "male" ? "female" : "male"]++;
  }
  for (const rider of demoRoster(t.id, applicant)) {
    const { id, gender, age } = rider;
    if (
      remaining[gender] <= 0 ||
      counts[gender] >= counts.limit ||
      s.entries.some((e) => e.user === id)
    )
      continue;
    s.people.push({ id, preference: { gender, age }, demoOrnaments: rider.ornaments });
    depositPayment(s, id, t.id, t.stops[0], id, true);
    remaining[gender]--;
    counts[gender]++;
  }
}
