#!/usr/bin/env bash
# Stand-ins run only in this process and its child shell. No credentials or network.
set -euo pipefail
state=$(mktemp -d)
trap 'rm -rf "$state"' EXIT
export state scenario GITHUB_SHA=1111111111111111111111111111111111111111

git() {
  if [[ "$scenario" == stale && -f "$state/deploy" ]]; then
    echo 2222222222222222222222222222222222222222
  else
    echo "$GITHUB_SHA"
  fi
}

vercel() {
  touch "$state/$1"
  if [[ "$1" == deploy ]]; then
    [[ " $* " == *" --prod --skip-domain "* ]] || return 1
    echo https://test.vercel.app
  fi
}

curl() {
  local id=old sha=old status=READY
  case "${!#}" in
    */v9/projects/*)
      [[ "$scenario" != denied ]] || return 22
      jq -n --arg team "$VERCEL_ORG_ID" '{accountId:$team,name:"26-yappkathon",
        buildCommand:"pnpm exec prisma generate && pnpm run build",
        ssoProtection:{deploymentType:"all_except_custom_domains"}}' ;;
    */v4/aliases/*)
      if [[ -f "$state/promote" && "$scenario" != mismatch ]]; then id=new; fi
      jq -n --arg project "$VERCEL_PROJECT_ID" --arg id "$id" '{projectId:$project,deploymentId:$id}' ;;
    */v13/deployments/*)
      if [[ "${!#}" != */old\?* ]]; then id=new; sha=$GITHUB_SHA; fi
      if [[ "$scenario" == duplicate ]]; then sha=$GITHUB_SHA; fi
      if [[ "$scenario" == failed ]]; then status=ERROR; fi
      jq -n --arg project "$VERCEL_PROJECT_ID" --arg id "$id" --arg sha "$sha" --arg status "$status" '
        {projectId:$project,id:$id,meta:{githubCommitSha:$sha},target:"production",readyState:$status,
         projectSettings:{buildCommand:"pnpm exec prisma generate && pnpm run build"}}' ;;
    */landing) echo 200 ;;
    *) return 1 ;;
  esac
}
export -f git vercel curl

for scenario in missing denied failed stale mismatch duplicate success; do
  rm -f "$state/deploy" "$state/promote"
  token=fake
  if [[ "$scenario" == missing ]]; then token=; fi
  result=ok
  VERCEL_TOKEN="$token" NEXT_PUBLIC_NAVER_MAP_KEY_ID=fake bash scripts/vercel-production.sh || result=error
  case "$scenario" in
    missing|denied) [[ "$result" == error && ! -f "$state/deploy" ]] ;;
    failed) [[ "$result" == error && -f "$state/deploy" && ! -f "$state/promote" ]] ;;
    stale) [[ "$result" == ok && -f "$state/deploy" && ! -f "$state/promote" ]] ;;
    mismatch) [[ "$result" == error && -f "$state/promote" ]] ;;
    duplicate) [[ "$result" == ok && ! -f "$state/deploy" ]] ;;
    success) [[ "$result" == ok && -f "$state/promote" ]] ;;
  esac
  echo "PASS $scenario"
done
