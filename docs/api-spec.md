# API 명세서

## 공통

- Base URL: `/api`
- 인증: 로그인 세션 쿠키. 목록·상세는 로그인 없이 볼 수 있고, 나머지는 로그인 필요(`401`)
- 나이(참여 연령 확인용)는 로그인 계정 정보의 출생연도를 쓴다
- 요청·응답: JSON, 날짜는 ISO 8601 (`2026-12-25T08:40:00+09:00`)
- 성공 응답은 항상 바뀐 데이터를 돌려준다. 목록을 다시 부르지 않아도 화면을 갱신할 수 있다
- 같은 요청을 두 번 보내도 안전하다(신청은 1명만 늘고, 결제·확정은 같은 응답)

### 에러 응답

```json
{ "error": { "code": "FESTIVAL_FULL", "message": "마감됐어요" } }
```

입력값 오류는 칸별 문구를 `fields`에 담는다.

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "입력을 확인해 주세요",
    "fields": { "interests": "관심사는 1~3개 골라 주세요" }
  }
}
```

| HTTP | code                  | message 예                              | 프론트 처리                     |
| ---- | --------------------- | --------------------------------------- | ------------------------------- |
| 400  | `INVALID_INPUT`       | 입력을 확인해 주세요                    | `fields` 문구를 칸 아래 표시    |
| 400  | `ONBOARDING_REQUIRED` | 처음 한 번만 정보를 입력해 주세요       | 03 온보딩으로, 끝나면 02로 복귀 |
| 403  | `AGE_NOT_ALLOWED`     | 이 여행은 만 20~39세가 참여할 수 있어요 | 10 참여 불가 화면               |
| 401  | `UNAUTHORIZED`        | 로그인이 필요해요                       | 로그인 화면                     |
| 403  | `FORBIDDEN`           | 내 신청만 볼 수 있어요                  | 06 나의 여행으로                |
| 404  | `NOT_FOUND`           | 찾을 수 없어요                          | 01 목록으로                     |
| 409  | `FESTIVAL_FULL`       | 마감됐어요                              | 01 목록 새로고침                |
| 409  | `ALREADY_APPLIED`     | 이미 신청한 여행이에요                  | 06 나의 여행으로                |
| 409  | `INVALID_STATE`       | 지금은 할 수 없어요                     | 06 나의 여행 다시 불러오기      |
| 500  | `SERVER_ERROR`        | 잠시 후 다시 시도해 주세요              | 공통 토스트                     |

---

## 화면별 API 목록

| 화면                       | #   | Method | URL                                            | 언제 부르나                                               |
| -------------------------- | --- | ------ | ---------------------------------------------- | --------------------------------------------------------- |
| **01 축제 탐색**           | 1   | GET    | `/api/festivals`                               | 화면 열 때                                                |
| **02 축제 상세**           | 2   | GET    | `/api/festivals/{festivalId}`                  | 화면 열 때                                                |
|                            | 3   | GET    | `/api/me/profile`                              | "참여하기" 누를 때. `null`이면 03으로, 있으면 04로        |
| **03 온보딩**              | 4   | PUT    | `/api/me/profile`                              | "선택한 여행으로 돌아가기" 누를 때 → 04로                 |
| **04 탑승지 선택**         | -   | -      | -                                              | API 없음. 02에서 받은 `stops`로 그림                      |
| **05 보증금 결제**         | 5   | POST   | `/api/festivals/{festivalId}/applications`     | "보증금 결제" 누를 때 → 06으로                            |
| **06 나의 여행 · 모집 중** | 6   | GET    | `/api/me/applications`                         | 화면 열 때                                                |
|                            | 7   | DELETE | `/api/me/applications/{applicationId}`         | "신청 취소" 누를 때 → 15                                  |
|                            | 8   | POST   | `/api/demo/festivals/{festivalId}/fill`        | (시연) "목표 인원 달성" → 07                              |
| **07 배차 대기**           | 9   | POST   | `/api/demo/festivals/{festivalId}/dispatch`    | (시연) "배차 확정" → 08                                   |
| **08 잔금 결제**           | 10  | POST   | `/api/me/applications/{applicationId}/balance` | "잔금 결제" 누를 때 → 최종 명단 확정, 좌석 배정 → 09      |
| **09 모바일 탑승권**       | 11  | GET    | `/api/me/applications/{applicationId}/ticket`  | 화면 열 때                                                |
| **10~15 예외 상황**        | 6   | GET    | `/api/me/applications`                         | 신청의 `status`, `cancelReason`으로 화면을 고름 (아래 표) |

### 예외 화면 고르는 법

| 화면              | 언제                                  | 응답 값                                                    |
| ----------------- | ------------------------------------- | ---------------------------------------------------------- |
| 10 참여 불가      | 신청(5번) 때 연령 밖                  | 에러 `AGE_NOT_ALLOWED`                                     |
| 11 모집 취소      | 출발 72시간 전까지 목표 미달          | `status: "cancelled"`, `cancelReason: "not_enough_people"` |
| 12 배차 실패      | 차량 확보 실패·운영 취소·행사 취소    | `cancelReason: "dispatch_failed"`                          |
| 13 잔금 기한 만료 | 기한 안에 잔금 안 냄                  | `cancelReason: "balance_expired"`                          |
| 14 홀수 인원 조정 | 최종 인원이 홀수라 마지막 결제자 제외 | `cancelReason: "odd_number"`                               |
| 15 신청 취소      | 내가 마감 전 취소                     | `cancelReason: "user_cancelled"`                           |

환불은 `refund: "requested"`(환불 요청) / `"completed"`(환불 완료)로 따로 표시한다.

---

## 1. 축제 목록 (01)

`GET /api/festivals`

| Query    | 필수 | 설명                                         |
| -------- | ---- | -------------------------------------------- |
| category | X    | `christmas` / `snow` / `market`. 없으면 전체 |

Response `200`

```json
{
  "festivals": [
    {
      "id": "fes_imsil",
      "title": "임실 산타축제",
      "category": "christmas",
      "imageUrl": null,
      "date": "2026-12-25",
      "departureRegion": "서울",
      "fare": 40000,
      "ageMin": 20,
      "ageMax": 39,
      "joined": 14,
      "capacity": 16,
      "status": "recruiting",
      "applied": false
    }
  ]
}
```

- `status`: `recruiting`(모집 중) / `closed`(모집 마감·배차 대기) / `confirmed`(배차 확정) / `cancelled`
- `applied`는 로그인했을 때만 의미 있음(아니면 false)

## 2. 축제 상세 (02, 04)

`GET /api/festivals/{festivalId}`

Response `200`: 1번 필드 + 아래

```json
{
  "id": "fes_imsil",
  "...": "1번과 같은 필드",
  "destination": "임실",
  "place": "임실치즈테마파크",
  "deadlineAt": "2026-12-22T08:00:00+09:00",
  "deposit": 10000,
  "balance": 30000,
  "description": "두 명씩 나란히 앉아요. 도착 후 일정은 자유예요.",
  "source": "한국관광공사 TourAPI",
  "stops": [
    { "id": "stp_jamsil", "name": "잠실역" },
    { "id": "stp_seoul", "name": "서울역" }
  ]
}
```

- 정확한 집결 장소와 시각은 배차 후 탑승권(11번)에서 준다
- 에러: `404 NOT_FOUND`

## 3. 내 프로필 (02 → 03 분기)

`GET /api/me/profile`

Response `200`

```json
{
  "profile": {
    "gender": "female",
    "mbti": "ENFP",
    "interests": ["사진", "전시", "카페"],
    "avoid": ["any"],
    "intro": "축제 야경 찍으러 가요"
  }
}
```

- 온보딩 전이면 `{ "profile": null }`
- 나이는 계정 정보에 있으므로 프로필에 없다

## 4. 온보딩 저장 (03)

`PUT /api/me/profile`

Request

```json
{
  "gender": "female",
  "mbti": "ENFP",
  "interests": ["사진", "전시", "카페"],
  "avoid": ["any"],
  "intro": "축제 야경 찍으러 가요"
}
```

| 필드      | 필수 | 규칙                                                                                                        |
| --------- | ---- | ----------------------------------------------------------------------------------------------------------- |
| gender    | O    | `female` / `male` / `none`. 받기만 하고 배치·화면에 안 씀                                                   |
| mbti      | O    | 16유형 또는 `E` / `I`(잘 몰라요). 배치에는 첫 글자(E/I)만 씀                                                |
| interests | O    | 관심사 20개 중 1~3개                                                                                        |
| avoid     | O    | `any`(누구든 괜찮아요) / `age_gap_5`(나이 차 5살 이상) / `e`(E 성향) / `i`(I 성향) 중 1~2개. `any`는 혼자만 |
| intro     | O    | 나를 소개하는 한 문장. 5~40자, 줄바꿈·연락처·SNS 금지. 점수에 안 씀                                         |

Response `200`: 3번과 같은 형식

- 성별, 피하고 싶은 조건은 다른 사람에게 공개하지 않는다
- 에러: `400 INVALID_INPUT` (`fields`, 예: `"intro": "연락처·SNS는 적을 수 없어요"`)

## 5. 보증금 결제 · 신청 (05)

`POST /api/festivals/{festivalId}/applications`

Request

```json
{ "stopId": "stp_jamsil" }
```

Response `201`

```json
{
  "applicationId": "app_01",
  "status": "recruiting",
  "payment": { "deposit": "paid", "balance": "not_yet" },
  "festival": { "id": "fes_imsil", "joined": 15, "capacity": 16, "status": "recruiting" }
}
```

- 보증금 1만 원 테스트 결제. 결제 완료 순으로 한 자리씩 채움
- 이 신청으로 목표 인원이 차면 `festival.status`가 `closed`(즉시 마감, 배차 요청)
- 에러: `ONBOARDING_REQUIRED`, `AGE_NOT_ALLOWED`, `FESTIVAL_FULL`, `ALREADY_APPLIED`, `NOT_FOUND`

## 6. 나의 여행 (06, 07, 08, 10~15)

`GET /api/me/applications`

Response `200`

```json
{
  "applications": [
    {
      "applicationId": "app_01",
      "status": "balance_due",
      "festival": {
        "id": "fes_imsil",
        "title": "임실 산타축제",
        "date": "2026-12-25",
        "joined": 16,
        "capacity": 16,
        "deadlineAt": "2026-12-22T08:00:00+09:00"
      },
      "stop": { "id": "stp_jamsil", "name": "잠실역" },
      "payment": {
        "deposit": "paid",
        "balance": "not_yet",
        "balanceAmount": 30000,
        "balanceDueAt": "2026-12-23T10:00:00+09:00"
      },
      "cancelReason": null,
      "refund": null,
      "hasTicket": false
    }
  ]
}
```

| `status`           | 화면                                |
| ------------------ | ----------------------------------- |
| `recruiting`       | 06 모집 중                          |
| `waiting_dispatch` | 07 배차 대기                        |
| `balance_due`      | 08 잔금 결제                        |
| `ticketed`         | 09 탑승권 (`hasTicket: true`)       |
| `cancelled`        | 10~15 중 `cancelReason`에 맞는 화면 |

## 7. 신청 취소 (06 → 15)

`DELETE /api/me/applications/{applicationId}`

Response `200`

```json
{
  "applicationId": "app_01",
  "status": "cancelled",
  "cancelReason": "user_cancelled",
  "refund": "requested",
  "festival": { "id": "fes_imsil", "joined": 14, "capacity": 16 }
}
```

- 모집 마감 전에만 가능. 보증금 전액 환불
- 에러: 마감 후 `409 INVALID_STATE`

## 8. (시연) 목표 인원 달성 (06 → 07)

`POST /api/demo/festivals/{festivalId}/fill`

Response `200`

```json
{
  "festival": { "id": "fes_imsil", "joined": 16, "capacity": 16, "status": "closed" },
  "myStatus": "waiting_dispatch"
}
```

- 남은 자리를 시연용 참가자로 채우고 마감. 시연용 참가자는 관심사·E/I·피하고 싶은 조건이 고르게 들어 있음

## 9. (시연) 배차 확정 (07 → 08)

`POST /api/demo/festivals/{festivalId}/dispatch`

Response `200`

```json
{
  "festival": { "id": "fes_imsil", "status": "confirmed" },
  "myStatus": "balance_due",
  "balanceDueAt": "2026-12-23T10:00:00+09:00"
}
```

- 에러: 아직 마감 전 `409 INVALID_STATE`

## 10. 잔금 결제 · 최종 명단 확정 (08 → 09)

`POST /api/me/applications/{applicationId}/balance`

Response `200`

```json
{
  "applicationId": "app_01",
  "status": "ticketed",
  "payment": { "deposit": "paid", "balance": "paid" },
  "hasTicket": true
}
```

- 잔금 30,000원 테스트 결제. 시연에서는 다른 참가자도 낸 것으로 처리하고 바로 최종 명단을 확정
- **이때 옆자리 배정이 돈다**: 가중치 유사도 → 탐욕 매칭 → 짝 바꾸기 → 좌석 저장
- 최종 인원이 홀수면 마지막 보증금 결제자를 제외(14번 화면)
- 에러: 배차 확정 전 `409 INVALID_STATE`, 기한 지남 `409 INVALID_STATE`(13번 화면)

## 11. 모바일 탑승권 (09)

`GET /api/me/applications/{applicationId}/ticket`

Response `200`

```json
{
  "festival": { "title": "임실 산타축제", "date": "2026-12-25" },
  "meetingPoint": "잠실역 2번 출구",
  "departAt": "2026-12-25T08:40:00+09:00",
  "bus": "1호차",
  "seat": { "number": "3A", "position": "창가" },
  "mateSeat": "3B",
  "contact": "1호차 담당자",
  "tripType": "편도 이동 후 자유 일정",
  "qr": "DEMO-QR-app_01"
}
```

- 옆자리의 프로필, 나이, 피하고 싶은 조건은 내려주지 않음
- 에러: 아직 탑승권 전 `409 INVALID_STATE`, 남의 신청 `403 FORBIDDEN`

---

## 결정 사항

1. 온보딩은 와이어프레임(관심사·E/I·피하고 싶은 조건)보다 넓게, 팀 최종안 기준: 성별, MBTI, 관심사, 피하고 싶은 조건, 한 문장
2. 탑승권의 매칭 이유·선물상자·옆자리 닉네임은 이번 명세에서 보류 (와이어프레임대로 좌석 번호만)
3. 나이는 로그인 계정 정보에 있다고 가정
