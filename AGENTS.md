# 코드 작성 규칙

AI 도구와 사람이 같이 따르는 기준이다. 해커톤용이라 빠르게 만드는 것을 우선하되, 아래만 지킨다.

## 스택

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · shadcn/ui (Radix) · Prisma 7 · Supabase(Postgres) · Node 26 · pnpm

## 서버와 데이터

- Next 하나로 화면과 서버를 같이 만든다. 따로 BE 서버를 두지 않는다. 로그인은 없다.
- 기본은 서버 컴포넌트다. 상태나 이벤트가 필요한 곳만 `"use client"`를 붙인다.
- DB는 Supabase Postgres이고, 접근은 Prisma로만 한다. `@/lib/db`의 `db`를 서버 코드(서버 컴포넌트, 서버 액션, Route Handler)에서만 쓴다. 클라이언트 컴포넌트에서 import하면 빌드가 막힌다(`server-only`).
- 읽기는 서버 컴포넌트에서, 쓰기는 서버 액션(`"use server"`)으로 한다. 외부에서 호출해야 할 때만 Route Handler(`app/api/.../route.ts`)를 쓴다.
- 서버 액션은 누구나 호출할 수 있는 공개 엔드포인트다. 입력은 서버에서 다시 검사한다.
- DB를 읽는 컴포넌트가 들어가는 페이지는 맨 위에서 `await connection()`(`next/server`)을 호출한다. 빠뜨리면 빌드 때 DB에 접속하려다 실패한다.
- 환경 변수를 추가하면 `.env.example`에도 이름과 설명을 적는다. 브라우저에 노출되는 `NEXT_PUBLIC_`은 비밀값에 쓰지 않는다.
- 예시는 `src/domains/memos`와 `src/app/memos`에 있다. 새 도메인도 같은 모양(`queries.ts`, `actions.ts`, `constants.ts`, `components/`)으로 만든다. `"use server"` 파일은 async 함수만 export할 수 있어서, 화면과 서버가 같이 쓰는 값은 `constants.ts`에 둔다.

## DB 스키마

- 스키마는 `prisma/schema.prisma`에 쓰고, `pnpm db:migrate --name <이름>`으로 마이그레이션을 만든다. 대시보드에서 테이블을 직접 만들거나 고치지 않는다.
- DB는 팀이 하나를 같이 쓴다. `db:migrate` 전에 반드시 main을 pull해 다른 사람의 마이그레이션을 받는다.
- Prisma가 DB 초기화(reset)를 물으면 절대 동의하지 않는다. 모든 데이터가 지워진다. 멈추고 팀에 알린다.
- 새 테이블을 만드는 마이그레이션에는 `ALTER TABLE "<테이블>" ENABLE ROW LEVEL SECURITY;`를 추가한다. Supabase 공개 API로 테이블이 열리지 않게 막는 용도다. Prisma는 영향을 받지 않는다.
- Prisma 7로 고정한다. 설정 파일은 `prisma7.config.ts`다. Prisma 8 문법이나 설정을 쓰지 않는다.
- 클라이언트는 `src/generated/prisma`에 생성된다(git에 올리지 않음). `pnpm install` 때 자동 생성되고, 스키마를 바꾸면 `pnpm prisma generate`.

## 스타일

- Tailwind 클래스만 쓴다. 색은 `src/app/globals.css`의 토큰(shadcn 변수 `bg-primary`, `text-muted-foreground`, `border-border` …와 브랜드 색 `bg-olive`, `border-cinnamon`, `bg-pine` …)만 쓸 수 있고, 없는 클래스는 lint 에러다.
- 임의 값(`bg-[#123456]`)은 lint 에러다. 색을 바꾸려면 `globals.css`의 `:root`, `.dark` 값을 고친다.
- 컴포넌트는 먼저 shadcn에서 가져온다: `pnpm dlx shadcn@latest add <이름>`. `src/components/ui`는 생성된 원본이라 lint에서 제외된다. 고쳐 써도 되지만 직접 새로 만들지 않는다.
- 폰트는 본문 IBM Plex Sans KR(`font-sans`, 대체 Pretendard), 장식 Diphylleia(`font-display`)다. 토큰과 컴포넌트는 `docs/frontend-design-system.md`, 견본은 `/design-system`.

## 폴더

```
src/
  app/                라우트. 여러 도메인을 조합한다
  domains/<도메인>/    그 도메인에서만 쓰는 코드 (components, actions, utils …)
  components/ui/      shadcn 컴포넌트
  components/         여러 도메인이 같이 쓰는 UI
  lib/                db(Prisma), cn 등 공통 함수
  generated/          Prisma가 생성한 코드. 고치지 않는다
```

- 도메인은 다른 도메인을 import하지 않는다. 공통 폴더는 도메인을 import하지 않는다. 둘 다 lint가 막는다.
- 처음에는 도메인 안에 두고, 두 번째 도메인이 필요로 할 때 공통으로 옮긴다.

## 작업을 마치기 전에

- `pnpm check`(lint + 포맷 + 타입)가 통과해야 한다. PR에서는 CI가 build까지 확인한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
