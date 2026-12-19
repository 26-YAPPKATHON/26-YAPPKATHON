# 로컬 백엔드 보완 계약

기존 11개 API 경로와 응답 필드를 유지한다. `festivalId`는 축제 회차가 아닌 왕복 패키지 ID다. 미편성 초안은 `status: "unavailable"`, 날짜와 요금은 null이며 신청할 수 없다.

상세와 탑승권에 아래 필드를 추가한다. 시각은 ISO 8601이며 없는 값을 추정하지 않는다.

```json
{
  "tripType": "서울 출발 왕복 패키지",
  "target": 16,
  "capacity": 20,
  "outbound": {
    "origin": "서울역",
    "destination": "행사장",
    "departAt": "2026-12-25T00:00:00Z",
    "arriveAt": "2026-12-25T03:00:00Z"
  },
  "return": {
    "origin": "행사장",
    "destination": "서울역",
    "departAt": "2026-12-25T09:00:00Z",
    "arriveAt": "2026-12-25T12:00:00Z"
  }
}
```

MBTI는 16유형, E, I를 받는다. 미응답은 허용하지 않고 `INVALID_INPUT.fields.mbti`를 반환한다. 프로필은 본인에게만 반환한다.

인증은 불투명 세션 쿠키 `noel_session`으로 한다. 만료되거나 잘못된 세션은 401 UNAUTHORIZED다. 타인 신청은 403 FORBIDDEN이다. 쓰기 API는 동일 출처 Origin을 확인한다. 운영 인증 발급자는 미연동이며 임의 계정 ID나 헤더로 로그인할 수 없다.

로컬 전용 `POST /api/demo/session`은 `{"birthYear":1998}`을 받아 HttpOnly SameSite=Lax 세션 쿠키를 발급한다. NODE_ENV가 production이 아니고 NOEL_LOCAL_DEMO=1이며 DB와 요청 호스트가 loopback인 경우만 활성화한다. 나이는 서버 세션의 출생연도로 계산한다.

신청 POST 요청은 기존 `{"stopId":"stop-seoul"}`이다. `Idempotency-Key`는 선택적인 클라이언트 추적값이며 중복 방지는 계정과 패키지의 DB 유니크 키로 보장한다. 같은 신청 재시도는 기존 신청을 반환한다. 취소한 신청 재시도는 ALREADY_APPLIED다. 결제와 잔금은 서버 내부 로컬 테스트 공급자만 성공을 결정하고 요청 본문의 paid, amount, userId는 받지 않는다. 운영 테스트 결제는 INVALID_STATE로 차단한다. 로컬 테스트 실패는 서버 환경 NOEL_TEST_PAYMENT_FAIL=1로만 제어하며 INVALID_STATE를 반환하고 인원과 결제 상태를 바꾸지 않는다.

마감 전 취소는 환불 requested이며 같은 취소 재시도는 동일 응답이다. 마감 후 일반 신청은 차단한다. 결원 보충과 운영 환불 검토는 인증된 운영 시스템 연동 전까지 공개 API로 제공하지 않는다. refund는 null, requested, completed를 사용하며 검토 상태는 별도 refundReview: pending으로 표현한다. completed는 실제 공급자 확인 없이 설정하지 않는다.

에러 예시:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "입력을 확인해 주세요",
    "fields": { "mbti": "성향을 선택해 주세요" }
  }
}
```

로컬 구현과 검증이 완료되기 전까지 이 문서는 구현 예정 계약이다. 미연동 기능과 검증 결과는 backend-local.md에 기록한다.

## 로컬 검증 추가 계약

목록은 선택적인 `q`(제목 부분 일치)와 `departureRegion`(정확한 출발 권역)을 받는다. 결과가 없으면 `{"festivals":[]}`다. 수도권 목적지는 탐색을 허용하되 신청을 차단한다. 상세의 applied도 본인 신청 여부를 반환한다.

결원 보충은 로컬에서만 신청 본문에 `replacement: true`를 명시한다. 마감된 여행의 실제 빈자리만 채우며 이미 발권된 여행, 출발 이후, 기존 취소 신청의 재신청은 거부한다. 운영 환경에서는 이 제어가 효력이 없고 운영 연동이 필요하다.

로컬에서만 `POST /api/demo/festivals/{id}/cancel`에 `{"reason":"dispatch_failed"}` 또는 `{"reason":"not_enough_people"}`로 취소를 재현한다. `POST /api/demo/festivals/{id}/refund-complete`는 환불 요청 건을 테스트 완료로 한 번만 바꾸며 `{"completed":1,"testOnly":true}`를 반환한다. 실제 금융 환불을 의미하지 않는다. 운영에서는 두 경로 모두 차단된다.

시연의 잔금 API는 명세대로 다른 참가자의 납부도 시뮬레이션하고 즉시 확정한다. 차량 좌석은 로컬 2+2 테스트 배열이며 목표 미달 잔여 짝수 인원 운행 승인도 시연 공급자의 승인으로 간주한다. 실제 공급자 승인과 검증된 좌석도 없이는 운영 결제를 열 수 없다.

## 배포 시 제한

운영 인증 및 결제 공급자가 연결될 때까지 production에서는 모든 `/api/demo/*` 경로가 404이며 `/api/me/*`와 신청 쓰기는 401이다. 쿠키가 있어도 로컬 세션을 운영 인증으로 인정하지 않는다. 목록과 상세는 기존 운영 테이블의 컬럼만 명시적으로 조회하고 모두 unavailable로 반환한다. 아직 운영 DB에 없는 성향, 연령, 분류, 탑승 거점 정보는 추정하지 않는다. 분류와 연령은 null이며 stops는 빈 배열이다. 특정 category 필터는 분류가 확정된 여행이 없어 빈 배열을 반환한다. DB가 연결되지 않거나 스키마가 지원되지 않으면 내부 오류 없이 503 SERVICE_UNAVAILABLE를 반환한다. 신규 스키마 마이그레이션이나 시드는 build와 배포 단계에서 실행하지 않는다.
