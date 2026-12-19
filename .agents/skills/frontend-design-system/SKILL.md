---
name: frontend-design-system
description: Noël, Solo 모바일 화면을 만들 때 디자인 토큰과 공용 UI를 찾아 재사용하고 프레임과 상태를 유지한다.
---

# Noël, Solo 모바일 UI

기준 시안은 `noel-solo-mobile-design.html`(모바일 390px)이다. 토큰, 컴포넌트, 에셋의 전체 목록은 `docs/frontend-design-system.md`에 있고, 견본은 `/design-system`에서 확인한다.

새 작업 전에 `src/components/ui`, `src/components/noel`, `src/components/mobile` 및 현재 사용처를 먼저 검색한다. Button, Card, Sheet 등 shadcn 원본을 우선 쓰고 반복 표현이 있으면 생성 원본 밖에 얇은 조합 컴포넌트를 만든다. 공용 폴더에는 축제 데이터, 예약 로직이나 도메인 import를 넣지 않는다.

## 실제 공용 UI

- `src/components/noel`: AppFrame, AppBar(64px, 로고 또는 뒤로 가기+제목), BottomActionBar, BottomNav, BrandLogo, PageHeading, Section, InfoList/InfoRow, Notice, StepList, CountProgress, OptionCard, MediaCard. 새 화면은 이 조합을 먼저 쓴다.
- shadcn 변형: 하단 주요 버튼은 `Button size="cta"`, 예외 화면 버튼은 `variant="pine"`, 필터 칩은 `variant="chip" size="chip"`과 `aria-pressed`. 상태 배지는 `Badge variant="status"`, 정해지지 않은 값은 `variant="pending"`.
- `src/components/mobile/mobile-controls.tsx`의 MobileCard: shadcn Card의 간격과 테두리를 통일한다. 웨이팅 카드와 BoardingPass에서 사용한다.
- `src/components/mobile/line-tabs.tsx`의 LineTabs: 기존 radix-ui Tabs로 카테고리와 패널을 연결한다. Line Medium/Hug, 높이 44px, 16px 굵은 글자, 2px 중립색 선택선과 1px 구분선이다. Arrow/Home/End로 선택과 포커스를 이동하고 Tab으로 패널에 진입한다. 배경 장식이나 둥근 칩을 쓰지 않는다.
- 같은 파일의 CheckFilter: 네이티브 checkbox를 사용하는 독립 이진 필터다. 제목 행 오른쪽의 모집 중 필터에 사용하며 현재 홈에서는 카테고리 없이 독립적으로 사용한다. Space로 전환한다. 신청이 마감된 모집만 제외하며 최소 인원 충족만으로 제외하지 않는다. 내비 탭과 체크 필터의 의미를 혼용하지 않는다.
- MobileBottomSheet: 기존 Sheet를 조합해 제목, 설명과 닫기를 제공한다. 출발지 선택에 사용한다. 프레임 요소를 container로 전달해 배경과 패널 모두 모바일 프레임에 한정한다. 닫기, Escape와 선택 후 트리거 포커스 복귀를 유지한다.
- `src/domains/winter-shuttle/components/winter-ui.tsx`의 FestivalPoster, StatusBadge, BoardingPass는 축제 데이터와 상태 의미를 사용하므로 도메인 내부에 둔다.

## 배치와 스타일

시안을 따른다. 종이색 바탕(`bg-background`)에 64px 상단 바와 아래 구분선, 화면 제목은 와인색 `text-title`, 여행 카드는 사진이 위에 붙은 `MediaCard`, 안내는 크림 `Notice`, 하단 주요 버튼은 와인색 52px다. 선택 상태(칩, 진행 막대, 체크박스, 라디오, 단계 번호)는 올리브, 강조 문장은 시나몬 점선 상자, 탑승권 바탕은 `bg-ticket`, 예외 화면 주요 버튼은 파인이다. 랜딩은 `text-display` 제목과 `/brand/hero-sleigh.png` 일러스트를 쓴다.

색은 globals.css 토큰 이름만 쓰고 hex나 임의 값을 넣지 않는다. 필요한 색이 없으면 `:root`와 `.dark`에 토큰을 추가하고 문서 표도 고친다. 글꼴은 본문 `font-sans`(IBM Plex Sans KR, 대체 Pretendard), 축제 이름과 탑승권 제목 같은 장식 문구만 `font-display`(Diphylleia)다. 사용자 문장은 해요체로 짧게 쓰고, 금액, 기한 등 정해지지 않은 값은 지어내지 않고 '미정' 배지로 표시한다. 사진은 출처와 이용 조건을 기록한다.

PC에서도 max-w-120(480px) 단일 프레임을 중앙에 유지한다. 화면은 h-dvh, 프레임 내부 scroll 영역만 스크롤되고 헤더, 신청 CTA와 하단 내비는 flex의 shrink-0 형제로 고정한다. 데스크톱 다열 앱 레이아웃을 추가하지 않는다.

## 회귀 확인

360, 390, 430px와 PC에서 프레임 너비, 가로 넘침, 내부 스크롤, CTA 위치를 확인한다. 바텀시트 닫기와 Escape, 선택 후 포커스 복귀, 배경 스크롤 차단을 확인한다. 편성 일정 참여, 기준 충족, 기사 연결과 확정 fixture, 탑승권, 복원과 초기화를 확인하고 pnpm check/build를 실행한다. 가상 데이터와 실제 연동 한계는 PR과 작업 문서에 기록하고 화면에 개발용 안내를 노출하지 않는다. 클릭 가능한 요소는 pointer, disabled와 aria-disabled는 not-allowed로 표시하며 텍스트 입력의 커서는 유지한다.

PC 프레임은 상하 외부 여백, 둥근 외곽선과 그림자 없이 100dvh를 채운다. 모바일은 전폭이며 viewport-fit=cover 및 safe area 상하 여백을 유지한다.

## 의미 토큰 (SEED 구조)

SEED Foundations의 의미 기반 토큰 구조를 globals.css의 shadcn 변수에 연결해 두었다. 색 값은 Noël, Solo 팔레트를 따른다. content는 진한 중립색, content-subtle은 회색, content-disabled는 비활성, stroke-subtle은 옅은 테두리, surface는 공용 카드, focus-ring은 primary다. LineTabs와 CheckFilter, MobileCard와 MobileBottomSheet에서 실제 사용한다.

간격은 control-medium=44px, tab=10px, control=6px, section=16px이며 타이포는 label=16/24px, caption=13/18px다. selected는 content와 2px 선, disabled는 content-disabled, focus-visible은 focus-ring으로 표현한다. 새 UI는 이 역할 토큰과 시안 토큰(`text-title`, `h-cta`, `px-page`, `rounded-xl`, `shadow-card` 등)을 먼저 사용하고, 의미가 다르면 토큰을 추가한다. 480px 프레임은 유지한다.

## 기존 왕복 셔틀 프로토타입 (홈)

현재 홈은 카테고리 행과 숨은 카테고리 상태 없이 단일 모집 캐러셀과 독립 CheckFilter를 사용한다. 기존 LineTabs 구현은 보존하나 홈에는 적용하지 않는다. 실제 행사와 출처는 festival-data.ts, 서비스 인원 기준과 보증금은 service-policy.ts, 계산은 policy.ts, 복원과 노선별 상태는 booking-store.ts를 먼저 확인한다.

현재 사용자 생성은 제공하지 않는다. 보존한 CreateRecruitment의 목록/링크 경로와 DayCalendar는 명시적인 재도입 요청이 있을 때만 재사용한다. 외부 링크를 자동 요청하지 않고 알 수 없는 행사에 다른 포스터나 가격을 붙이지 않는다. 서비스 기준은 읽기 전용이며 기존 저장값은 유지한다. AppFooter 안내 링크는 해당 내용의 시트로 연결하고 초기화는 도움말 안에 둔다. TicketPreview는 저장을 변경하지 않는 별도 UI 상태다. 배차 확정 전 실제 좌석과 QR을 노출하지 않는다.

MobileCarousel의 가로 트랙만 scrollbar 숨김을 적용한다. SeatMap과 내 여정은 외곽 카드와 입체 효과를 추가하지 않는다. 상세는 헤더 아래 1:1 전폭으로 유지한다. 공식 포스터는 원본 contain과 배경 cover 블러를 분리하고 출처 및 이미지 이용 조건을 작업 기록에 남긴다.

## 편성 일정 참여 전용 화면

현재 앱은 팀이 편성한 왕복 셔틀에 대한 1인 참여만 제공한다. 사용자 생성과 + 및 링크/달력 입력 진입은 없다. CreateRecruitment, DayCalendar와 creation-service는 재사용 코드로 격리하고 현재 화면에서 호출하지 않는다. 기존 저장 이력을 삭제하거나 신규 참여 대상으로 자동 전환하지 않는다. 가는 편/오는 편 날짜는 별도 데이터와 tripSummary를 사용해 익일도 빠짐없이 표시한다. 희망 탑승지를 바꿔도 모집을 새로 만들지 않는다.

일반 참여자에게 운영자 마감이나 배차 확정 액션을 노출하지 않는다. 신규 인원 기준은 교체 가능한 서비스 설정을 사용하고 기존 모집 저장 기준은 유지한다. 보증금 1인 10,000원은 왕복 분담금과 별도이며 계산에 합산하거나 차감하지 않는다. 공용 MobileBottomSheet는 footer 슬롯으로 주요 버튼과 본문 스크롤을 분리해 안내가 버튼 아래 가려지지 않게 한다.
