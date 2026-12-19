#!/usr/bin/env bash
set -euo pipefail

: "${VERCEL_TOKEN:?Missing production VERCEL_TOKEN}"
: "${NEXT_PUBLIC_NAVER_MAP_KEY_ID:?Missing map key}"
: "${GITHUB_SHA:?Missing commit}"
export VERCEL_ORG_ID=team_YEHLoXhiV2Ibo1V4uCBap3xZ
export VERCEL_PROJECT_ID=prj_OSVWFTPxtzK1sxaUe9cfAP4EwZEV
domain=noel-solo.vercel.app
build='pnpm exec prisma generate && pnpm run build'

require_latest() {
  local head
  head=$(git ls-remote --exit-code https://github.com/26-YAPPKATHON/26-YAPPKATHON.git refs/heads/main | cut -f1)
  [[ "$head" =~ ^[0-9a-f]{40}$ ]] || exit 1
  if [[ "$head" != "$GITHUB_SHA" ]]; then
    echo "Superseded by $head. Skipping promotion."
    exit 0
  fi
}

api() {
  curl -fsS --max-time 30 -H "Authorization: Bearer $VERCEL_TOKEN" \
    "https://api.vercel.com/$1?teamId=$VERCEL_ORG_ID"
}

live_id() {
  api "v4/aliases/$domain" | jq -er --arg project "$VERCEL_PROJECT_ID" \
    'select(.projectId == $project) | .deploymentId'
}

ready_id() {
  jq -er --arg project "$VERCEL_PROJECT_ID" --arg sha "$GITHUB_SHA" --arg build "$build" '
    select(.projectId == $project and .readyState == "READY" and .target == "production"
      and .meta.githubCommitSha == $sha and .projectSettings.buildCommand == $build) | .id'
}

require_latest
api "v9/projects/$VERCEL_PROJECT_ID" | jq -e --arg build "$build" --arg team "$VERCEL_ORG_ID" '
  .accountId == $team and .name == "26-yappkathon" and .link == null and
  .buildCommand == $build and .ssoProtection.deploymentType == "all_except_custom_domains"' >/dev/null

previous=$(live_id)
current=$(api "v13/deployments/$previous" | jq -er '.meta.githubCommitSha // "unknown"')
echo "Current $domain deployment $previous ($current), requested $GITHUB_SHA"
if [[ "$current" != "$GITHUB_SHA" ]]; then
  url=$(vercel deploy --yes --prod --skip-domain --token "$VERCEL_TOKEN" \
    --project "$VERCEL_PROJECT_ID" --meta "githubCommitSha=$GITHUB_SHA" --meta githubCommitRef=main \
    --build-env "NEXT_PUBLIC_NAVER_MAP_KEY_ID=$NEXT_PUBLIC_NAVER_MAP_KEY_ID")
  [[ "$url" =~ ^https://[a-z0-9-]+\.vercel\.app$ ]]
  expected=$(api "v13/deployments/${url#https://}" | ready_id)
  [[ "$(live_id)" == "$previous" ]]
  require_latest
  vercel promote "$url" --yes --token "$VERCEL_TOKEN"
else
  expected=$previous
fi

actual=$(live_id)
[[ "$actual" == "$expected" ]]
verified=$(api "v13/deployments/$actual" | ready_id)
[[ "$verified" == "$expected" ]]
[[ "$(curl -fsS --max-time 30 -o /dev/null -w '%{http_code}' "https://$domain/landing")" == 200 ]]
echo "$domain $verified READY $GITHUB_SHA /landing 200"
