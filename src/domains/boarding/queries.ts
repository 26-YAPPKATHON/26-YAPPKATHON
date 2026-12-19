import "server-only";
import type { BoardingPass } from "./constants";
import { BOARDING_FIXTURES } from "./fixtures";

/**
 * 내 탑승 정보. 지금은 시연 데이터를 돌려준다. 없으면 null.
 * 실제 연결 시 이 함수만 바꾸고, 다른 사람의 탑승권 요청은 null로 거부한다.
 */
export async function getBoardingPass(tripId: string): Promise<BoardingPass | null> {
  if (process.env.NODE_ENV === "production") return null;
  return BOARDING_FIXTURES.find((p) => p.tripId === tripId) ?? null;
}
