import { connection } from "next/server";
import { House, SquareDot } from "lucide-react";
import { AppBar, AppFrame, BottomNav } from "@/components/noel/app-shell";
import { PageHeading } from "@/components/noel/content";
import { MyTrips } from "@/domains/status/components/my-trips";
import { getMyTrips } from "@/domains/status/queries";
import { routes } from "@/lib/routes";

export const metadata = { title: "내 여행 | Noël, Solo" };

export default async function MyTripsPage() {
  await connection();
  const items = await getMyTrips();

  return (
    <AppFrame>
      <AppBar />
      <main className="flex flex-1 flex-col gap-4 px-page pt-4 pb-8">
        <PageHeading title="내 여행" />
        <MyTrips items={items} />
      </main>
      <BottomNav
        items={[
          { href: routes.trips, label: "홈", icon: <House /> },
          { href: routes.me, label: "내 여행", icon: <SquareDot />, active: true },
        ]}
      />
    </AppFrame>
  );
}
