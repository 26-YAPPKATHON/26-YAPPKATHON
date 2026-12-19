# Vercel 운영 배포

[기존 프로젝트](https://vercel.com/iftype-trial/26-yappkathon)의 운영 주소는 https://noel-solo.vercel.app 이다.
Git 연동은 끈 상태로 유지한다. [외부 CI](https://vercel.com/docs/git/external-pipelines)에서 원격 빌드를 요청하므로 DB 인증 정보를 Actions로 내려받지 않는다.

## 최초 설정과 교체

1. [Vercel Account Tokens](https://vercel.com/account/tokens)에서 팀 iftype-trial 아래 **26-yappkathon 하나만** 선택해 만료일이 있는 [전용 토큰](https://vercel.com/docs/accounts/access-tokens)을 만든다. 프로젝트 선택이 불가능하면 중단한다.
2. [GitHub Environments](https://github.com/26-YAPPKATHON/26-YAPPKATHON/settings/environments)의 production에 branch main만 허용하고 환경 secret `VERCEL_TOKEN`을 등록한다. 개인 로그인 자격을 복사하지 않는다. 만료 전 같은 방식으로 교체하고 검증 후 이전 토큰을 폐기한다.
3. 기존 저장소 secret `NEXT_PUBLIC_NAVER_MAP_KEY_ID`는 공개 지도 ID다. production 빌드에만 전달하며 변경 시 새 빌드가 필요하다. 기존 Vercel 환경변수와 보호 설정은 그대로 둔다. 환경 secret 등록 전 병합하지 않는다.

## 실행과 검증

- PR과 포크는 검사만 한다. 원본 저장소 main push에서 check가 통과하면 production이 실행된다. main 실행은 직렬화하며 진행 중인 승격을 취소하지 않는다. 대기 중인 중간 커밋은 건너뛸 수 있다.
- 저장소 HEAD와 프로젝트 설정을 확인한다. 같은 SHA가 이미 서비스 중이면 재배포 없이 검증한다. [deploy --prod --skip-domain](https://vercel.com/docs/cli/deploy)으로 기존 Node 26 프로젝트에서 `pnpm exec prisma generate && pnpm run build`를 실행한다. DB 마이그레이션은 실행하지 않는다.
- READY, 프로젝트, SHA, 빌드 명령, 기존 도메인 대상과 main HEAD를 재확인한 후 [promote](https://vercel.com/docs/cli/promote)한다. GitHub와 Vercel 사이에 원자적 조건부 승격은 없다. 마지막 확인 직후 새 push가 오면 다음 검사 통과분이 이어서 배포된다. 별도 수동 배포나 Git 자동 배포를 병행하지 않는다.
- Actions 로그의 이전 ID와 최종 ID를 확인한다. 운영 alias의 배포 ID와 READY, SHA가 일치하고 /landing이 HTTP 200이어야 한다. 최초 배포 후 브라우저에서 / 진입, /landing 이동, ‘설레는 여행 찾기’로 /trips 이동까지 확인한다. HTTP 검사만으로 클라이언트 동작이나 지도 인증을 보장할 수 없다.

## 장애와 복구

- 인증 누락, 권한 거부, 설정 불일치, 빌드 실패는 승격 전에 실패한다. 로그에서 실패 지점을 확인하고 자격이나 설정을 복구한 뒤 최신 main의 실패한 작업만 재실행한다. 코드 오류는 수정 PR을 병합한다. 이전 SHA 재실행은 승격을 생략한다.
- 승격 도중 타임아웃이나 사후 검사 실패 시 실제 운영 대상이 바뀌었을 수 있다. 프로젝트 Deployments와 alias를 대조하고 장애가 있으면 로그에 기록된 직전 정상 배포로 [Instant Rollback](https://vercel.com/docs/instant-rollback)한다. 원인을 수정해 새 main으로 복구하고 도메인과 SHA를 재검증한다.
- main 쓰기 권한자는 배포 코드를 변경할 수 있다. 워크플로 변경을 검토하고 토큰 노출 의심 시 즉시 폐기한다.

## 변경 이력

2026-12-19 기존 문서는 비공개 저장소 연결 실패 당시의 준비 절차였다. 공개 전환 후에도 Git 연결과 배포 자격이 없어 main 1194e68과 운영 7ea32c1이 달랐다.
운영 alias는 READY인 dpl_8b237RdD4jU8dTMuSQn1HXZcVsVR을 가리켰다. main 전용 환경을 만들고 CI 후속 작업과 모의 회귀 검사(`bash tests/vercel-production.sh`)를 추가했다. 최초 실제 승격 결과는 Actions와 GitHub production 배포 이력에서 확인한다.
