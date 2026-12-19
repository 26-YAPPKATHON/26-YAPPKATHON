import { BOARDING_POINTS } from "@/lib/boarding-points";

/** 보증금. src/domains/trips/constants.ts의 DEPOSIT_KRW와 같은 값이다 (도메인끼리는 import하지 않는다). */
export const DEPOSIT_KRW = 10000;

/** 신청 화면과 신청 검사에 필요한 여행 값. 정해지지 않은 값은 null이다. */
export type ApplyTrip = {
  id: string;
  title: string;
  departureRegion: string;
  /** "2026-12-25" */
  visitDate: string | null;
  fare: number | null;
  /** DB에 적힌 출발 거점. 기본 선택에 쓴다. */
  originStop: string | null;
  /** 돌아오는 버스 출발 시각 ISO */
  returnDepartAt: string | null;
  /** 모집 중이고 마감 전이면 true */
  open: boolean;
};

export type ApplyState = { error?: string };

/** 이 권역에서 고를 수 있는 탑승 거점 */
export const boardingPointsIn = (region: string) =>
  BOARDING_POINTS.filter((p) => p.region === region);
