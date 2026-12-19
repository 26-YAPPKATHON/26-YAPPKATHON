# 백엔드 로컬 구현 기록

브랜치: `backend/noel-api-local`, 기준 `origin/main`의 `67cb963` (PR #6). 스테이징, 커밋, push, PR, 배포, 운영 DB 연결과 외부 발송은 하지 않았다. 백엔드 구현은 프론트 및 공용 UI 파일을 변경하지 않는다. `docs/api-spec.md` 변경은 Prettier 서식만이며 프론트의 별도 포맷 변경과 중복 커밋하면 안 된다.

명세의 11개 API, 로컬 세션 발급, 로컬 운영 취소와 환불 완료 제어를 구현했다. Next Route Handler가 `src/domains/travel/service.ts`를 호출하며 기존 서버 액션과 메모 기능은 유지한다. 서버 액션을 추가할 때도 같은 도메인 서비스를 사용해야 한다. 인증 필수 요구는 기존 로그인 없음 원칙보다 새 명세를 우선했다.

왕복 패키지가 신청 단위다. 이전 운영 적용 SQL을 읽고 기존 테이블의 컬럼과 제약, 방문일 검증 트리거를 보존하는 베이스라인을 작성했다. 베이스라인에는 기존 실제 축제 INSERT가 없으며 운영 13개 초안은 수정하지 않았다. 운영 DB에서 최초 마이그레이션을 적용하려면 운영자가 기존 SQL과 베이스라인을 대조하고 `migrate resolve --applied 20261219010000_existing_festival_baseline`로 이력을 맞춰야 한다. **현재 이 작업은 실행하지 않았고 운영 배포 가능한 것으로 승인하지 않았다.** 신규 테이블에는 RLS를 적용했다.

## 실행과 검증

로컬 전용 PostgreSQL 데이터 디렉터리는 `/tmp/noel-api-db/data`, 포트는 55438, DB는 `noel_local`이다. 로컬 DB 초기화나 삭제 명령은 자동화하지 않았다. 3108은 사용하지 않았다.

```sh
mise exec -- pnpm install
# DATABASE_URL과 DIRECT_URL은 반드시 위 로컬 DB로만 지정한다.
mise exec -- pnpm db:deploy
mise exec -- pnpm prisma generate
NOEL_LOCAL_DEMO=1 mise exec -- pnpm dev --hostname 127.0.0.1 --port 3118
NOEL_LOCAL_DEMO=1 mise exec -- pnpm exec tsx scripts/noel-seed.ts
NOEL_LOCAL_DEMO=1 mise exec -- node --test tests/noel-http.test.mjs
NOEL_LOCAL_DEMO=1 mise exec -- pnpm exec tsx --test tests/noel-rules.test.ts tests/noel-lifecycle.test.ts
mise exec -- pnpm check
mise exec -- pnpm build
# 프로덕션 차단 검증 시에만 별도 터미널에서 next start --hostname 127.0.0.1 --port 3119 실행
NOEL_LOCAL_DEMO=1 mise exec -- node --test tests/noel-production.test.mjs
```

HTTP 테스트는 자체 비식별 fixture를 추가한다. 로컬 시드는 실패하거나 재실행해도 운영 데이터를 삭제하지 않는다. 개발 API 주소는 `http://127.0.0.1:3118/api`, 프로덕션 모드 검증 주소는 `http://127.0.0.1:3119/api`다. 호스트를 일관되게 사용하고 POST, PUT, DELETE에 동일 출처 Origin을 보낸다. 세션은 `/api/demo/session`에서 발급하는 HttpOnly 쿠키이며 프론트 서버 프록시 또는 동일 출처 호출이 필요하다. CORS는 열지 않았다.

19개 테스트가 통과했다: HTTP 6개, 수명주기 6개, 매칭과 검증 5개, 프로덕션 차단과 프로세스 간 영속성 2개. 개별 묶음에는 여러 HTTP 정상과 예외 및 동시 요청 검증이 포함된다. `pnpm check`와 `pnpm build`도 통과했다. 이는 기획의 인수 조건 19개를 일대일로 자동 검증했다는 뜻은 아니다.

## 오류와 재발 방지

| 증상                                       | 원인                                                         | 해결과 검증                                                                  | 재발 방지 및 한계                                                                    |
| ------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 초기 명세 파일 없음                        | 최초 작업 브랜치가 최신 main 이전                            | fetch 후 전용 브랜치를 67cb963에서 생성                                      | 작업 시작 시 기준 SHA 확인                                                           |
| Node 22와 node_modules 없음                | 기본 셸 런타임과 프로젝트 요구 차이                          | mise의 Node 26으로 install, Prisma generate                                  | 항상 mise exec 사용, 생성 클라이언트는 커밋하지 않음                                 |
| Next 가이드 경로 없음                      | 과거 mdx 디렉터리 가정                                       | 설치본 docs/app/api-reference/file-conventions/route.md 직접 읽음            | 설치 버전 문서 검색 후 읽기                                                          |
| 공개 기획 사이트 조회 실패                 | 웹 도구에서 접근 불가                                        | 로컬 정책 JSON과 사용자 제공 HTML의 SECTIONS 확인                            | 사이트 직접 대조는 미완료, 원문을 레포에 복사하지 않음                               |
| 로컬 Postgres와 Docker 없음                | 환경에 DB 실행 도구 미설치                                   | Homebrew PostgreSQL 17 설치 후 독립 데이터 디렉터리와 loopback 포트 생성     | 운영 URL 사용 없이 로컬 마이그레이션 확인, Homebrew 의존 라이브러리도 설치 및 갱신됨 |
| 기존 문서 포맷 검사 실패                   | 병합된 명세의 Markdown 서식                                  | 문구 변경 없이 Prettier 적용                                                 | 프론트에서 별도 처리하며 중복 커밋 금지                                              |
| Prisma 스키마 Prettier 실행 실패           | Prettier의 prisma 파서 없음                                  | prisma format 사용                                                           | 스키마는 Prisma CLI로 검증                                                           |
| diff가 기존 인덱스와 UUID 기본값 제거 제안 | ORM 모델이 실제 제약을 충분히 표현하지 못함                  | 기존 유니크 매핑과 dbgenerated 기본값을 모델에 추가, 제거 SQL 배제           | 베이스라인과 확장 SQL 검토 필수, 운영 drift 검사는 미실행                            |
| 시드 top-level await 변환 실패             | 패키지가 CJS로 해석됨                                        | async main으로 감싸고 tsx 사용                                               | 반복 실행하는 HTTP 테스트에 시드 호출 포함                                           |
| 시드 중복 제약 위반                        | 한 축제의 세 패키지가 같은 출발시각과 거점을 사용            | 서로 다른 거점과 매 실행 고유 축제 제목                                      | 시드 반복 테스트, 실패 fixture 잔여 데이터는 로컬에만 남음                           |
| 쓰기 HTTP가 모두 403                       | Next가 내부 request.url을 localhost로 재구성해 Origin 불일치 | Host 헤더 기준 동일 출처 검사                                                | CSRF 누락 거부 및 정상 쓰기 회귀 테스트                                              |
| 잘못된 UUID가 500                          | 드라이버 예외 코드가 예상 Prisma 코드와 다름                 | 경로 UUID를 DB 호출 전에 검사해 404                                          | HTTP 잘못된 ID 회귀 테스트                                                           |
| 중복 결제와 인원 초과 위험                 | 동일 요청 및 마지막 자리 경합                                | 패키지 행 잠금, 계정과 패키지 유니크, 동일 트랜잭션 내 결제 상태와 인원 갱신 | 6개 중복 신청, 마지막 자리 동시 요청, 3개 잔금 재시도 검증                           |
| 만료 처리 후 오류 시 취소 롤백 위험        | 상태 변경과 오류가 한 트랜잭션일 경우 롤백                   | 만료 처리와 명령을 별도 트랜잭션으로 분리                                    | 409 이후 balance_expired와 환불 요청 영속성 검증                                     |
| 명세에 왕복, 검색과 환불 검토 표현 부족    | 기존 명세가 편도 시연 응답 중심                              | api-contract-local.md로 추가 계약 기록                                       | 프론트 연동 합의 필요, 원문 명세의 의미 변경 없음                                    |

## 남은 연동과 제약

실제 로그인과 출생연도 검증 공급자는 없다. 운영에서 임의 계정 헤더나 테스트 세션을 발급하는 경로는 열지 않는다. 실제 결제, 결제 알림 서명 검증, 외부 배차 요청, 메시지 발송과 금융 환불을 연결하지 않았다. 로컬 결제는 서버가 성공 여부를 결정하고 실제 금전 이동은 없다. 결제 멱등성은 계정과 여행 및 신청 상태로 보장하며 별도 결제 공급자의 멱등키 원장은 미연동이다.

운영 좌석도와 운영 승인 시스템은 없다. 로컬은 2+2 인접석 시뮬레이터를 사용하며 목표 미달 잔여 짝수 운행을 테스트 승인으로 간주한다. 테스트 환불 completed는 실제 금융 환불 완료가 아니다. 취소 후 재신청은 기존 유니크 신청을 보존하고 ALREADY_APPLIED로 거부한다.

모집 및 잔금 만료는 본인 여행 조회 또는 명령 시 영속 처리한다. 독립적인 주기 작업과 운영 알림 outbox는 미연동이다. 다른 탑승 거점별 확정 시각, 검증된 차량 좌석도, 약관 동의와 변경 승인, 결제 실패 공급자의 상세 사유, 환불 검토 단계 저장과 운영 감사 기록도 운영 연동 전에 보완해야 한다. 인증, 실결제와 배차 미연동 상태이므로 현재 코드는 운영 모집 준비 완료가 아니다.

## 로컬 DB 프로세스 중단 복구 (2026-12-19)

프론트 연동 시 3118 직접 호출과 3108 경유 `/api/festivals`가 500을 반환했다. 확인 당시 55438에는 리스너가 없고 `pg_isready`는 no response였으며 이전 postmaster PID 2857도 존재하지 않았다. 데이터 디렉터리와 기존 시드는 남아 있었다. 이전 DB는 임시 워커의 exec 도구에서 `pg_ctl start`로 띄웠으며 API만 keep-open 터미널로 옮긴 상태였다. 종료 로그 없이 프로세스가 사라졌고 복구 로그가 interrupted 및 not properly shut down을 보고했다. 따라서 워커 종료 시 하위 프로세스 정리가 DB까지 종료한 것으로 추정한다. 실제 종료 신호의 발신자는 로그로 확정할 수 없다.

데이터 디렉터리 `/tmp/noel-api-db/data`를 그대로 열어 PostgreSQL의 WAL 자동 복구를 완료했다. initdb, reset, 시드 추가, 마이그레이션 및 운영 DB 접근은 실행하지 않았다. 복구 후 축제 15개, 여행 패키지 57개, 신청 40개, 세션 27개가 조회되었다. 중단 이전의 정확한 전체 카운트 스냅샷은 없어 완전한 무손실을 단정할 수 없으나 기존 만료 전 세션과 원본 프로필이 두 서버에서 일치하고 여행과 신청이 남아 있음을 확인했다.

DB는 독립 keep-open 터미널 `keep-open 터미널`에서 postgres를 포그라운드로 실행한다. 주소는 127.0.0.1, 포트는 55438로 고정했다. 전역 자동시작 서비스는 등록하지 않았다. 기존 API keep-open 터미널은 `keep-open 터미널`이며 3118과 프론트 3108은 재시작하지 않고 DB 재접속만으로 회복되었다.

### 실행 전후와 워커 종료 후 확인

```sh
/opt/homebrew/opt/postgresql@17/bin/pg_isready -h 127.0.0.1 -p 55438 -d noel_local
# URL은 반드시 기존 로컬 DB로 지정한다. 아래 스크립트는 다른 호스트나 DB를 연결 전에 거부한다.
DATABASE_URL="postgresql://$(whoami)@127.0.0.1:55438/noel_local" mise exec -- pnpm exec tsx scripts/noel-health.ts
DATABASE_URL="postgresql://$(whoami)@127.0.0.1:55438/noel_local" mise exec -- node --test tests/noel-health.test.mjs
```

헬스체크는 초기화나 시드를 수행하지 않고 루프백 DB 바인딩, 기존 여행 수, 3118과 3108의 `/api/festivals` HTTP 200과 JSON, 기존 세션의 `/api/me/profile` HTTP 200 및 프로필 일치를 검증한다. 토큰, 계정 ID 및 원본 프로필은 출력하지 않는다. 읽기 전용 프로필과 목록만 호출하므로 신청 만료 처리도 실행하지 않는다. `/api` 자체는 정의되지 않아 404가 정상이며 헬스체크로 쓰면 안 된다. 기존 세션이 모두 만료되면 연속성 검증은 실패하므로 그때는 새 로컬 세션 발급 후 확인하되 데이터 재시드를 복구 수단으로 사용하지 않는다.

실행 전, DB 또는 API 재기동 후, 워커 종료를 받은 뒤 코디네이터의 독립 터미널에서 같은 명령을 실행한다. 워커가 자신의 종료 이후를 직접 검증할 수는 없으므로 마지막 검사는 코디네이터가 수행해야 한다. 이번 작업에서는 독립 keep-open 터미널의 프로세스와 세션 복구까지 확인했다.

### 재기동 절차

DB가 멈췄을 때 데이터 경로와 로그를 먼저 확인하고 아래 명령으로 독립 터미널을 연다. 이미 55438이 응답하면 스크립트는 두 번째 서버를 시작하지 않는다. PID 파일을 임의로 삭제하거나 reset하지 않는다. 포트 충돌, 실행 중 서버, 데이터 버전 불일치는 중단하고 로그를 확인한다.

```sh
orca terminal create --worktree current --title 'Noel local PostgreSQL 55438' --keep-open --command 'sh scripts/noel-db-start.sh' --json
```

DB가 정상인데 3118만 계속 실패할 때만 해당 API 터미널에서 종료 후 아래 명령으로 다시 실행한다. 3108 프론트는 종료하거나 재시작하지 않는다.

```sh
orca terminal create --worktree current --title 'Noel local API 3118' --keep-open --command 'DATABASE_URL=postgresql://LOCAL_DB_USER@127.0.0.1:55438/noel_local NOEL_LOCAL_DEMO=1 mise exec -- pnpm dev --hostname 127.0.0.1 --port 3118' --json
```

DB 로그는 `/tmp/noel-api-db/server.log`다. 정상 종료가 필요하면 해당 포그라운드 터미널에서 Ctrl+C로 종료하고 로그와 `pg_isready`로 종료를 확인한다. `/tmp`의 데이터는 OS 정리나 재부팅으로 삭제될 가능성이 있으므로 장기 보존 스토리지나 백업을 대신하지 않는다. 이번 복구에서는 원본 경로를 이동하거나 삭제하지 않았다.

추가 헬스체크는 정상 경로 및 비로컬 DB 거부의 회귀 테스트 2개를 통과했다. 최초 검사에서 TypeScript가 fetch 응답 변수 profile의 타입 추론에 TS7022를 보고해 명시적인 Response 타입을 지정했다. 같은 회귀 테스트와 pnpm check를 다시 실행해 확인한다.

## 통합 커밋 준비

사용자 승인으로 백엔드 완료분을 전용 브랜치에 커밋 및 일반 push하는 단계다. 앞선 미커밋 기록은 당시 작업 범위를 뜻한다. 기존 API 명세 서식 변경은 main의 별도 커밋을 사용하고 백엔드 커밋에서 제외한다. 개인 터미널 식별자와 로컬 DB 사용자명은 공유 기록에서 제거했으며 상세 로컬 원본 기록은 레포 밖에 보존한다.

운영 인증 미연동 상태를 명확히 하기 위해 production은 모든 시연 경로를 404, 보호 경로와 신청 쓰기를 401로 차단한다. 로컬 세션으로 운영 인증을 우회할 수 없다. 기존 두 운영 테이블의 명시적 컬럼만으로 공개 읽기를 수행하고 신규 운영 컬럼이나 테이블을 조회하지 않는다. 운영 여행은 unavailable이며 미확인 분류와 연령은 null이다. DB 장애는 오류 원문 없는 503으로 응답한다. 이전의 프로덕션 프로세스 간 로컬 세션 공유 검증은 이 차단 정책으로 대체된다.

새로운 별도 loopback 검증 DB에 기존 베이스라인만 적용해 확장 컬럼과 계정 테이블이 없는 운영 구조를 재현한다. 이 검증은 기존 로컬 DB와 운영 DB를 수정하지 않는다. 실제 배포 단계에는 마이그레이션, 시드 또는 자동 모집 개방을 추가하지 않는다.

통합 검증 중 시드를 추가하는 HTTP 테스트와 헬스체크를 동시에 실행하면 순간적인 전체 여행 수 증가로 정확한 카운트 비교가 실패했다. 조회 시점 사이에 추가된 여행은 허용하되 스냅샷보다 적은 여행은 거부하도록 검사했으며 별도 순차 실행도 통과했다. 최신 main 재적용 시 .env.example의 미리보기 빌드 경로와 로컬 시연 설정이 같은 위치에서 충돌해 양쪽 설정을 모두 보존했다.
