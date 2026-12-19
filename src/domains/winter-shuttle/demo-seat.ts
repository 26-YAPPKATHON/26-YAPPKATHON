"use server";
import { demoCouples } from "./demo-couples";

// 브라우저 체험 전용 계산. 신청 내역과 결제 상태는 변경하지 않는다.
export async function demoSeat(gender: unknown, age: unknown, config: unknown, trip = "demo") {
  const couples = demoCouples(gender, age, config, trip);
  const mine = couples?.find((c) => c.womanId === "me" || c.manId === "me");
  if (!mine || couples?.length !== 5) return null;
  const seat = (gender === "female" ? mine.womanSeat : mine.manSeat).padStart(3, "0");
  const occupied = couples
    .flatMap((c) => [c.womanSeat, c.manSeat])
    .map((label) => label.padStart(3, "0"))
    .sort();
  return { seat, occupied };
}
