# 코드 작성 규칙

AI 도구와 사람이 같이 따르는 기준이다. 해커톤용이라 빠르게 만드는 것을 우선하되, 아래만 지킨다.

## 스택

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · shadcn/ui (Radix) · Supabase · Node 26 · pnpm

## 서버와 데이터

- Next 하나로 화면과 서버를 같이 만든다. 따로 BE 서버를 두지 않는다.
- 기본은 서버 컴포넌트다. 상태나 이벤트가 필요한 곳만 `"use client"`를 붙인다.
- 데이터 읽기는 서버 컴포넌트에서, 쓰기는 서버 액션(`"use server"`)으로 한다. 외부에서 호출해야 할 때만 Route Handler(`app/api/.../route.ts`)를 쓴다.
- DB와 로그인은 Supabase를 쓴다.
  - 서버: `@/lib/supabase/server`의 `createClient()`를 요청마다 호출한다.
  - 클라이언트 컴포넌트: `@/lib/supabase/client`의 `createClient()`.
  - `src/proxy.ts`가 요청마다 로그인 세션을 갱신한다. 지우지 않는다.
- 테이블에는 RLS(Row Level Security)를 켜고 정책을 둔다. 공개 키(publishable key)는 브라우저에 노출되므로 RLS가 유일한 방어선이다.
- 비밀 키(service role / secret key)는 `NEXT_PUBLIC_`을 붙이지 않고 서버 코드에서만 읽는다.

## 스타일

- Tailwind 클래스만 쓴다. 색은 `src/app/globals.css`의 shadcn 변수(`bg-primary`, `text-muted-foreground`, `border-border` …)만 쓸 수 있고, 없는 클래스는 lint 에러다.
- 임의 값(`bg-[#123456]`)은 lint 에러다. 색을 바꾸려면 `globals.css`의 `:root`, `.dark` 값을 고친다.
- 컴포넌트는 먼저 shadcn에서 가져온다: `pnpm dlx shadcn@latest add <이름>`. `src/components/ui`는 생성된 원본이라 lint에서 제외된다. 고쳐 써도 되지만 직접 새로 만들지 않는다.
- 폰트는 Pretendard(`font-sans`)다.

## 폴더

```
src/
  app/                라우트. 여러 도메인을 조합한다
  domains/<도메인>/    그 도메인에서만 쓰는 코드 (components, actions, utils …)
  components/ui/      shadcn 컴포넌트
  components/         여러 도메인이 같이 쓰는 UI
  lib/                Supabase 클라이언트, cn 등 공통 함수
```

- 도메인은 다른 도메인을 import하지 않는다. 공통 폴더는 도메인을 import하지 않는다. 둘 다 lint가 막는다.
- 처음에는 도메인 안에 두고, 두 번째 도메인이 필요로 할 때 공통으로 옮긴다.

## 작업을 마치기 전에

- `pnpm check`(lint + 포맷 + 타입)가 통과해야 한다. PR에서는 CI가 build까지 확인한다.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
