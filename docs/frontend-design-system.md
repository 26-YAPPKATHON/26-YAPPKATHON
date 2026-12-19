# 눈길 공용 UI 가이드

## 기준과 범위

[SEED Tabs](https://seed-design.io/components/tabs)와 [Foundations](https://seed-design.io/foundations)의 의미 기반 토큰 구조를 참고한다. 탭은 Line Medium/Hug로 높이 44px, 16px 굵은 글자, 10px 수평 패딩, 2px 중립 선택선과 1px 옅은 구분선을 사용한다. SEED 패키지는 추가하지 않고 기존 radix-ui와 Tailwind를 사용한다. 눈길 브랜드, Pretendard와 480px 프레임은 유지한다. 흰 표면과 하늘색 배경, #155AA8 버튼(흰 글자 대비 6.86:1)을 기본으로 한다.

## 토큰

| 역할                | Tailwind 사용                | 연결 또는 값     |
| ------------------- | ---------------------------- | ---------------- |
| 기본 콘텐츠, 선택선 | text-content, border-content | card-foreground  |
| 보조 콘텐츠         | text-content-subtle          | muted-foreground |
| 비활성              | text-content-disabled        | ring             |
| 기본 표면           | bg-surface                   | card             |
| 약한 테두리         | border-stroke-subtle         | border           |
| 키보드 포커스       | ring-focus-ring              | primary          |
| Medium 조작 높이    | h-control-medium             | 44px             |
| 탭 패딩             | px-tab, py-tab               | 10px             |
| 조작 요소 사이      | gap-control                  | 6px              |
| 섹션 간격           | pt-section, px-section       | 16px             |
| 탭 라벨             | text-label                   | 16/24px          |
| 작은 조작 라벨      | text-caption                 | 13/18px          |

색 값은 globals.css에서 기존 shadcn 변수에 연결하며 컴포넌트에서 임의 색을 쓰지 않는다. 선택 상태는 중립색 텍스트와 선, 비활성은 disabled 토큰, 키보드 포커스는 focus-visible 링으로 표현한다.

## 컴포넌트 선택

먼저 `src/components/ui`와 `src/components/mobile`의 사용처를 검색한다. Button, Card와 Sheet 원본을 재사용한다. 공용 폴더는 도메인 데이터나 예약 로직을 import하지 않는다.

`src/components/mobile/line-tabs.tsx`의 LineTabs는 options, value, onValueChange, label과 children을 받는다. label은 tablist의 접근 가능한 이름이며 각 탭과 패널은 Radix가 연결한다. 방향키, Home과 End로 탭을 고르고 Tab으로 패널에 진입한다. 긴 라벨은 줄바꿈 대신 가로 스크롤한다.

같은 파일의 CheckFilter는 checked, onCheckedChange와 label을 받는 독립 checkbox다. 현재 홈의 독립 모집 필터에 사용한다. Space로 전환하고 라벨을 눌러도 작동한다. 필터와 탭, 앱 하단 내비는 서로 다른 의미로 유지한다.

`mobile-controls.tsx`의 MobileCard는 surface와 content 토큰을 적용한 Card 조합이다. MobileBottomSheet는 Sheet 조합이며 container를 모바일 프레임으로 전달한다. 닫기, Escape와 포커스 복귀를 보존한다.

## 검증

360/390/430px와 PC 프레임에서 모든 라벨, 선택선, 가로 넘침, 키보드 포커스를 확인한다. 모집 체크 필터와 빈 결과를 확인한다. 편성 일정 참여, 복원과 초기화 흐름을 회귀 검증한다. 상태나 서버 로직은 UI 토큰 정리와 함께 바꾸지 않는다.

## 현재 화면 적용

홈의 카테고리 탭은 제거했다. LineTabs는 공용 구현으로 보존하되 현재 홈에서 사용하지 않으며 숨은 카테고리 상태도 없다. CheckFilter로 모집 중만 독립 필터링한다.

MobileCarousel은 기획전과 통합 모집 사진 목록에 적용한다. 실제 가로 트랙에만 carousel-track 유틸리티를 쓰고 세로 스크롤은 숨기지 않는다. PC 화살표는 hover/focus에서 이미지 또는 카피 아래에 표시한다. 드래그는 이미지 기본 끌기를 막고 클릭을 억제한다. 자동 재생은 없다.

DayCalendar는 날짜 문자열을 그대로 다루며 과거와 확인된 기간 밖을 비활성한다. 외부 행사에 미확인 기간을 추정하지 않는다. 모집 생성과 참여 확인은 공용 MobileBottomSheet의 제목, 닫기, 본문 스크롤과 하단 안전 여백을 사용한다.

도메인의 CreateRecruitment, AppFooter, SeatMap, TicketPreview가 각각 등록 경로, 실제 안내, 평면 좌석도와 저장에 영향을 주지 않는 티켓 미리보기를 담당한다. 서비스 인원 설정과 보증금은 service-policy.ts, 마감과 분담 계산은 policy.ts, 저장은 booking-store.ts로 분리한다. 신규 UI는 기존 저장 모집의 인원 기준과 비용을 덮어쓰지 않는다.

## 편성 일정 참여 전용 화면

현재 앱은 팀이 편성한 왕복 셔틀에 대한 1인 참여만 제공한다. 사용자 생성과 + 및 링크/달력 입력 진입은 없다. CreateRecruitment, DayCalendar와 creation-service는 재사용 코드로 격리하고 현재 화면에서 호출하지 않는다. 기존 저장 이력을 삭제하거나 신규 참여 대상으로 자동 전환하지 않는다. 가는 편/오는 편 날짜는 별도 데이터와 tripSummary를 사용해 익일도 빠짐없이 표시한다. 희망 탑승지를 바꿔도 모집을 새로 만들지 않는다.

일반 참여자에게 운영자 마감이나 배차 확정 액션을 노출하지 않는다. 신규 인원 기준은 교체 가능한 서비스 설정을 사용하고 기존 모집 저장 기준은 유지한다. 보증금 1인 10,000원은 왕복 분담금과 별도이며 계산에 합산하거나 차감하지 않는다. 공용 MobileBottomSheet는 footer 슬롯으로 주요 버튼과 본문 스크롤을 분리해 안내가 버튼 아래 가려지지 않게 한다.
