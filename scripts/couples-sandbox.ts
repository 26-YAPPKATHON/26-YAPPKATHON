// Supabase의 matching_test 스키마(시험용, Prisma 마이그레이션과 무관)에 가짜 참가자를 넣고 커플 매칭을 돌린다.
// 실행: pnpm exec tsx --env-file=.env scripts/couples-sandbox.ts [--reseed]
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  DEMO_SEED_ORNAMENTS,
  ORNAMENTS,
  pickCouples,
  type Gender,
  type Rider,
} from "../src/lib/couples";

type SampleRider = { name: string; gender: Gender; age: number; ornaments: string[] };

const SAMPLE_SLEIGHS: Record<string, SampleRider[]> = {
  "A-시연시드": [
    { name: "김하은", gender: "female", age: 27, ornaments: DEMO_SEED_ORNAMENTS.female[0] },
    { name: "김도윤", gender: "male", age: 28, ornaments: DEMO_SEED_ORNAMENTS.male[0] },
    { name: "이서연", gender: "female", age: 29, ornaments: DEMO_SEED_ORNAMENTS.female[1] },
    { name: "이준호", gender: "male", age: 30, ornaments: DEMO_SEED_ORNAMENTS.male[1] },
    { name: "박지민", gender: "female", age: 31, ornaments: DEMO_SEED_ORNAMENTS.female[2] },
    { name: "박시우", gender: "male", age: 33, ornaments: DEMO_SEED_ORNAMENTS.male[2] },
    { name: "최유진", gender: "female", age: 26, ornaments: DEMO_SEED_ORNAMENTS.female[3] },
    { name: "최민재", gender: "male", age: 27, ornaments: DEMO_SEED_ORNAMENTS.male[3] },
    { name: "정수아", gender: "female", age: 30, ornaments: DEMO_SEED_ORNAMENTS.female[4] },
    { name: "정우진", gender: "male", age: 29, ornaments: DEMO_SEED_ORNAMENTS.male[4] },
  ],
  "B-무작위": [
    { name: "한지우", gender: "female", age: 23, ornaments: ["gold-ball"] },
    { name: "오현우", gender: "male", age: 24, ornaments: ["pinecone"] },
    { name: "윤예린", gender: "female", age: 35, ornaments: ["green-bow", "silver-ball"] },
    { name: "서지호", gender: "male", age: 37, ornaments: ["silver-ball", "blue-present"] },
    {
      name: "임다은",
      gender: "female",
      age: 26,
      ornaments: ["blue-present", "gingerbread", "pinecone"],
    },
    { name: "강태윤", gender: "male", age: 29, ornaments: ["gingerbread"] },
    { name: "조소윤", gender: "female", age: 30, ornaments: ["silver-ball"] },
    {
      name: "신건우",
      gender: "male",
      age: 33,
      ornaments: ["gold-ball", "silver-ball", "green-bow"],
    },
    { name: "배채원", gender: "female", age: 38, ornaments: ["gold-ball", "green-bow"] },
    { name: "문은찬", gender: "male", age: 26, ornaments: ["blue-present"] },
  ],
  "C-여성1명초과": [
    { name: "송나연", gender: "female", age: 28, ornaments: ["gold-ball"] },
    { name: "권도현", gender: "male", age: 30, ornaments: ["gold-ball", "green-bow"] },
    { name: "홍가은", gender: "female", age: 31, ornaments: ["green-bow", "blue-present"] },
    { name: "유승민", gender: "male", age: 28, ornaments: ["pinecone", "silver-ball"] },
    { name: "남윤서", gender: "female", age: 27, ornaments: ["pinecone"] },
    { name: "노재윤", gender: "male", age: 32, ornaments: ["gingerbread", "blue-present"] },
    { name: "하하린", gender: "female", age: 29, ornaments: ["silver-ball", "gold-ball"] },
    { name: "구민혁", gender: "male", age: 29, ornaments: ["gold-ball"] },
    { name: "전시은", gender: "female", age: 33, ornaments: ["gingerbread"] },
  ],
};

const SETUP_SQL = [
  `create schema if not exists matching_test`,
  `create table if not exists matching_test.riders (
    id uuid primary key default gen_random_uuid(),
    sleigh text not null,
    name text not null,
    gender text not null check (gender in ('female', 'male')),
    age int not null check (age between 19 and 99),
    ornaments text[] not null default '{}',
    applied_at timestamptz not null default now()
  )`,
  `alter table matching_test.riders enable row level security`,
  `create table if not exists matching_test.couples (
    woman_id uuid primary key references matching_test.riders (id) on delete cascade,
    man_id uuid not null unique references matching_test.riders (id) on delete cascade,
    sleigh text not null,
    score int not null,
    common_ornaments text[] not null,
    woman_seat text not null,
    man_seat text not null,
    matched_at timestamptz not null default now()
  )`,
  `alter table matching_test.couples enable row level security`,
];

type RiderRow = Rider & { sleigh: string; name: string };

function label(ids: string[]) {
  const names: string[] = [];
  for (const id of ids) {
    const ornament = ORNAMENTS.find((o) => o.id === id);
    names.push(ornament ? ornament.label : id);
  }
  return names.join(", ");
}

async function main() {
  const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DIRECT_URL 또는 DATABASE_URL이 필요합니다.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  for (const sql of SETUP_SQL) await db.$executeRawUnsafe(sql);

  const [{ count }] = await db.$queryRaw<{ count: number }[]>`
    select count(*)::int as count from matching_test.riders`;
  if (count === 0 || process.argv.includes("--reseed")) {
    await db.$executeRaw`delete from matching_test.riders`;
    const base = Date.UTC(2026, 11, 19, 6, 0);
    let minute = 0;
    for (const [sleigh, riders] of Object.entries(SAMPLE_SLEIGHS)) {
      for (const r of riders) {
        const appliedAt = new Date(base + minute * 60_000);
        minute += 1;
        await db.$executeRaw`
          insert into matching_test.riders (sleigh, name, gender, age, ornaments, applied_at)
          values (${sleigh}, ${r.name}, ${r.gender}, ${r.age},
                  string_to_array(${r.ornaments.join(",")}, ',')::text[], ${appliedAt})`;
      }
    }
    console.log("가짜 참가자를 새로 넣었습니다.");
  }

  const rows = await db.$queryRaw<RiderRow[]>`
    select id::text as id, sleigh, name, gender, age, ornaments
    from matching_test.riders
    order by sleigh, applied_at, id`;

  const bySleigh = new Map<string, RiderRow[]>();
  for (const row of rows) {
    const list = bySleigh.get(row.sleigh) ?? [];
    list.push(row);
    bySleigh.set(row.sleigh, list);
  }

  for (const [sleigh, riders] of bySleigh) {
    const { couples, unmatchedIds } = pickCouples(riders);
    const byId = new Map(riders.map((r) => [r.id, r]));

    await db.$executeRaw`delete from matching_test.couples where sleigh = ${sleigh}`;
    for (const c of couples) {
      await db.$executeRaw`
        insert into matching_test.couples
          (woman_id, man_id, sleigh, score, common_ornaments, woman_seat, man_seat)
        values (${c.womanId}::uuid, ${c.manId}::uuid, ${sleigh}, ${c.score},
                string_to_array(${c.commonOrnaments.join(",")}, ',')::text[],
                ${c.womanSeat}, ${c.manSeat})`;
    }

    console.log(
      `\n[${sleigh}] 여 ${riders.filter((r) => r.gender === "female").length} · 남 ${riders.filter((r) => r.gender === "male").length}`,
    );
    const table = [];
    for (const c of couples) {
      const woman = byId.get(c.womanId)!;
      const man = byId.get(c.manId)!;
      table.push({
        좌석: `${c.womanSeat}·${c.manSeat}`,
        여성: `${woman.name}(${woman.age}) ${label(woman.ornaments)}`,
        남성: `${man.name}(${man.age}) ${label(man.ornaments)}`,
        같은장식: label(c.commonOrnaments) || "-",
        점수: c.score,
      });
    }
    console.table(table);
    if (unmatchedIds.length > 0) {
      const names: string[] = [];
      for (const id of unmatchedIds) names.push(byId.get(id)!.name);
      console.log(`짝 없음(늦게 신청한 초과 인원): ${names.join(", ")}`);
    }
  }

  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
