import { submission, submissionKey } from "../../lib/sleigh-submission";
import { demoSeat } from "./demo-seat";
import {
  active,
  balancePayment,
  configurationValid,
  ensure,
  tripCounts,
  type PackageState,
} from "./package-model";

export async function demoPayment(
  s: PackageState,
  user: string,
  trip: string,
  key: string,
  success: boolean,
) {
  const t = s.trips.find((t) => t.id === trip);
  const list = active(s, trip);
  const mine = list.find((e) => e.user === user);
  const person = s.people.find((p) => p.id === user && p.guest);
  ensure(
    t &&
      t.status === "CONFIRMED" &&
      configurationValid(t) &&
      mine?.deposit === "PAID" &&
      mine.refund === "NONE" &&
      mine.balance === "DUE" &&
      person?.preference &&
      person.preference.gender === mine.gender,
    "본인 신청을 확인해 주세요.",
  );
  const counts = tripCounts(s, t);
  ensure(
    counts?.male === 5 &&
      counts.female === 5 &&
      list.every((e) => e === mine || !s.people.find((p) => p.id === e.user)?.guest),
    "시연 모집 내역을 확인해 주세요.",
  );
  const config = await submission(submissionKey(trip, mine.id)).catch(() => null);
  ensure(config, "내 썰매를 먼저 꾸미고 제출해 주세요.");
  const result = await demoSeat(mine.gender, person.preference.age, config, trip);
  ensure(
    result &&
      result.occupied.includes(result.seat) &&
      result.occupied.every((label) => t.pairs.flat().includes(label)),
    "내 썰매를 확인해 주세요.",
  );
  balancePayment(s, user, trip, key, success);
  if (!success) return;
  for (const e of list) {
    if (e !== mine && e.balance === "DUE")
      balancePayment(s, e.user, trip, crypto.randomUUID(), true);
    ensure(e.balance === "PAID", "잔금 납부를 확인해 주세요.");
  }
  mine.seat = result.seat;
  t.demoOccupied = result.occupied;
  mine.qr = crypto.randomUUID();
  t.status = "ISSUED";
  t.replacement = false;
}
