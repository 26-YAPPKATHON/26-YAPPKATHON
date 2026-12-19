# Vercel 배포 준비

## 현재 상태와 제한

2026-12-19 기준 `iftype-4425` 인증으로 유일한 팀 `iftype-trial`(Hobby)을 확인했다.
`26-yappkathon` 프로젝트를 생성하고 로컬 디렉터리를 연결했다.
프로젝트: https://vercel.com/iftype-trial/26-yappkathon

GitHub `26-YAPPKATHON/26-YAPPKATHON` 연결은 실패했으며 현재 **Git Repository: Not connected**다.
조직의 private 저장소는 [Hobby Git 배포 제한](https://vercel.com/docs/git#using-hobby-teams)에 해당한다.
권한 변경, 공개 전환, 유료 변경, 배포는 하지 않았다.
[외부 CI 공식 문서](https://vercel.com/docs/git/external-pipelines)는 CLI 사용법을 안내하지만 이 제한의 예외를 명시하지 않는다.
따라서 Actions를 제한 우회 수단으로 구성하지 않으며, Vercel에 현재 계정과 저장소의 지원 여부를 먼저 확인해야 한다.
현재 실행 가능한 배포 workflow는 없다. PR을 병합해도 이 프로젝트로 자동 배포되지 않는다.

## 호환성과 기본 설정

- Framework: Next.js, Root Directory: `.`, Output Directory: 기본값.
- Build Command: `pnpm build`. Install Command는 기본 감지를 사용한다.
- [Vercel Node 문서](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)는 26.x를 지원한다. 기존 `engines.node`와 mise의 Node 26을 유지한다.
- [Next.js 요구사항](https://nextjs.org/docs/app/getting-started/installation)은 Node 20.9 이상이다. 현재 Next.js 16.5.0을 유지한다.
- [Vercel pnpm 문서](https://vercel.com/docs/package-managers)는 pnpm 12와 Corepack 고정을 지원한다. `packageManager: pnpm@12.26.0`을 유지한다. 배포 지원 확인 후 대상 환경에서 Corepack을 활성화하고 설치 로그의 실제 버전을 확인한다.
- [Prisma 7 배포 문서](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/serverless/deploy-to-vercel)의 `postinstall: prisma generate`가 이미 있다. 생성은 DB 연결 없이 성공했다. Prisma 8 안내를 적용하지 않는다.
- [Prisma 7 요구사항](https://www.prisma.io/docs/orm/v7/reference/system-requirements)은 LTS를 지원하지만 명시된 최소 버전 표에는 26이 없다. Node 26에서 로컬 생성과 빌드는 통과했고 Vercel 런타임 DB 호환성은 미검증이다.
- `/memos`는 `await connection()` 이후 조회한다. 빌드 결과에서 동적 경로임을 확인했다. 마이그레이션 명령을 빌드에 추가하지 않는다.

## 사용자가 직접 설정할 환경변수

값은 문서, 로그, PR에 기록하지 않는다. 기존 `.env.example`은 DB 이름만 안내하며 SDK PR #1과의 충돌을 피하기 위해 수정하지 않는다.

| 이름                                 | 적용 위치와 범위                                                         | 용도                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                       | Vercel Preview, Production의 서버 런타임. 로컬 Development는 로컬 `.env` | Supabase Transaction pooler, 포트 6543. Preview는 별도 테스트 DB 사용                                |
| `DIRECT_URL`                         | 로컬 또는 별도 승인된 마이그레이션 환경만                                | Session pooler 또는 Direct, 포트 5432. 일반 빌드와 Vercel 런타임에는 불필요                          |
| `NEXT_PUBLIC_NAVER_MAP_KEY_ID`       | SDK PR #1 반영 후 GitHub Actions Secret. 빌드 시 주입                    | 브라우저에 포함되는 공개 지도 키 ID. 브라우저 비밀값으로 취급하지 않으며 네이버에 허용 URL 등록 필요 |
| `ENABLE_EXPERIMENTAL_COREPACK`       | Vercel의 배포 대상 환경 빌드 설정                                        | 기존 packageManager로 pnpm 버전을 고정하는 플랫폼 설정                                               |
| `VERCEL_TOKEN`                       | 지원 확인 후 GitHub Actions Secret만                                     | CLI 인증. 로컬 인증 파일을 복사하지 않음                                                             |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | 지원 확인 후 GitHub Actions Variables 또는 Secrets                       | 대상 팀과 프로젝트 식별. 대시보드에서 사용자가 확인                                                  |

`NEXT_PUBLIC_` 변수는 빌드 결과에 고정된다. GitHub Secrets에 저장만 해서는 Vercel 원격 빌드에 전달되지 않는다.
사전 빌드 방식을 선택하면 Actions의 build 단계에서 명시적으로 주입해야 한다.
서버 DB 값은 Vercel에만 두고 Actions에서 출력하거나 소스에 포함하지 않는다.

## 지원 확인 후 수동 배포와 재배포 단계

아래는 아직 구현하거나 실행하지 않은 절차다. 현재 Hobby 제한의 지원 확인 전에는 진행하지 않는다.

1. Vercel에서 해당 저장소와 계정의 배포 허용 여부를 확인한다. 요금 변경이나 저장소 공개 전환은 별도 결정이다.
2. 배포 workflow를 별도 검토한다. 트리거는 `workflow_dispatch`만 사용하고 push, PR 자동 실행과 production 옵션을 넣지 않는다. 권한은 `contents: read`로 제한한다.
3. Node 26과 pnpm 12.26.0을 설치하고 frozen lockfile 설치, `pnpm check`를 수행한다. Vercel CLI 버전을 고정한다.
4. 공식 외부 CI 절차의 `vercel pull --environment=preview`, `vercel build`, `vercel deploy --prebuilt` 순서를 검토한다. 이 단계는 원격 환경변수를 가져오므로 사용자 실행 시에만 허용한다. `--prod`는 사용하지 않는다.
5. `NEXT_PUBLIC_NAVER_MAP_KEY_ID`를 build 단계의 환경변수로 주입하고 누락 시 값 출력 없이 실패시킨다. Preview DB와 지도 허용 도메인을 확인한다.
6. 사용자가 Preview 실행을 승인한 후 수동 실행한다. `/`(→ `/landing`)와 지도 SDK 로딩, 허용 도메인, `/memos` 조회를 확인한다. 메모 쓰기는 별도 승인된 테스트 데이터로만 검증한다.
7. 키 또는 빌드 변수를 바꾸면 새 빌드부터 같은 Preview 절차를 반복한다. 기존 산출물의 재사용으로 공개 키가 갱신되지는 않는다.
8. Production 승격과 DB migration은 별도 승인과 검증 대상으로 남긴다.

## 검증 범위

독립 worktree에서 DB 환경변수 없이 frozen 설치, Prisma 생성, `pnpm check`, `pnpm build`가 통과했다.
로컬 production 서버에서 `/`는 HTTP 200, 없는 경로는 HTTP 404였다.
`/memos`는 빌드 시 동적 경로로 확인했으며 실제 DB 조회와 쓰기는 실행하지 않았다.
지도 SDK PR #1은 포함하지 않았으므로 지도 키, SDK 로딩과 도메인 설정은 미검증이다.
Vercel 빌드, 배포 URL, Actions 배포, 실제 DB 연결은 검증하지 않았다.
