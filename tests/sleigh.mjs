import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const origin = process.argv[2] || "http://localhost:3128";
const errors = [];
async function open(width = 390) {
  const context = await browser.newContext({
    viewport: { width, height: 844 },
    isMobile: width < 600,
    hasTouch: width < 600,
    reducedMotion: "reduce",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
}
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
// 새 탭은 소개 화면부터 보여 준다. 여행 목록으로 들어간다.
async function enter(p) {
  await p.goto(origin + "/prototype");
  await p.waitForLoadState("networkidle");
  await click(p, "설레는 여행 찾기");
}
async function blocked(p, trip = "lights") {
  await p.goto(origin + "/sleigh?trip=" + trip);
  await p.getByText("여행 둘러보기", { exact: true }).waitFor();
  assert.equal(await button(p, "썰매 제출하기").count(), 0);
}
async function apply(p, title = "담양 산타축제") {
  await p.goto(origin + "/prototype");
  await p.waitForLoadState("networkidle");
  if (await button(p, "버스 소개팅 시작하기").isVisible()) await click(p, "버스 소개팅 시작하기");
  await p.getByRole("heading", { name: title, exact: true }).first().click();
  await click(p, "참여하기");
  await click(p, "은색 공");
  await click(p, "완성하고 신청하기");
  const probe =
    title === "담양 산타축제" && p.viewportSize().width === 390
      ? await p.context().newPage()
      : null;
  if (probe) await blocked(probe);
  await click(p, "여성");
  await p.locator("#guest-age").fill("30");
  await p.getByRole("dialog").getByRole("button", { name: "비회원 로그인", exact: true }).click();
  await p.locator('input[name="pickup"]').first().check();
  await p.getByRole("checkbox", { name: "위 내용을 확인했어요" }).check();
  await click(p, "보증금 결제하기");
  if (probe) {
    await blocked(probe);
    await click(p, "결제 실패 체험");
    await p
      .getByText(/테스트 결제에 실패/)
      .first()
      .waitFor({ state: "attached" });
    await blocked(probe);
    await probe.close();
  }
  await click(p, probe ? "보증금 결제 다시 시도" : "보증금 10,000원 결제 체험");
  // 브라우저 테스트에서만 기존 미제출 결제 이력을 재현한다.
  await p.getByRole("link", { name: "내 썰매 보기" }).waitFor();
  await p.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase("noel-sleigh");
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
      }),
  );
  await p.reload();
  await p.getByRole("link", { name: "내 썰매 꾸미기" }).click();
  await button(p, "금색 공").waitFor();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
}
const save = (p) => click(p, "썰매 제출하기");
const saved = (p) => p.getByRole("heading", { name: "내 썰매를 제출했어요" }).waitFor();
try {
  const a = await open();
  await a.goto(origin + "/prototype?panel=preview");
  await click(a, "탑승권");
  await click(a, "확정 후");
  await a.getByText(/화면 미리보기/).waitFor();
  assert.equal(await a.getByText("내 썰매 꾸미기").count(), 0);
  await blocked(a);
  await a.screenshot({ path: "/tmp/noel-solo-artifacts/2d-before-390.png" });
  await a.getByText("여행 둘러보기").click();
  await apply(a);
  assert.ok(await button(a, "썰매 제출하기").isDisabled());
  await button(a, "금색 공").tap();
  await click(a, "금색 공");
  await click(a, "솔방울");
  await click(a, "진저브레드 쿠키");
  assert.ok(await button(a, "초록 리본").isDisabled());
  await click(a, "진저브레드 쿠키 삭제");
  const star = button(a, "금색 공 위치 조정");
  const r = await star.boundingBox();
  await a.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await a.mouse.down();
  await a.mouse.move(r.x + 52, r.y - 15, { steps: 6 });
  await a.mouse.up();
  const moved = await star.getAttribute("transform");
  const touch = await a.context().newCDPSession(a);
  const box = await star.boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  for (const [type, points] of [
    ["touchStart", [{ x, y }]],
    ["touchMove", [{ x: x + 24, y: y + 30 }]],
    ["touchEnd", []],
  ]) {
    await touch.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  }
  await touch.detach();
  const pos = await star.getAttribute("transform");
  assert.notEqual(pos, moved);
  assert.notEqual(pos, "translate(200 151)");
  for (const width of [360, 390, 430, 480, 1280]) {
    await a.setViewportSize({ width, height: 844 });
    await a.evaluate(() => window.scrollTo(0, 0));
    assert.equal(await star.getAttribute("transform"), pos);
    const b = await button(a, "썰매 제출하기").boundingBox();
    assert.ok(b.y + b.height <= 844 && b.height >= 48);
    assert.ok(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await a.screenshot({ path: `/tmp/noel-solo-artifacts/2d-editor-${width}.png`, fullPage: true });
  }
  await a.setViewportSize({ width: 390, height: 844 });
  await click(a, "파란 선물");
  await a.route(
    "**/sleigh?*",
    (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 503, body: "Unavailable" })
        : route.continue(),
    { times: 1 },
  );
  a.once("dialog", (d) => d.dismiss());
  await save(a);
  assert.equal(await star.getAttribute("transform"), pos);
  a.on("dialog", (d) => d.accept());
  await save(a);
  await a.getByText(/저장하지 못했어요/).waitFor();
  assert.equal(await star.getAttribute("transform"), pos);
  const other = await a.context().newPage();
  await other.goto(a.url());
  await click(other, "은색 공");
  other.on("dialog", (d) => d.accept());
  const response = a.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().includes("/sleigh?"),
  );
  await Promise.all([save(a), save(other)]);
  const reply = await response;
  assert.deepEqual(reply.request().postDataJSON(), [["gold-ball", "pinecone", "blue-present"]]);
  const body = await reply.text();
  assert.match(body, /"ok":true/);
  assert.doesNotMatch(body, /score|partner|people|pinecone|silver-ball|0\.666666/);
  console.log(
    "POST",
    new URL(reply.url()).pathname,
    reply.request().postData(),
    reply.status(),
    "ok only",
  );
  await saved(a);
  assert.doesNotMatch(
    await a.locator("body").innerText(),
    /유사도|%|상대|공통|비교|순위|매칭|트리/,
  );
  assert.equal(await a.getByRole("img", { name: /장식 썰매/ }).count(), 1);
  await a.screenshot({ path: "/tmp/noel-solo-artifacts/private-390.png", fullPage: true });
  await saved(other);
  const label = async (p) => p.getByRole("img", { name: /장식 썰매/ }).getAttribute("aria-label");
  const original = await label(a);
  assert.equal(await label(other), original);
  await other.close();
  await a.reload();
  await saved(a);
  assert.equal(await label(a), original);
  assert.equal(await button(a, "썰매 제출하기").count(), 0);
  await a.getByText("← 내 여정").click();
  await a.waitForURL(origin + "/prototype");
  await a.goBack();
  await saved(a);
  assert.equal(await label(a), original);
  await blocked(await open());
  await blocked(a, "snow");
  const cancel = await a.context().newPage();
  await enter(cancel);
  await click(cancel, "내 여정");
  await a.goto(origin + "/sleigh?trip=lights");
  await saved(a);

  cancel.on("dialog", (d) => d.accept());
  await click(cancel, "신청 취소");
  await a.getByText("여행 둘러보기").waitFor();
  await blocked(a);
  assert.deepEqual(errors, []);
  console.log("PASS");
} catch (e) {
  for (const p of browser.contexts().flatMap((c) => c.pages()))
    console.log((await p.locator("body").innerText()).slice(-450));
  throw e;
} finally {
  await browser.close();
}
