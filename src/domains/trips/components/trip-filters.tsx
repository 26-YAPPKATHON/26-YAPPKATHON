import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEPARTURE_REGIONS, type DepartureRegion } from "../constants";

/**
 * 검색창과 출발 지역 칩. 자바스크립트 없이 GET 폼 하나로 동작한다.
 * 검색창에서 엔터를 치면 첫 번째 제출 버튼(숨김, 현재 지역)이 눌려 지역이 유지되고,
 * 칩을 누르면 같은 폼의 검색어가 함께 전송된다.
 */
export function TripFilters({ q, region }: { q: string; region: DepartureRegion }) {
  return (
    <form action="/trips" method="get" role="search" className="flex flex-col gap-3">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={50}
          placeholder="축제 이름이나 지역으로 검색"
          aria-label="축제 이름이나 지역으로 검색"
          className="h-12 rounded-lg pl-11 text-base md:text-base"
        />
        <button type="submit" name="region" value={region} className="sr-only">
          검색
        </button>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="출발 지역">
        {DEPARTURE_REGIONS.map((r) => (
          <Button
            key={r.value}
            type="submit"
            name="region"
            value={r.value}
            variant="chip"
            size="chip"
            aria-pressed={region === r.value}
            className="h-control-medium rounded-full px-4"
          >
            {r.label}
          </Button>
        ))}
      </div>
    </form>
  );
}
