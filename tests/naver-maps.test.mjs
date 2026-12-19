import { test } from "node:test";
import assert from "node:assert/strict";

let sequence = 0;
async function fixture(t, key = "test-key") {
  const originalKey = process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID;
  process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID = key;
  const scripts = [];
  let timeout;
  const events = [];
  globalThis.window = {
    setTimeout(callback) {
      timeout = callback;
      return 1;
    },
    clearTimeout() {},
    dispatchEvent(event) {
      events.push(event.type);
    },
  };
  globalThis.document = {
    createElement() {
      return {
        remove() {
          this.removed = true;
        },
      };
    },
    head: {
      append(script) {
        scripts.push(script);
      },
    },
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    if (originalKey === undefined) delete process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID;
    else process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID = originalKey;
  });
  const sdk = await import(`../src/domains/maps/sdk.ts?test=${sequence++}`);
  return { ...sdk, scripts, events, timeout: () => timeout() };
}

test("키 누락 시 SDK 요청을 보내지 않는다", async (t) => {
  const sdk = await fixture(t, " ");
  await assert.rejects(sdk.loadNaverMaps(), /NEXT_PUBLIC/);
  assert.equal(sdk.scripts.length, 0);
});

test("동시 호출은 하나의 스크립트와 완료 콜백을 공유한다", async (t) => {
  const sdk = await fixture(t, "key with &");
  const first = sdk.loadNaverMaps();
  assert.equal(sdk.loadNaverMaps(), first);
  assert.equal(sdk.scripts.length, 1);
  const url = new URL(sdk.scripts[0].src);
  assert.equal(url.searchParams.get("ncpKeyId"), "key with &");
  assert.equal(url.searchParams.get("callback"), "logperchNaverMapsReady");
  window.naver = { maps: {} };
  window.logperchNaverMapsReady();
  assert.equal(await first, window.naver.maps);
  assert.equal(await sdk.loadNaverMaps(), window.naver.maps);
});

test("다운로드 오류 후 재시도하고 시간 초과도 실패로 처리한다", async (t) => {
  const sdk = await fixture(t);
  const first = sdk.loadNaverMaps();
  sdk.scripts[0].onerror();
  await assert.rejects(first, /다운로드/);
  assert.equal(sdk.scripts[0].removed, true);
  const retry = sdk.loadNaverMaps();
  assert.equal(sdk.scripts.length, 2);
  sdk.timeout();
  await assert.rejects(retry, /시간이 초과/);
});

test("SDK 초기화 실패를 전달한다", async (t) => {
  const sdk = await fixture(t);
  const loading = sdk.loadNaverMaps();
  window.logperchNaverMapsReady();
  await assert.rejects(loading, /초기화/);
});

test("로딩 중 인증 실패와 완료 후 인증 실패를 모두 전달한다", async (t) => {
  const sdk = await fixture(t);
  const loading = sdk.loadNaverMaps();
  window.navermap_authFailure();
  await assert.rejects(loading, /인증/);
  assert.deepEqual(sdk.events, [sdk.NAVER_MAPS_AUTH_FAILURE_EVENT]);
  await assert.rejects(sdk.loadNaverMaps(), /인증/);
});

test("완료 후 인증 실패도 이벤트로 전달한다", async (t) => {
  const sdk = await fixture(t);
  const loading = sdk.loadNaverMaps();
  window.naver = { maps: {} };
  window.logperchNaverMapsReady();
  await loading;
  window.navermap_authFailure();
  assert.deepEqual(sdk.events, [sdk.NAVER_MAPS_AUTH_FAILURE_EVENT]);
  await assert.rejects(sdk.loadNaverMaps(), /인증/);
});

test("서버에서 호출하면 명시적인 오류를 반환한다", async () => {
  const sdk = await import(`../src/domains/maps/sdk.ts?test=${sequence++}`);
  await assert.rejects(sdk.loadNaverMaps(), /브라우저/);
});
