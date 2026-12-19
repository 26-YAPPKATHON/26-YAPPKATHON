import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const url = process.argv[2] || "http://localhost:3325";
  const p = await browser.newPage({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(10000);
  const button = (name) => p.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  assert.equal((await p.goto(url + "/prototype?decorate=market")).status(), 200);
  await button("완성하고 신청하기").waitFor();
  assert.ok(await button("완성하고 신청하기").isDisabled());
  await p.waitForLoadState("networkidle");
  if (process.env.CAPTURE_DIR)
    await p.screenshot({ path: process.env.CAPTURE_DIR + "/required-360.png" });
  await p.evaluate(() => {
    sessionStorage.setItem("noel:draft:market", JSON.stringify({ config: [], complete: true }));
    history.replaceState({ noel: { ...history.state.noel, stage: "payment" } }, "");
  });
  await p.reload();
  await button("완성하고 신청하기").waitFor();
  assert.equal(await p.getByRole("dialog").count(), 0);
  await click("금색 공");
  await click("완성하고 신청하기");
  await click("여성");
  await p.locator("#guest-age").fill("30");
  await p.getByRole("dialog").getByRole("button", { name: "비회원 로그인", exact: true }).click();
  await p.getByRole("checkbox", { name: "위 내용을 확인했어요" }).check();
  await click("보증금 결제하기");
  await button("보증금 10,000원 결제 체험").waitFor();
  await p.evaluate(() => {
    for (const k of Object.keys(sessionStorage)) {
      if (!k.includes("noel:draft:v2")) continue;
      const v = JSON.parse(sessionStorage.getItem(k));
      v.owner = "another";
      sessionStorage.setItem(k, JSON.stringify(v));
    }
  });
  await click("보증금 10,000원 결제 체험");
  await button("완성하고 신청하기").waitFor();
  assert.ok(await button("완성하고 신청하기").isDisabled());
  assert.equal(
    await p.evaluate(
      () =>
        JSON.parse(localStorage.getItem("snowbound-policy-fixture-v3")).state.entries.filter(
          (e) =>
            e.user === JSON.parse(localStorage.getItem("snowbound-policy-fixture-v3")).session.user,
        ).length,
    ),
    0,
  );
  console.log("fresh, legacy, wrong owner PASS");
} finally {
  await browser.close();
}
