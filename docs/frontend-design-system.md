# Noël, Solo 디자인 시스템

## 기준

`noel-solo-mobile-design.html` 시안(모바일 390px, 15개 화면)에서 값을 옮겼다. 와인, 올리브, 크림으로 된 따뜻한 종이 느낌이다. 색, 글자, 모서리, 그림자는 `src/app/globals.css`에 토큰으로 있고, 화면 코드에서는 토큰 이름만 쓴다. 전체 견본은 `/design-system`에서 볼 수 있다.

## 색

| 토큰                             | 값                | 쓰는 곳                                           |
| -------------------------------- | ----------------- | ------------------------------------------------- |
| `primary` / `primary-foreground` | #78211E / #FFF9F1 | 주요 버튼, 화면 제목, 선택된 탭 (대비 9.9:1)      |
| `background`                     | #FAF7F2           | 화면 바탕 (종이)                                  |
| `card`                           | #FFFCF8           | 카드, 입력, 선택지                                |
| `foreground`                     | #302823           | 본문 (바탕 대비 13.5:1)                           |
| `muted-foreground`               | #6E6259           | 보조 설명, 메타 정보 (5.5:1)                      |
| `secondary`, `muted`             | #F0E6D8           | 안내 상자, 섹션 바탕 (크림)                       |
| `accent` / `accent-foreground`   | #E5E7DA / #4F5543 | hover, 상태 배지                                  |
| `olive` / `olive-foreground`     | #616852 / #FFF8EE | 선택된 칩, 진행 막대, 단계 번호, 체크박스, 라디오 |
| `olive-soft`                     | #E5E7DA           | 진행 막대 바탕, 상태 배지                         |
| `cinnamon` / `cinnamon-soft`     | #BB9771 / #F5EBDD | 점선 강조 상자, 포커스 링(`ring`)                 |
| `wine-soft`                      | #F3E2D8           | '미정' 태그                                       |
| `pine` / `pine-foreground`       | #25473D / #FFF9F1 | 예외 상황 화면의 주요 버튼                        |
| `ticket` / `ticket-foreground`   | #616852 / #FFF8EE | 탑승권 바탕                                       |
| `border` / `input`               | #E5D9C9 / #CDBDAA | 구분선 / 입력 테두리                              |
| `destructive`                    | #B00020           | 오류                                              |

시안에는 다크 모드가 없다. `.dark`는 같은 관계로 옮긴 값이며 검증하지 않았다.

## 글자

- 본문 `font-sans`: IBM Plex Sans KR (Google Fonts, `next/font`로 자체 호스팅). 불러오기 전과 실패 시 Pretendard.
- 장식 `font-display`: Diphylleia. 축제 이름, 탑승권 제목, 짧은 감성 문구에만 쓴다.
- 기본 자간은 `tracking-body`(-0.025em), 제목(h1~h3)은 `tracking-title`(-0.055em). 한글은 `break-keep`.

| 클래스         | 크기/행간 | 쓰는 곳                  |
| -------------- | --------- | ------------------------ |
| `text-display` | 34 / 1.28 | 랜딩 첫 제목             |
| `text-title`   | 24 / 1.35 | 화면 제목 (와인색)       |
| `text-heading` | 19 / 1.4  | 카드 제목                |
| `text-label`   | 16 / 24   | 섹션 제목, 앱 바 제목    |
| `text-body`    | 14 / 1.55 | 본문                     |
| `text-caption` | 13 / 18   | 정보 목록, 보조 설명, 칩 |
| `text-micro`   | 12 / 1.4  | 메타 정보, 하단 탭 라벨  |

## 모서리, 그림자, 크기

- `--radius` 14px. `rounded-sm` 8, `rounded-md` 12(입력, 선택지), `rounded-lg` 14(버튼, 칩, 안내 상자), `rounded-xl` 18(카드), `rounded-2xl` 22.
- `shadow-card`(카드), `shadow-cta`(주요 버튼), `shadow-bar`(하단 고정 영역). 모두 아주 옅은 갈색.
- `h-cta` 52px(주요 버튼), `h-app-bar` 64px, `px-page` 20px, `max-w-app` 480px.

## 컴포넌트

shadcn 원본(`src/components/ui`)에 시안의 변형을 더했다.

- `Button`: `size="cta"`는 화면 하단 주요 버튼(52px, 가득 참). `variant="pine"`은 예외 화면, `variant="chip" size="chip"`은 필터 칩이며 `aria-pressed`로 선택을 표현한다. 비활성 기본 버튼은 크림 바탕이다.
- `Badge`: `status`(모집 중 14/16명), `pending`(보증금 미정, 기한 미정), `olive`(탑승 후보).
- `Progress`, `Checkbox`, `RadioGroup`: 올리브 색. `Input`: 카드 바탕.

조합 컴포넌트는 `src/components/noel`에 있다. 도메인 데이터를 import하지 않는다.

| 컴포넌트                 | 파일               | 내용                                                     |
| ------------------------ | ------------------ | -------------------------------------------------------- |
| `AppFrame`               | `app-shell.tsx`    | 480px 모바일 열                                          |
| `AppBar`                 | `app-shell.tsx`    | 64px 상단 바. 제목이 없으면 로고, `backHref`로 뒤로 가기 |
| `BottomActionBar`        | `app-shell.tsx`    | 하단 고정 주요 행동 영역                                 |
| `BottomNav`              | `app-shell.tsx`    | 하단 탭. 선택은 위쪽 와인색 선                           |
| `BrandLogo`              | `brand-logo.tsx`   | 워드마크 (`/brand/logo.png`)                             |
| `PageHeading`, `Section` | `content.tsx`      | 화면 제목, 묶음 제목                                     |
| `InfoList`, `InfoRow`    | `content.tsx`      | 항목-값 목록                                             |
| `Notice`                 | `content.tsx`      | 크림 안내 상자, `tone="dashed"`는 시나몬 점선            |
| `StepList`               | `content.tsx`      | 올리브 번호 단계                                         |
| `CountProgress`          | `content.tsx`      | 모집 현황 (현재/정원 + 막대)                             |
| `OptionCard`             | `content.tsx`      | 카드 모양 라디오 (탑승 거점)                             |
| `MediaCard`              | `media-card.tsx`   | 사진이 붙은 여행 카드                                    |
| `BoardingMap`            | `boarding-map.tsx` | 탑승 거점 지도. 네이버 지도, 키 없으면 목록 대체         |

## 에셋

시안에 들어 있던 이미지를 옮겼다. `public/brand/logo.png`(워드마크), `public/brand/hero-sleigh.png`(랜딩 일러스트), `public/trips/imsil.jpg`, `public/trips/pyeongchang.jpg`. 시안의 안내대로 여행지 일러스트, 금액, 인원은 시연 예시다.

탑승 거점은 `src/lib/boarding-points.ts` 상수(역 중심 근사 좌표)다.

## 문구

사용자 문장은 해요체로 짧게 쓴다. 대화를 강요하지 않는다("가볍게 인사를 나눈 뒤 각자 쉬어도 돼요"). 정해지지 않은 값은 지어내지 않고 `Badge variant="pending"`으로 '미정'을 표시한다.

## 기존 공용 컴포넌트 (눈길 시기)

먼저 `src/components/ui`와 `src/components/mobile`의 사용처를 검색한다. Button, Card와 Sheet 원본을 재사용한다. 공용 폴더는 도메인 데이터나 예약 로직을 import하지 않는다.

`src/components/mobile/line-tabs.tsx`의 LineTabs는 options, value, onValueChange, label과 children을 받는다. label은 tablist의 접근 가능한 이름이며 각 탭과 패널은 Radix가 연결한다. 방향키, Home과 End로 탭을 고르고 Tab으로 패널에 진입한다. 긴 라벨은 줄바꿈 대신 가로 스크롤한다.

같은 파일의 CheckFilter는 checked, onCheckedChange와 label을 받는 독립 checkbox다. 현재 홈의 독립 모집 필터에 사용한다. Space로 전환하고 라벨을 눌러도 작동한다. 필터와 탭, 앱 하단 내비는 서로 다른 의미로 유지한다.

`mobile-controls.tsx`의 MobileCard는 surface와 content 토큰을 적용한 Card 조합이다. MobileBottomSheet는 Sheet 조합이며 container를 모바일 프레임으로 전달한다. 닫기, Escape와 포커스 복귀를 보존한다.

### 검증

360/390/430px와 PC 프레임에서 모든 라벨, 선택선, 가로 넘침, 키보드 포커스를 확인한다. 모집 체크 필터와 빈 결과를 확인한다. 편성 일정 참여, 복원과 초기화 흐름을 회귀 검증한다. 상태나 서버 로직은 UI 토큰 정리와 함께 바꾸지 않는다.

### 현재 화면 적용

홈의 카테고리 탭은 제거했다. LineTabs는 공용 구현으로 보존하되 현재 홈에서 사용하지 않으며 숨은 카테고리 상태도 없다. CheckFilter로 모집 중만 독립 필터링한다.

MobileCarousel은 기획전과 통합 모집 사진 목록에 적용한다. 실제 가로 트랙에만 carousel-track 유틸리티를 쓰고 세로 스크롤은 숨기지 않는다. PC 화살표는 hover/focus에서 이미지 또는 카피 아래에 표시한다. 드래그는 이미지 기본 끌기를 막고 클릭을 억제한다. 자동 재생은 없다.

DayCalendar는 날짜 문자열을 그대로 다루며 과거와 확인된 기간 밖을 비활성한다. 외부 행사에 미확인 기간을 추정하지 않는다. 모집 생성과 참여 확인은 공용 MobileBottomSheet의 제목, 닫기, 본문 스크롤과 하단 안전 여백을 사용한다.

도메인의 CreateRecruitment, AppFooter, SeatMap, TicketPreview가 각각 등록 경로, 실제 안내, 평면 좌석도와 저장에 영향을 주지 않는 티켓 미리보기를 담당한다. 서비스 인원 설정과 보증금은 service-policy.ts, 마감과 분담 계산은 policy.ts, 저장은 booking-store.ts로 분리한다. 신규 UI는 기존 저장 모집의 인원 기준과 비용을 덮어쓰지 않는다.

### 편성 일정 참여 전용 화면

현재 앱은 팀이 편성한 왕복 셔틀에 대한 1인 참여만 제공한다. 사용자 생성과 + 및 링크/달력 입력 진입은 없다. CreateRecruitment, DayCalendar와 creation-service는 재사용 코드로 격리하고 현재 화면에서 호출하지 않는다. 기존 저장 이력을 삭제하거나 신규 참여 대상으로 자동 전환하지 않는다. 가는 편/오는 편 날짜는 별도 데이터와 tripSummary를 사용해 익일도 빠짐없이 표시한다. 희망 탑승지를 바꿔도 모집을 새로 만들지 않는다.

일반 참여자에게 운영자 마감이나 배차 확정 액션을 노출하지 않는다. 신규 인원 기준은 교체 가능한 서비스 설정을 사용하고 기존 모집 저장 기준은 유지한다. 보증금 1인 10,000원은 왕복 분담금과 별도이며 계산에 합산하거나 차감하지 않는다. 공용 MobileBottomSheet는 footer 슬롯으로 주요 버튼과 본문 스크롤을 분리해 안내가 버튼 아래 가려지지 않게 한다.

## 화면 흐름과 주소

주소 기반 화면이 본체다. 링크는 문자열을 직접 쓰지 않고 `src/lib/routes.ts`의 `routes.*`로 만든다.

`/landing` → `/trips` → `/trips/{id}` → `/trips/{id}/sleigh` → `/trips/{id}/apply` → `/trips/{id}/status` → `/trips/{id}/seat` → `/trips/{id}/ticket`

| 화면             | 주소                 | `routes`     | 다음으로 가는 길                                            |
| ---------------- | -------------------- | ------------ | ----------------------------------------------------------- |
| 첫 주소          | `/`                  |              | `/landing`으로 이동                                         |
| 소개             | `/landing`           | `landing`    | 시작 버튼 → 여행 찾기                                       |
| 여행 찾기        | `/trips`             | `trips`      | 카드 → 여행 상세, 탭 → 내 여행, 로고 → 소개                 |
| 여행 상세        | `/trips/{id}`        | `trip(id)`   | 모집 중 → 썰매 꾸미기, 이미 신청 → 신청 현황, 마감 → 비활성 |
| 썰매 꾸미기      | `/trips/{id}/sleigh` | `sleigh(id)` | 1인 신청                                                    |
| 1인 신청, 보증금 | `/trips/{id}/apply`  | `apply(id)`  | 신청 현황                                                   |
| 모집, 배차 현황  | `/trips/{id}/status` | `status(id)` | 좌석 배정                                                   |
| 좌석 배정        | `/trips/{id}/seat`   | `seat(id)`   | 탑승권                                                      |
| 탑승권           | `/trips/{id}/ticket` | `ticket(id)` | 뒤로 → 좌석 배정                                            |
| 내 여행          | `/me`                | `me`         | 신청한 여행 목록                                            |
| 예외 안내        | `/notices/{reason}`  | `notice(…)`  | 여행 찾기                                                   |

팀원이 만든 한 페이지 셔틀 앱은 `/prototype`(썰매 화면은 `/sleigh?trip=`)에 따로 있고 이 흐름과 이어지지 않는다.
