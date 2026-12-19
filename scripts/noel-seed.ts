import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
async function main() {
  const url = process.env.DATABASE_URL;
  if (
    process.env.NOEL_LOCAL_DEMO !== "1" ||
    !url ||
    !["127.0.0.1", "localhost"].includes(new URL(url).hostname) ||
    process.env.NODE_ENV === "production"
  )
    throw new Error("Local database only");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const date = (day: number, hour: number) => new Date(Date.UTC(2027, 0, day, hour));
  const festival = await db.festival.create({
    data: {
      title: `로컬 테스트 축제 ${crypto.randomUUID()}`,
      edition: "테스트",
      region: "강원도",
      venue: "테스트 행사장",
      startDate: date(1, 0),
      endDate: date(31, 0),
      sourceUrl: "https://example.com/festival",
    },
  });
  const rows = [];
  for (const target of process.argv.includes("--ten") ? [10] : [2, 4, 6])
    rows.push(
      await db.travelPackage.create({
        data: {
          festivalId: festival.id,
          scheduleStatus: "confirmed",
          recruitmentStatus: "open",
          visitDate: date(20, 0),
          outboundOriginStop: `서울역 ${target}`,
          outboundDestinationStop: "행사장",
          returnOriginStop: "행사장",
          returnDestinationStop: "서울역",
          outboundDepartureAt: date(20, 0),
          outboundArrivalAt: date(20, 3),
          returnDepartureAt: date(20, 9),
          returnArrivalAt: date(20, 12),
          roundTripFareKrw: 40000,
          recruitmentTarget: target,
          capacity: Math.max(8, target),
          recruitmentDeadline: date(17, 0),
          stops: [{ id: "stop-seoul", name: "서울역" }],
        },
      }),
    );
  rows.push(await db.travelPackage.create({ data: { festivalId: festival.id } }));
  console.log(JSON.stringify({ packages: rows.map((r) => r.id) }));
  await db.$disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
