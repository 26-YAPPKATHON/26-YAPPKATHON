import { BoardingMap } from "@/components/noel/boarding-map";
import { Section } from "@/components/noel/content";
import { BOARDING_POINTS, findBoardingPoint } from "@/lib/boarding-points";
import type { TripDetail } from "../constants";

/** 정보 목록의 "탑승 거점" 값. 상수에 없는 확정 거점은 DB 값을 그대로 보여 준다. */
export function boardingLabel({ outbound }: TripDetail) {
  const confirmed = findBoardingPoint(outbound.originStop);
  if (confirmed) return `${confirmed.name} · ${confirmed.exit}`;
  return outbound.originStop?.trim() || "신청 시 선택";
}

/** 탑승 거점 지도. 확정 거점이 있으면 그 하나, 없으면 같은 출발 권역의 거점 전체. */
export function TripBoardingSection({ trip }: { trip: TripDetail }) {
  const confirmed = findBoardingPoint(trip.outbound.originStop);
  if (confirmed) {
    return (
      <Section
        title="탑승 거점"
        description="이곳에서 타요. 정확한 집결 위치는 배차 후 탑승권에서 알려드려요."
      >
        <BoardingMap points={[confirmed]} selectedId={confirmed.id} />
      </Section>
    );
  }

  // 거점은 정해졌지만 좌표를 모르면, 고를 수 있다고 잘못 안내하지 않는다.
  if (trip.outbound.originStop?.trim()) return null;

  const points = BOARDING_POINTS.filter((p) => p.region === trip.departureRegion);
  if (points.length === 0) return null;

  return (
    <Section
      title="탑승 거점"
      description="이 중 한 곳에서 타요. 신청할 때 고를 수 있고, 정확한 위치와 시각은 배차 후 알려드려요."
    >
      <BoardingMap points={points} />
    </Section>
  );
}
