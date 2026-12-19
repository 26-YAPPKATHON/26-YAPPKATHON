/**
 * 예외 상황 화면 6종 (디자인 "4. 예외 상황").
 *
 * 백엔드 값과의 대응 (docs/api-spec.md "예외 화면 고르는 법", src/domains/travel/service.ts):
 *
 * | 키               | 주소(slug)                 | 백엔드                                                         |
 * | ---------------- | -------------------------- | -------------------------------------------------------------- |
 * | AGE_NOT_ALLOWED  | /notices/age               | 신청 에러 `AGE_NOT_ALLOWED` (연령 밖은 둘러보기만, 결제 막음)   |
 * | NOT_ENOUGH_PEOPLE| /notices/under-capacity    | `cancelReason: "not_enough_people"` (출발 72시간 전 목표 미달)  |
 * | DISPATCH_FAILED  | /notices/dispatch-failed   | `cancelReason: "dispatch_failed"` (탑승권 발급 안 함)          |
 * | ODD_NUMBER       | /notices/unmatched         | `cancelReason: "odd_number"` (짝 없는 대기자는 자동 배치 제외) |
 * | USER_CANCELLED   | /notices/apply-cancelled   | `cancelReason: "user_cancelled"` (취소한 신청은 인원에서 뺌)   |
 * | GENDER_FULL      | /notices/gender-full       | 신청 에러 `FESTIVAL_FULL` 중 성별 정원(정원/2) 초과인 경우      |
 *
 * `balance_expired`(잔금 기한 만료)는 이번 디자인 범위에 화면이 없다.
 * 환불은 데이터(`refund: "requested" | "completed" | null`)가 있을 때만 보여 주고,
 * 모르면 아무것도 표시하지 않는다. "환불 완료"는 `completed`일 때만 쓴다.
 */

/** 문구에 들어가는 값. 기본값은 디자인의 시연 값이다 (최소 6쌍은 잠정값). */
export type ExceptionParams = {
  ageMin: number;
  ageMax: number;
  minPairs: number;
  seatsPerGender: number;
};

export const DEFAULT_EXCEPTION_PARAMS: ExceptionParams = {
  ageMin: 20,
  ageMax: 39,
  minPairs: 6,
  seatsPerGender: 10,
};

export type ExceptionReason = {
  slug: string;
  title: string;
  message: (params: ExceptionParams) => string;
};

export const EXCEPTION_REASONS = {
  AGE_NOT_ALLOWED: {
    slug: "age",
    title: "연령 조건",
    message: ({ ageMin, ageMax }) => `이 여행은 만 ${ageMin}~${ageMax}세가 신청할 수 있어요.`,
  },
  NOT_ENOUGH_PEOPLE: {
    slug: "under-capacity",
    title: "운행 인원 미달",
    message: ({ minPairs }) => `${minPairs}쌍이 모이지 않아 출발이 취소됐어요.`,
  },
  DISPATCH_FAILED: {
    slug: "dispatch-failed",
    title: "배차 실패",
    message: () => "배차가 어려워 여행이 취소됐어요.",
  },
  ODD_NUMBER: {
    slug: "unmatched",
    title: "매칭 대기 종료",
    message: () => "모집이 끝날 때까지 짝이 없어 이번 여행에 탑승할 수 없어요.",
  },
  USER_CANCELLED: {
    slug: "apply-cancelled",
    title: "신청 취소",
    message: () => "신청을 취소했어요.",
  },
  GENDER_FULL: {
    slug: "gender-full",
    title: "성별 정원 마감",
    message: ({ seatsPerGender }) => `해당 성별의 ${seatsPerGender}자리가 모두 찼어요.`,
  },
} satisfies Record<string, ExceptionReason>;

export type ExceptionReasonKey = keyof typeof EXCEPTION_REASONS;

export const EXCEPTION_REASON_KEYS = Object.keys(EXCEPTION_REASONS) as ExceptionReasonKey[];

/** 백엔드 cancelReason → 화면 키. 목록에 없는 값(balance_expired 등)은 null. */
export const CANCEL_REASON_TO_EXCEPTION: Record<string, ExceptionReasonKey> = {
  not_enough_people: "NOT_ENOUGH_PEOPLE",
  dispatch_failed: "DISPATCH_FAILED",
  odd_number: "ODD_NUMBER",
  user_cancelled: "USER_CANCELLED",
};

export function exceptionKeyFromSlug(slug: string): ExceptionReasonKey | null {
  return EXCEPTION_REASON_KEYS.find((key) => EXCEPTION_REASONS[key].slug === slug) ?? null;
}

export type RefundStatus = "requested" | "completed" | null;

export const REFUND_LABELS: Record<Exclude<RefundStatus, null>, string> = {
  requested: "환불을 요청했어요.",
  completed: "환불이 완료됐어요.",
};
