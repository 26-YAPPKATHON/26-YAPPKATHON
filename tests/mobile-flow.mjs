import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
const origin = process.argv[2] ?? "http://localhost:3288";
try {
  for (const width of [390, 360, 430, 1280]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(7000);
    p.on("dialog", (d) => d.accept());
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const button = (name) => p.getByRole("button", { name, exact: true });
    const click = (name) => button(name).click();
    const dialog = p.getByRole("dialog");
    const login = async (age) => {
      await click("여성");
      await p.locator("#guest-age").fill(String(age));
      await dialog.getByRole("button", { name: "비회원 로그인", exact: true }).click();
    };
    try {
      await p.goto(origin);
      await click("Noël, Solo 소개");
      await click("겨울 여행 찾기");
      if (width === 430) {
        await click("비회원 로그인");
        await login(30);
        await dialog.waitFor({ state: "hidden" });
      }
      const search = p.getByRole("searchbox");
      await search.fill("삼거리");
      const card = p.getByRole("heading", { name: "천안세계크리스마스축제", exact: true }).first();
      await card.click();
      await button("참여하기").waitFor();
      await p.goBack();
      await card.waitFor();
      assert.equal(await search.inputValue(), "삼거리");
      await card.click();
      await click("참여하기");
      if (width !== 430) await login(width === 360 ? 19 : 30);
      if (width === 360) {
        await dialog.getByText(/만 20~39세/).waitFor();
        assert.ok(await button("다음").isDisabled());
        await click("다른 여행 보기");
        await card.waitFor();
      } else {
        const pickup = p.locator('input[name="pickup"]').last();
        await pickup.check();
        await click("다음");
        await button("보증금 10,000원 결제 체험").waitFor();
        await p.reload();
        await dialog.getByText("서울역 15번 출구", { exact: false }).first().waitFor();
        await p.goBack();
        await pickup.waitFor();
        assert.ok(await pickup.isChecked());
        await click("다음");
        await click("결제 실패 체험");
        await p.getByText("남 4/5 여 4/5", { exact: true }).first().waitFor();
        await click("보증금 결제 다시 시도");
        await p.getByText("남 4/5 여 마감", { exact: true }).waitFor();
        await p.getByRole("link", { name: "내 썰매 꾸미기" }).waitFor();
        await click("탑승권");
        await click("내 여정에서 신청 상태 확인");
        await click("신청 취소");
        await p.getByText("개인 신청 취소", { exact: true }).waitFor();
        await p.reload();
        await p.getByText("개인 신청 취소", { exact: true }).waitFor();
        await p.getByText("남 4/5 여 4/5", { exact: true }).waitFor();
        assert.equal(await p.getByRole("link", { name: "내 썰매 꾸미기" }).count(), 0);
      }
      assert.deepEqual(errors, []);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      console.log(width, "PASS");
    } catch (e) {
      console.log(
        errors,
        await p.evaluate(() => history.state?.noel),
        (await p.innerText("body")).slice(-450),
      );
      throw e;
    } finally {
      await p.close();
    }
  }
} finally {
  await browser.close();
}
