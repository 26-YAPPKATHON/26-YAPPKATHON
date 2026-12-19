---
name: frontend-design-system
description: 눈길 모바일 목업에서 기존 공용 UI를 찾아 재사용하고 프레임과 상태를 유지한다.
---

# 눈길 모바일 UI

새 작업 전에 `src/components/ui`와 `src/components/mobile` 및 현재 사용처를 먼저 검색한다. Button, Card, Sheet 등 shadcn 원본을 우선 쓰고 반복 표현이 있으면 생성 원본 밖에 얇은 조합 컴포넌트를 만든다. 공용 폴더에는 축제 데이터, 예약 로직이나 도메인 import를 넣지 않는다.

## 실제 공용 UI

- `src/components/mobile/mobile-controls.tsx`의 MobileCard: shadcn Card의 간격과 테두리를 통일한다. 웨이팅 카드와 BoardingPass에서 사용한다.
- FilterChips: 단일 범주를 고르는 수평 필터다. 홈의 행사 필터에 쓰며 aria-pressed로 현재 선택을 나타낸다. 내비 탭과 이진 스위치는 의미가 다르므로 혼용하지 않는다. 이진 설정이 없어 새 Toggle이나 Switch를 만들지 않았다.
- MobileBottomSheet: 기존 Sheet를 조합해 제목, 설명과 닫기를 제공한다. 출발지 선택에 사용한다. 프레임 요소를 container로 전달해 배경과 패널 모두 모바일 프레임에 한정한다. 닫기, Escape와 선택 후 트리거 포커스 복귀를 유지한다.
- `src/domains/winter-shuttle/components/winter-ui.tsx`의 FestivalPoster, StatusBadge, BoardingPass는 축제 데이터와 상태 의미를 사용하므로 도메인 내부에 둔다.

## 배치와 스타일

핸디버스의 공개 모바일 홈과 상세를 참고한다. 56px 헤더, 낮은 가로 배너, 세로 포스터의 가로 탐색, 2열 행사 목록, 14px 행사명과 가격, 회색 구분선과 간결한 흰 하단 내비를 기본으로 한다. 큰 겨울 일러스트와 장식 패널은 쓰지 않는다. 사진은 출처와 이용 조건을 기록하며 이미지 위 순위, 연도, 날짜와 장소 등 장식은 얹지 않는다. 목록은 사진, 제목과 가격을 우선하고 날짜는 한 줄까지만 쓴다. 기본 모집 중 배지는 숨기고 이미 신청한 항목 등 신청 가능 여부가 달라지는 예외만 짧게 표시한다. 모집 인원은 상세에서 확인한다.

PC에서도 max-w-120(480px) 단일 프레임을 중앙에 유지한다. 화면은 h-dvh, 프레임 내부 scroll 영역만 스크롤되고 헤더, 신청 CTA와 하단 내비는 flex의 shrink-0 형제로 고정한다. 데스크톱 다열 앱 레이아웃을 추가하지 않는다. 색은 globals.css 토큰과 Pretendard를 사용한다.

## 회귀 확인

360, 390, 430px와 PC에서 프레임 너비, 가로 넘침, 내부 스크롤, CTA 위치를 확인한다. 바텀시트 닫기와 Escape, 선택 후 포커스 복귀, 배경 스크롤 차단을 확인한다. 기존 참여와 생성, 기준 충족, 기사 연결, 확정, 탑승권, 복원과 재시작을 조작하고 pnpm check/build를 실행한다. 가상 데이터와 실제 연동 한계는 PR과 작업 문서에 기록하고 화면에 개발용 안내를 노출하지 않는다. 클릭 가능한 요소는 pointer, disabled와 aria-disabled는 not-allowed로 표시하며 텍스트 입력의 커서는 유지한다.

PC 프레임은 상하 외부 여백, 둥근 외곽선과 그림자 없이 100dvh를 채운다. 모바일은 전폭이며 viewport-fit=cover 및 safe area 상하 여백을 유지한다.
