// 08 모집·배차 현황과 내 여행이 같이 쓰는 타입과 문구. 서버와 화면이 함께 쓴다.

/**
 * 화면에 보이는 진행 단계.
 * 배차 결과(출발 확정)를 담는 컬럼이 실제 DB에 없어서 배차 대기까지만 구분한다.
 */
export type TripPhase = "preparing" | "recruiting" | "closed" | "dispatching" | "cancelled";

export const PHASE_COPY: Record<TripPhase, { title: string; description: string }> = {
  preparing: {
    title: "모집 준비 중",
    description: "운영팀이 일정과 인원을 정하고 있어요.",
  },
  recruiting: {
    title: "모집 중",
    description: "모집이 끝나면 옆자리와 좌석이 자동으로 정해져요.",
  },
  closed: {
    title: "모집 마감",
    description: "모집이 마감됐어요. 출발 여부를 확인하고 있어요.",
  },
  dispatching: {
    title: "배차 대기 중",
    description: "모집이 마감됐어요. 차량 배정을 기다리고 있어요.",
  },
  cancelled: {
    title: "취소된 여행",
    description: "이 여행은 출발하지 않아요.",
  },
};

/** 정해지지 않은 값은 null이다. */
export type StatusTrip = {
  id: string;
  title: string;
  phase: TripPhase;
  departureRegion: string;
  /** "2026-12-25" (한국 날짜) */
  visitDate: string | null;
  registered: number;
  capacity: number | null;
  /** 출발에 필요한 인원 */
  target: number | null;
  /** 모집 마감 시각 ISO */
  deadlineAt: string | null;
};
