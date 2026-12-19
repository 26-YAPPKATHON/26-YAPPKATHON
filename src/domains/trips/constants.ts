// 01 홈(여행 목록)과 04 여행 상세가 같이 쓰는 타입과 값. 서버와 화면이 함께 쓴다.

/** 홈의 출발 지역 칩. "all"은 전체. 값은 DB의 origin_city와 같다. */
export const DEPARTURE_REGIONS = [
  { value: "all", label: "전체" },
  { value: "서울", label: "서울 출발" },
  { value: "경기", label: "경기 출발" },
  { value: "인천", label: "인천 출발" },
] as const;
export type DepartureRegion = (typeof DEPARTURE_REGIONS)[number]["value"];

/**
 * 모집 상태. DB recruitment_status를 화면용으로 줄인 값이다.
 * - preparing: 운영팀이 아직 일정·요금·정원을 편성하지 않음 (참여 불가)
 * - recruiting: 모집 중 (참여 가능)
 * - closed: 모집 마감
 */
export type TripStatus = "preparing" | "recruiting" | "closed";

/**
 * 여행 한 건. 정해지지 않은 값은 null이다.
 * 화면에서는 null을 지어내지 말고 '미정' 배지(Badge variant="pending")나 "편성 준비 중"으로 보여 준다.
 */
export type TripSummary = {
  /** festival_travel_packages.id (uuid). 상세 주소 /trips/{id} */
  id: string;
  status: TripStatus;
  festival: {
    title: string;
    edition: string;
    region: string;
    venue: string;
    /** 축제 기간 "2026-12-24" */
    startDate: string;
    endDate: string;
    /** 공식 출처 링크 */
    sourceUrl: string;
  };
  /** 출발 지역 (서울 등) */
  departureRegion: string;
  /** 방문(출발) 날짜 "2026-12-25" */
  visitDate: string | null;
  /** 왕복 1인 여행비 (원) */
  fare: number | null;
  /** 참여 연령 (만 나이) */
  ageRange: { min: number; max: number };
  /** 모집 현황. 정원이 정해지지 않았으면 capacity가 null */
  joined: number;
  capacity: number | null;
  /** 모집 마감 시각 ISO */
  deadlineAt: string | null;
  /** 카드·상세 사진. 없으면 null (화면에서 기본 그림) */
  image: { src: string; alt: string } | null;
};

/** 상세에서만 쓰는 값 */
export type TripDetail = TripSummary & {
  outbound: {
    originStop: string | null;
    destinationStop: string | null;
    /** ISO */
    departAt: string | null;
    arriveAt: string | null;
  };
  /** 돌아오는 버스가 축제장에서 출발하는 시각 ISO */
  returnDepartAt: string | null;
  deposit: number;
};

/** 참여 연령 정책. 팀 DB에 연령 컬럼이 없어 모든 여행에 같은 값을 쓴다. */
export const PARTICIPANT_AGE = { min: 20, max: 39 } as const;

/** 보증금 (기획서: 1만 원 테스트 결제) */
export const DEPOSIT_KRW = 10000;
