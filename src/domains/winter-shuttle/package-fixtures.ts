import { festivalMedia } from "../../lib/festival-media";
import { FESTIVALS } from "./constants";
import { physicalPairs, type PackageState } from "./package-model";
/** Explicit local examples only. No live trip is opened by this fixture. */
export function packageFixture(now = Date.now()): PackageState {
  return {
    version: 3,
    now,
    trips: FESTIVALS.map((f) => {
      const media = festivalMedia(f.title);
      const outbound = f.date.slice(0, 10).replaceAll(".", "-"),
        inbound = (f.returnDate || f.date).slice(0, 10).replaceAll(".", "-");
      return {
        id: f.id,
        festival: f.id,
        title: f.title,
        location: f.location,
        image: media?.image || f.image,
        media,
        imageKind: media ? "photo" : f.imageKind,
        imageAlt: media?.caption ?? f.imageAlt,
        source: f.source,
        credit: media?.author ?? f.credit,
        period: f.period,
        eventStart: f.startDate!,
        eventEnd: f.endDate!,
        outbound,
        inbound,
        time: f.time,
        returnTime: f.returnTime,
        returnStop: f.returnStop || f.location,
        stops: [...(f.pickupStops || [])],
        price: f.fare,
        target: 10,
        capacity: 28,
        ageMin: 20,
        ageMax: 39,
        deadline: Date.parse(`${outbound}T${f.time}:00+09:00`) - 72 * 3600000,
        status: "OPEN",
        pairs: physicalPairs(),
        replacement: false,
        operator: "",
      };
    }),
    people: [],
    entries: [],
    payments: [],
    sequence: 0,
  };
}
