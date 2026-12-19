import { DEMO_SEED_ORNAMENTS, type Gender, type Rider } from "../../lib/couples";

// 각 성별의 다섯 번째 참가자는 신청자 반대편의 빈자리만 채운다.
export function demoRoster(trip: string, applicant?: Gender): Rider[] {
  return (["female", "male"] as const).flatMap((gender) =>
    DEMO_SEED_ORNAMENTS[gender]
      .slice(0, applicant && applicant !== gender ? 5 : 4)
      .map((ornaments, i) => ({ id: `demo:${trip}:${gender}:${i}`, gender, age: 28, ornaments })),
  );
}
