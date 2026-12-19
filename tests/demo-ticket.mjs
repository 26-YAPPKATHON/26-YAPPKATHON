import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const origin = process.argv[2] || "http://localhost:3189";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [gender, seat] of [
    ["남성", "01B"],
    ["여성", "03A"],
  ]) {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(8000);
    const button = (name) => p.getByRole("button", { name, exact: true });
    const click = (name) => button(name).click();
    const link = (name) => p.getByRole("link", { name, exact: true }).click();
    p.on("dialog", (d) => d.accept());
    p.on("pageerror", (e) => console.log(e.message));
    try {
      await p.goto(origin + "/prototype");
      const initial = p.getByText("남 4/5 여 4/5", { exact: true }).first();
      await initial.waitFor();
      await p
        .getByText(/가상 참가자/)
        .first()
        .waitFor();
      await p.getByRole("heading", { name: "천안세계크리스마스축제", exact: true }).first().click();
      await initial.waitFor();
      await click("참여하기");
      await click("건너뛰기");
      await click(gender);
      await p.locator("#guest-age").fill("30");
      await p
        .getByRole("dialog")
        .getByRole("button", { name: "비회원 로그인", exact: true })
        .click();
      await p.locator('input[name="pickup"]').first().check();
      await p.getByRole("checkbox", { name: "위 내용을 확인했어요" }).check();
      await click("보증금 결제하기");
      await click("보증금 10,000원 결제 체험");
      const joined = p.getByText(gender === "남성" ? "남 마감 여 4/5" : "남 4/5 여 마감", {
        exact: true,
      });
      await joined.waitFor();
      await p.reload();
      await joined.waitFor();
      await click("모집 완료 체험");
      await p.getByText("남 마감 여 마감", { exact: true }).waitFor();
      await click("배차 체험");
      const pay = p.getByRole("button", { name: /잔금 .*결제 체험/ });
      await p.getByText(/내 썰매를 꾸미고 제출하면/).waitFor();
      assert.equal(await pay.count(), 0);
      await p.reload();
      await p.getByText(/내 썰매를 꾸미고 제출하면/).waitFor();
      assert.equal(await pay.count(), 0);
      await link("내 썰매 꾸미기");
      await click("은색 공");
      await click("썰매 제출하기");
      const saved = p.getByRole("heading", { name: "내 썰매를 제출했어요" });
      await saved.waitFor();
      await p.reload();
      await saved.waitFor();
      assert.equal(await button("썰매 제출하기").count(), 0);
      await link("← 내 여정");
      await p.getByRole("link", { name: "내 썰매 보기" }).waitFor();
      const response = p.waitForResponse(
        (r) => r.request().method() === "POST" && !!r.request().headers()["next-action"],
      );
      await pay.click();
      const reply = await response;
      const body = await reply.text();
      assert.ok(body.includes(seat));
      assert.doesNotMatch(
        body,
        /score|partner|womanId|manId|commonOrnaments|silver-ball|pinecone|gingerbread/,
      );
      await click("내 탑승권 보기");
      await p.getByText(seat, { exact: true }).waitFor();
      await p.reload();
      await p.getByText(seat, { exact: true }).waitFor();
      assert.doesNotMatch(
        await p.locator("body").innerText(),
        /테스트 참조값|로컬 테스트 운행 담당/,
      );
      await click("내 좌석 보기");
      await p
        .locator('[data-seat="' + seat + '"]')
        .getByText("내 자리")
        .waitFor();
      assert.equal(await p.locator("[data-seat].bg-muted").count(), 9);
      await p.reload();
      await p
        .locator('[data-seat="' + seat + '"]')
        .getByText("내 자리")
        .waitFor();
      await p.goBack();
      await p.getByRole("dialog").waitFor({ state: "hidden" });
      await p.getByText(seat, { exact: true }).waitFor();
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      console.log(origin, gender, seat, "PASS");
    } catch (e) {
      console.log((await p.locator("body").innerText()).slice(-600));
      throw e;
    }
    await p.close();
  }
} finally {
  await browser.close();
}
