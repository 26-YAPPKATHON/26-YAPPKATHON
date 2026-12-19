# Vercel 준비 작업 이력

## 2026-12-19

- AI 도구: Orca의 Codex를 사용해 공식 문서 조사, CLI 상태 확인, 별도 chore PR 문서와 검증 기록을 작성했다.
- 최신 main `81b409e`에서 별도 worktree와 `chore/vercel-readiness` 브랜치를 생성했다. SDK PR #1 파일은 수정하지 않았다.
- Vercel CLI 69.5.0으로 인증 사용자, 유일한 Hobby 팀과 기존 프로젝트 목록을 확인했다. 해당 저장소 프로젝트가 없어 `iftype-trial/26-yappkathon`을 생성했다.
- CLI link의 GitHub 연결 시도는 실패했다. 이후 조직 private 저장소의 Hobby 제한을 공식 문서로 확인했고 재시도하지 않았다.
- CLI link가 자동 생성한 `.env.local`은 열거나 출력하지 않고 삭제했다. 사용자 DB와 지도 환경변수는 읽거나 입력하지 않았다.
- Next.js 설치 패키지의 `app/getting-started/deploying.md`와 `app/api-reference/functions/connection.md`를 읽었다. Node, pnpm, Prisma 공식 문서와 남은 제약은 [배포 안내](../vercel.md)에 기록했다.
- frozen lockfile 설치와 Prisma 7.10.1 생성이 성공했다. Node 26.15.1, pnpm 12.26.0으로 check와 비밀값 없는 build가 통과했다.
- 로컬 production 서버의 홈은 HTTP 200, 없는 경로는 HTTP 404였다. `/memos`는 동적 렌더링으로 빌드되었다.
- 배포, DB 조회 및 변경, migration, production 승격, 요금 변경은 실행하지 않았다.
- 외부 CI 문서는 Hobby 제한 예외를 명시하지 않아 실행 가능한 workflow 추가를 보류했다. 지원 확인, 실제 배포와 지도 SDK 통합 검증이 남아 있다.
