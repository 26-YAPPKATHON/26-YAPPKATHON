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
