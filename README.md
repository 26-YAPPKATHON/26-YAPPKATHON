# 26-YAPPKATHON

Next.js 풀스택 + Prisma + Supabase(Postgres)로 만드는 해커톤 프로젝트.

## 시작하기

1. [mise](https://mise.jdx.dev)로 Node 26, pnpm 12를 맞춘다. 쓰지 않으면 같은 버전을 직접 설치한다.
2. Supabase에서 프로젝트를 만들고, `.env.example`을 `.env`로 복사해 Connect 화면의 연결 주소 두 개를 넣는다.
3. 마이그레이션을 적용하고 실행한다.

   ```sh
   mise install
   pnpm install
   pnpm db:deploy
   pnpm dev
   ```

## 명령어

| 명령                                | 하는 일                           |
| ----------------------------------- | --------------------------------- |
| `pnpm dev`                          | 개발 서버 (http://localhost:3000) |
| `pnpm build`                        | 프로덕션 빌드                     |
| `pnpm check`                        | lint + 포맷 확인 + 타입 검사      |
| `pnpm format`                       | Prettier로 포맷                   |
| `pnpm dlx shadcn@latest add <이름>` | shadcn 컴포넌트 추가              |

예시 페이지는 `/memos`에 있다. 코드 작성 규칙은 [AGENTS.md](./AGENTS.md)에 있다.

## 네이버 지도 SDK 초기 설정

Maps JavaScript v3를 필요한 클라이언트 화면에서만 불러온다. 탑승 거점 지도는 공용
컴포넌트 `BoardingMap`(`src/components/noel/boarding-map.tsx`)으로 그린다. 키가 없으면
SDK를 요청하지 않고 거점 목록과 네이버 지도 링크를 대신 보여 준다.

1. 이 프로젝트용 네이버 클라우드 Maps Application을 생성하고 Dynamic Map을 활성화한다.
2. Web 서비스 URL에 `http://localhost:3000`과 실제 배포 주소를 등록한다.
3. `.env`에 `NEXT_PUBLIC_NAVER_MAP_KEY_ID`를 넣고 개발 서버를 재시작한다.
   배포에서는 빌드 전에 설정하고 변경 시 재빌드한다. 브라우저에 공개되는 Key ID만
   사용하며 Client Secret이나 다른 프로젝트의 키는 넣지 않는다.
4. `"use client"` 컴포넌트의 effect 또는 이벤트에서 아래처럼 사용한다.

```tsx
import { loadNaverMaps } from "@/lib/naver-maps";

const maps = await loadNaverMaps();
const map = new maps.Map(container, {
  center: new maps.LatLng(37.5665, 126.978),
  zoom: 15,
});
// 컴포넌트가 사라지면 map.destroy()를 호출한다.
```

호출부는 Promise의 실패를 catch해 대체 UI를 표시해야 한다. 키 누락은 요청 전에
실패하고 네트워크 오류, 15초 초과, 인증 오류도 실패로 전달한다. 동시 호출은 같은
Promise를 공유하며 네트워크 오류 뒤에는 다시 호출할 수 있다. 인증 실패는 설정을
수정한 후 새로고침한다. SDK 완료 이후 인증 실패도 있으므로 지도 화면은
`NAVER_MAPS_AUTH_FAILURE_EVENT`를 window에서 구독하고 정리 시 해제해야 한다.
지도를 effect에서 생성한다면 비동기 로딩 도중 unmount 여부도 확인한다.

참고 프로젝트의 SDK 주소, 완료 콜백, 인증 실패 처리 패턴만 확인했다. GL, 검색 API,
로그인 SDK는 이번 초기 설정에 포함하지 않는다. GL이 필요해지면 submodule과 완료
조건을 함께 확장한다. [네이버 공식 시작 가이드](https://navermaps.github.io/maps.js.ncp/docs/tutorial-2-Getting-Started.html)

### mise로 실행하기

저장소 루트의 `mise.toml`이 Node 26과 pnpm 12를 지정한다. 셸 설정과 전역 기본
Node를 바꾸지 않고 아래처럼 실행할 수 있다([mise exec 문서](https://mise.jdx.dev/cli/exec.html)).

```sh
mise trust
mise install
mise exec -- node --version
mise exec -- pnpm --version
mise exec -- pnpm install
mise exec -- pnpm dev
mise exec -- pnpm check
mise exec -- pnpm build
```

Homebrew로 설치했지만 PATH에 없다면 `mise` 대신 `/opt/homebrew/bin/mise`를 쓴다.
기존 터미널과 실행 중인 서버의 Node 버전은 자동으로 바뀌지 않는다. 서버를 새로
실행할 때 위 명령을 사용한다. 이 설정은 저장소 경로에서 실행할 때 적용된다.
