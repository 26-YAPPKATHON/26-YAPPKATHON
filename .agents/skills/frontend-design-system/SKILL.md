---
name: frontend-design-system
description: 눈길 겨울 셔틀 화면의 토큰, 일러스트와 상태 컴포넌트를 사용한다.
---

# 눈길 화면 디자인

색상은 globals.css의 테마 토큰만 사용한다. primary #005B52는 주요 행동, secondary #E3F6ED는 모집과 상태 배경, ticket #103C4A는 탑승권 바탕, destructive #FF553A는 위치 강조에 쓴다. surface는 흰색이다. Pretendard와 큰 제목, 24px 안팎의 화면 여백, 둥근 카드를 유지한다.

도메인 내부 공통 UI는 winter-ui.tsx에 있다. WinterArtwork는 mountain 속성으로 설산과 마을 에셋을 선택하며 sizes로 반응형 이미지를 제공한다. StatusBadge는 PHASES 상수의 상태를 표현한다. BoardingPass는 확정된 여정만 받고 데모 QR, 출발지, 시간, 좌석, 절취선을 함께 표시한다.

버튼은 shadcn Button을 사용한다. 고정 하단 탐색 위에 상세 참여 CTA가 보이도록 sticky bottom-24를 사용한다. 새 화면에서도 로컬 시연 안내와 실제 탑승 불가 표시를 유지한다. 카드 상태는 저장 데이터에서 읽고 장식용 동작 버튼을 추가하지 않는다.

변경 후 pnpm check와 build, 390×844 모바일과 데스크톱에서 참여부터 탑승권까지 확인한다. 생성 이미지를 화면 전체 캡처로 대체하지 않는다.
