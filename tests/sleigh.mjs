import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const origin = process.argv[2] || "http://localhost:3128";
const local = origin === "http://localhost:3128";
const room = crypto.randomUUID();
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
  if (local) await p.context().addCookies([{ name: "sleigh-room", value: room, url: origin }]);
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
}
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
async function blocked(p, trip = "lights") {
  await p.goto(origin + "/sleigh?trip=" + trip);
  await p.getByText("여행 둘러보기", { exact: true }).waitFor();
  assert.equal(await button(p, "썰매 저장하기").count(), 0);
}
async function apply(p, title = "담양 산타축제") {
  await p.goto(origin);
  await p.getByRole("heading", { name: title, exact: true }).first().click();
  await click(p, "참여하기");
  const probe =
    title === "담양 산타축제" && p.viewportSize().width === 390
      ? await p.context().newPage()
      : null;
  if (probe) await blocked(probe);
  await click(p, "사진");
  await click(p, "다음");
  await click(p, "E");
  await p.getByLabel(/짧은 소개/).fill("겨울 풍경을 좋아해요");
  await p.getByRole("combobox").selectOption("male");
  await click(p, "다음");
  await click(p, "탑승지 선택하기");
  await p.locator('input[name="pickup"]').first().check();
  await click(p, "다음");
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
  await click(p, "보증금 10,000원 결제 체험");
  await p.getByRole("link", { name: "내 썰매 꾸미기" }).click();
  await button(p, "금색 공").waitFor();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
}
const save = (p) => click(p, "썰매 저장하기");
const waiting = (p) => p.getByRole("heading", { name: "같은 일정의 썰매를 기다려요." }).waitFor();
const matched = (p) => p.getByRole("heading", { name: "두 썰매를 비교했어요" }).waitFor();
try {
  const a = await open();
  await a.goto(origin);
  await click(a, "탑승권");
  await click(a, "확정 후");
  await a.getByText(/화면 미리보기/).waitFor();
  assert.equal(await a.getByText("내 썰매 꾸미기").count(), 0);
  await blocked(a);
  await a.screenshot({ path: "/tmp/noel-solo-artifacts/2d-before-390.png" });
  await a.getByText("여행 둘러보기").click();
  await apply(a);
  assert.ok(await button(a, "썰매 저장하기").isDisabled());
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
    const b = await button(a, "썰매 저장하기").boundingBox();
    assert.ok(b.y + b.height <= 844 && b.height >= 48);
    assert.ok(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await a.screenshot({ path: `/tmp/noel-solo-artifacts/2d-editor-${width}.png`, fullPage: true });
  }
  await a.setViewportSize({ width: 390, height: 844 });
  if (!local) {
    await click(a, "파란 선물");
    await a.route(
      "**/sleigh?*",
      (route) =>
        route.request().method() === "POST"
          ? route.fulfill({ status: 503, body: "Unavailable" })
          : route.continue(),
      { times: 1 },
    );
    await save(a);
    await a.getByText(/저장하지 못했어요/).waitFor();
    assert.equal(await star.getAttribute("transform"), pos);
    const response = a.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().includes("/sleigh?"),
    );
    await save(a);
    const r = await response;
    assert.deepEqual(r.request().postDataJSON(), [["gold-ball", "pinecone", "blue-present"]]);
    assert.ok((await r.text()).includes('"score":0.6666666666666666'));
    console.log("POST", new URL(r.url()).pathname, r.request().postData(), r.status(), 2 / 3);
    await a.getByText(/장식 유사도 67%/).waitFor();
    assert.equal(await a.getByRole("img", { name: /장식 썰매/ }).count(), 2);
    await a.screenshot({ path: "/tmp/noel-solo-artifacts/png-67-390.png", fullPage: true });
    await click(a, "내 썰매 다시 꾸미기");
    await click(a, "파란 선물");
    await click(a, "파란 선물 삭제");
  }
  await save(a);
  if (!local) {
    await matched(a);
    await a.getByText(/장식 유사도 100%/).waitFor();
    await a.screenshot({ path: "/tmp/noel-solo-artifacts/png-result-390.png", fullPage: true });
    await a.getByText("가상 상대의 썰매").waitFor();
    await a.getByRole("img", { name: "금색 공, 솔방울 장식 썰매" }).first().waitFor();
    await click(a, "내 썰매 다시 꾸미기");
    assert.equal(await star.getAttribute("transform"), pos);
    await star.click();
    await click(a, "금색 공 삭제");
    await click(a, "솔방울 위치 조정");
    await click(a, "솔방울 삭제");
    await click(a, "파란 선물");
    await save(a);
    await a.getByRole("img", { name: "파란 선물, 초록 리본 장식 썰매" }).first().waitFor();
    await a.reload();
    await matched(a);
    await a.getByText(/장식 유사도 50%/).waitFor();
    await a.getByText(/공통 장식은 ‘파란 선물’/).waitFor();
    await blocked(await open());
  } else {
    await waiting(a);
    const d = await open(360);
    await apply(d);
    await click(d, "금색 공");
    await save(d);
    await matched(a);
    await matched(d);
    await a.getByRole("img", { name: "금색 공, 솔방울 장식 썰매" }).first().waitFor();
    await a.screenshot({ path: "/tmp/noel-solo-artifacts/2d-result-390.png", fullPage: true });
    await d.getByRole("img", { name: "금색 공, 솔방울 장식 썰매" }).first().waitFor();
    const other = await open(430);
    await apply(other, "대관령눈꽃축제");
    await click(other, "은색 공");
    await save(other);
    await waiting(other);
    const odd = await open(1280);
    await apply(odd);
    await click(odd, "초록 리본");
    await save(odd);
    await waiting(odd);
    await a.reload();
    await matched(a);
    await click(odd, "내 썰매 다시 꾸미기");
    await button(odd, "초록 리본 위치 조정").waitFor();
  }
  await blocked(a, "snow");
  const cancel = await a.context().newPage();
  await cancel.goto(origin);
  await click(cancel, "내 여정");
  await a.goto(origin + "/sleigh?trip=lights");
  await matched(a);
  if (!local) await click(a, "내 썰매 다시 꾸미기");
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
