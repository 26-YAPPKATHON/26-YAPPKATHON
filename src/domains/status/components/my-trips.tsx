import Link from "next/link";
import { MediaCard } from "@/components/noel/media-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MyApplication } from "@/lib/my-application";
import { routes } from "@/lib/routes";
import { PHASE_COPY, type StatusTrip } from "../constants";
import { formatDateTime, tripLine } from "../format";

// 여행 사진이 DB에 없어 여행 목록과 같은 기본 그림을 쓴다.
const TRIP_IMAGE = "/illustrations/winter-clay-snow.webp";

export function MyTrips({ items }: { items: { trip: StatusTrip; application: MyApplication }[] }) {
  if (items.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="flex flex-col gap-1">
          <p className="text-label font-bold">아직 신청한 여행이 없어요</p>
          <p className="text-caption text-muted-foreground">
            마음에 드는 축제를 골라 썰매를 꾸며 보세요.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href={routes.trips}>여행 찾아보기</Link>
        </Button>
      </div>
    );

  return (
    <ul className="flex flex-col gap-4">
      {items.map(({ trip, application }) => {
        const appliedAt = formatDateTime(application.appliedAt);
        return (
          <li key={trip.id}>
            <MediaCard
              href={routes.status(trip.id)}
              image={TRIP_IMAGE}
              imageAlt=""
              title={trip.title}
              meta={tripLine(trip, application.stopId)}
              footer={
                <>
                  <span className="text-micro text-muted-foreground">
                    {appliedAt && `${appliedAt} 신청`}
                  </span>
                  <Badge variant="status">{PHASE_COPY[trip.phase].title}</Badge>
                </>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
