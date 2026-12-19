import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { chromium } from "@playwright/test";
import { submittedPairs } from "../src/domains/travel/sleigh";
import { similarity } from "../src/domains/sleigh/matching";

const base = "http://127.0.0.1:3186";
const layout = (...ids: string[]) => ids.map((id, i) => ({ id, x: 130 + i * 70, y: 151 }));
const a = layout("gold-ball", "pinecone"),
  b = layout("green-bow", "gingerbread");
test("장식 유사도와 팀 매칭 점수를 구분한다", () => {
  for (const [other, jaccard, score] of [
    [a, 1, 8],
    [layout("gold-ball", "pinecone", "blue-present"), 2 / 3, 8],
    [layout("gold-ball", "silver-ball"), 1 / 3, 5],
    [b, 0, 2],
  ] as const) {
    const rows = [a, other].map((decorations, i) => ({
      id: String(i),
      account: { birthYear: 1998, profile: { gender: i ? "male" : "female" } },
      sleigh: { decorations },
    }));
    assert.equal(similarity(a, other), jaccard);
    assert.equal(submittedPairs(rows)?.[0].score, score);
  }
});
async function call(path: string, cookie = "", method = "GET", body?: unknown) {
  const res = await fetch(base + "/api/" + path, {
    method,
    headers: { Origin: base, Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return {
    status: res.status,
    data: await res.json(),
    cookie: res.headers.get("set-cookie")?.split(";")[0] ?? "",
  };
}
test(
  "신청별 최초 저장, 접근 제한과 서버 발권",
  { skip: process.env.NOEL_LOCAL_DEMO !== "1" },
  async () => {
    const {
      packages: [small, medium, large],
    } = JSON.parse(
      execFileSync("pnpm", ["exec", "tsx", "scripts/noel-seed.ts"], { encoding: "utf8" }),
    );
    const people = [];
    for (const gender of ["female", "female", "male", "male"])
      people.push(await participant(gender, medium));
    const [me, other] = people;
    assert.equal((await call(me.url)).status, 401);
    for (const method of ["GET", "POST"])
      assert.equal(
        (await call(me.url, other.cookie, method, method === "POST" ? a : undefined)).status,
        403,
      );
    for (const invalid of [
      [],
      [a[0], a[0]],
      layout("star"),
      [{ ...a[0], score: 10 }],
      [{ ...a[0], src: "/bad" }],
    ])
      assert.equal((await call(me.url, me.cookie, "POST", invalid)).status, 400);
    const results = await Promise.all([a, a, b].map((x) => call(me.url, me.cookie, "POST", x)));
    const stored = (await call(me.url, me.cookie)).data.decorations;
    for (const [i, r] of results.entries()) {
      const same = stored[0].id === (i === 2 ? b : a)[0].id;
      assert.equal(r.status, same ? 200 : 409);
      if (same) assert.deepEqual(r.data, { ok: true });
    }
    const otherTrip = await apply(me.cookie, small, "female");
    assert.deepEqual((await call(otherTrip + "/sleigh", me.cookie)).data, { decorations: null });
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      await page
        .context()
        .addCookies([{ name: "noel_session", value: me.cookie.split("=")[1], url: base }]);
      await page.addInitScript(() => sessionStorage.setItem("noel-transport", "api"));
      await page.goto(base + "/sleigh?trip=" + small);
      await page.getByRole("button", { name: "금색 공", exact: true }).click();
      page.on("dialog", (d) => d.accept());
      await page.getByRole("button", { name: "썰매 제출하기" }).click();
      await page.getByText("내 썰매를 저장했어요").waitFor();
      await page.reload();
      await page.getByText("내 썰매를 저장했어요").waitFor();
      assert.equal(await page.getByRole("img", { name: "금색 공 장식 썰매" }).count(), 1);
      assert.deepEqual((await call(otherTrip + "/sleigh", me.cookie)).data, {
        decorations: [{ id: "gold-ball", x: 200, y: 151 }],
      });
    } finally {
      await browser.close();
    }
    assert.equal((await call(otherTrip, me.cookie, "DELETE")).status, 200);
    assert.equal((await call(otherTrip + "/sleigh", me.cookie)).status, 409);
    const different = stored[0].id === a[0].id ? b : a;
    for (const [i, p] of people.entries()) {
      const config = i === 0 || i === 3 ? stored : different;
      assert.deepEqual((await call(p.url, p.cookie, "POST", config)).data, { ok: true });
      assert.deepEqual((await call(p.url, p.cookie)).data, { decorations: config });
    }
    assert.equal(
      (await call("demo/festivals/" + medium + "/dispatch", me.cookie, "POST")).status,
      200,
    );
    for (const person of people)
      assert.equal((await call(person.path + "/balance", person.cookie, "POST")).status, 200);
    const tickets = await Promise.all(people.map((p) => call(p.path + "/ticket", p.cookie)));
    assert.deepEqual(
      tickets.map((t) => t.data.seat.number),
      ["1A", "1D", "1C", "1B"],
    );
    assert.deepEqual(
      tickets.map((t) => t.data.mateSeat),
      ["1B", "1C", "1D", "1A"],
    );
    const layouts = [
      a,
      layout("green-bow", "blue-present"),
      layout("gingerbread"),
      a,
      layout("green-bow", "silver-ball"),
      layout("silver-ball"),
    ];
    const rows: {
      id: string;
      account: { birthYear: number; profile: { gender: string } };
      sleigh: { decorations: ReturnType<typeof layout> };
    }[] = [];
    for (const [i, config] of layouts.entries()) {
      const gender = i < 3 ? "female" : "male";
      const rider = await participant(gender, large);
      assert.deepEqual((await call(rider.url, rider.cookie, "POST", config)).data, { ok: true });
      const { decorations } = (await call(rider.url, rider.cookie)).data;
      rows.push({
        id: String(i),
        account: { birthYear: 1998, profile: { gender } },
        sleigh: { decorations },
      });
    }
    const pairs = submittedPairs(rows);
    assert.deepEqual(
      pairs?.map((pair) => [pair.womanId, pair.manId, pair.score]),
      [
        ["0", "3", 8],
        ["1", "4", 5],
        ["2", "5", 2],
      ],
    );
    assert.deepEqual(
      rows
        .slice(0, 3)
        .map((r, i) => similarity(r.sleigh.decorations, rows[i + 3].sleigh.decorations)),
      [1, 1 / 3, 0],
    );
  },
);

async function apply(cookie: string, trip: string, gender: string) {
  const res = await call("festivals/" + trip + "/applications", cookie, "POST", {
    stopId: "stop-seoul",
    gender,
  });
  assert.equal(res.status, 201);
  return "me/applications/" + res.data.applicationId;
}
async function participant(gender: string, trip: string) {
  const { cookie } = await call("demo/session", "", "POST", { birthYear: 1998 });
  assert.ok(cookie);
  assert.equal(
    (
      await call("me/profile", cookie, "PUT", {
        gender,
        mbti: "E",
        interests: ["사진"],
        avoid: ["any"],
        intro: "축제를 함께 즐겨요",
      })
    ).status,
    200,
  );
  const path = await apply(cookie, trip, gender);
  return { cookie, path, url: path + "/sleigh" };
}
for (const late of [true, false])
  test(
    late
      ? "10명 중 한 명이 늦게 제출해도 기존 네 쌍은 유지하고 마지막 한 쌍만 추가한다"
      : "10명 전원 제출 시 다섯 쌍을 발권하고 점수는 공개하지 않는다",
    { skip: process.env.NOEL_LOCAL_DEMO !== "1" },
    async () => {
      const {
        packages: [trip],
      } = JSON.parse(
        execFileSync("pnpm", ["exec", "tsx", "scripts/noel-seed.ts", "--ten"], {
          encoding: "utf8",
        }),
      );
      const people: Awaited<ReturnType<typeof participant>>[] = [];
      for (let i = 0; i < 10; i++) {
        const person = await participant(i < 5 ? "female" : "male", trip);
        people.push(person);
        if (!late || i < 9)
          assert.equal((await call(person.url, person.cookie, "POST", i % 2 ? a : b)).status, 200);
      }
      assert.equal(
        (await call("demo/festivals/" + trip + "/dispatch", people[0].cookie, "POST")).status,
        200,
      );
      const pay = (i: number) => call(people[i].path + "/balance", people[i].cookie, "POST");
      const tickets = () => Promise.all(people.map((p) => call(p.path + "/ticket", p.cookie)));
      const first = await pay(0);
      assert.equal(first.data.hasTicket, false);
      if (late) assert.equal((await pay(9)).status, 409);
      for (let i = 1; i < 9; i++) assert.equal((await pay(i)).status, 200);
      const before = await tickets();
      if (late) {
        assert.deepEqual(
          before.map((t) => t.status),
          [200, 200, 200, 200, 409, 200, 200, 200, 200, 409],
        );
        assert.equal((await call(people[9].url, people[9].cookie, "POST", b)).status, 200);
      }
      await Promise.all([pay(9), pay(9)]);
      const after = await tickets();
      assert.equal(new Set(after.map((t) => t.data.seat.number)).size, 10);
      for (const [i, t] of after.entries()) {
        assert.equal(t.status, 200);
        if (before[i].status === 200) assert.deepEqual(t.data, before[i].data);
        assert.doesNotMatch(
          JSON.stringify(t.data),
          /score|commonOrnaments|womanId|manId|decorations/,
        );
        assert.equal(
          after.find((other) => other.data.seat.number === t.data.mateSeat)?.data.mateSeat,
          t.data.seat.number,
        );
      }
    },
  );
