"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { naverMapLink, type BoardingPoint } from "@/lib/boarding-points";
import {
  loadNaverMaps,
  NAVER_MAPS_AUTH_FAILURE_EVENT,
  type NaverMap,
  type NaverMaps,
  type NaverMarker,
} from "@/lib/naver-maps";
import { cn } from "@/lib/utils";

export type BoardingMapProps = {
  /** 지도에 찍을 거점들. 하나면 그 거점을 가운데에, 여러 개면 모두 보이게 맞춘다. */
  points: readonly BoardingPoint[];
  /** 강조할 거점 (내 탑승 거점). 없으면 강조하지 않는다. */
  selectedId?: string;
  /** 지도 영역 접근성 이름. 기본 "탑승 거점 지도" */
  label?: string;
  className?: string;
};

type MarkerEntry = { id: string; name: string; marker: NaverMarker };
type MapView =
  | { status: "no-key" }
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; maps: NaverMaps; markers: MarkerEntry[] };

// 키가 없으면 처음부터 목록만 그려 깜빡임을 막는다. NEXT_PUBLIC 값이라 서버와 브라우저가 같다.
const HAS_KEY = Boolean(process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID?.trim());
const SINGLE_POINT_ZOOM = 16;

/**
 * 탑승 거점 지도. 어느 화면에서든 쓴다 (여행 상세, 탑승권 시트, 신청 …).
 * 지도는 보조 정보다. 거점 이름, 출구, 네이버 지도 링크는 늘 글자로도 보여 주고,
 * 키가 없으면 목록만, 로딩·인증에 실패하면 실패 안내와 목록을 같은 자리에 보여 준다.
 */
export function BoardingMap({
  points,
  selectedId,
  label = "탑승 거점 지도",
  className,
}: BoardingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<MapView>({ status: HAS_KEY ? "loading" : "no-key" });
  // 부모가 매번 새 배열을 넘겨도 내용이 같으면 지도를 다시 만들지 않는다.
  const pointsKey = JSON.stringify(
    points.map(({ id, name, lat, lng }) => ({ id, name, lat, lng })),
  );

  useEffect(() => {
    const targets = JSON.parse(pointsKey) as Pick<BoardingPoint, "id" | "name" | "lat" | "lng">[];
    if (!HAS_KEY || targets.length === 0) return;

    let cancelled = false;
    let map: NaverMap | undefined;
    const destroyMap = () => {
      map?.destroy();
      map = undefined;
    };
    const fail = (reason: unknown) => {
      if (cancelled) return;
      cancelled = true;
      if (process.env.NODE_ENV !== "production") console.warn("BoardingMap:", reason);
      destroyMap();
      setView({ status: "failed" });
    };
    // SDK를 불러온 뒤에도 인증 실패가 늦게 도착할 수 있다.
    const onAuthFailure = () => fail("네이버 지도 인증 실패");
    window.addEventListener(NAVER_MAPS_AUTH_FAILURE_EVENT, onAuthFailure);

    loadNaverMaps()
      .then((maps) => {
        const container = containerRef.current;
        if (cancelled || !container) return;
        const coords = targets.map((p) => new maps.LatLng(p.lat, p.lng));
        const created = new maps.Map(container, {
          center: coords[0],
          zoom: SINGLE_POINT_ZOOM,
          // 휠로 화면을 내리다가 지도가 확대되지 않게 한다.
          scrollWheel: false,
        });
        map = created;
        if (coords.length > 1) {
          // 마커 이름표가 좌표 위쪽과 양옆으로 나오는 만큼 여백을 둔다.
          created.fitBounds(coords, {
            top: 56,
            right: 48,
            bottom: 24,
            left: 48,
            maxZoom: SINGLE_POINT_ZOOM,
          });
        }
        const markers = targets.map(({ id, name }, i) => ({
          id,
          name,
          marker: new maps.Marker({
            map: created,
            position: coords[i],
            icon: markerIcon(maps, name, false),
            clickable: false,
          }),
        }));
        setView({ status: "ready", maps, markers });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      window.removeEventListener(NAVER_MAPS_AUTH_FAILURE_EVENT, onAuthFailure);
      destroyMap();
    };
  }, [pointsKey]);

  // 선택이 바뀌면 지도는 그대로 두고 마커 모양만 바꾼다.
  useEffect(() => {
    if (view.status !== "ready") return;
    for (const { id, name, marker } of view.markers) {
      const selected = id === selectedId;
      marker.setIcon(markerIcon(view.maps, name, selected));
      marker.setZIndex(selected ? 1 : 0);
    }
  }, [view, selectedId]);

  if (points.length === 0) return null;

  if (view.status === "no-key") {
    return (
      <div role="region" aria-label={label} className={className}>
        <PointList points={points} selectedId={selectedId} />
      </div>
    );
  }

  if (view.status === "failed") {
    return (
      <div
        role="region"
        aria-label={label}
        className={cn(
          "flex min-h-56 flex-col justify-center gap-3 rounded-xl border bg-muted p-4",
          className,
        )}
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <MapPin aria-hidden="true" className="size-6 text-primary" />
          <p className="text-body font-semibold">지도를 불러오지 못했어요</p>
          <p className="text-caption text-muted-foreground">
            네이버 지도에서 위치를 확인해 주세요.
          </p>
        </div>
        <PointList points={points} selectedId={selectedId} />
      </div>
    );
  }

  return (
    <div role="region" aria-label={label} className={cn("flex flex-col gap-2", className)}>
      <div className="relative isolate h-56 overflow-hidden rounded-xl border bg-muted">
        <div ref={containerRef} className="size-full" />
        {view.status === "loading" && (
          <p className="absolute inset-0 grid place-items-center text-caption text-muted-foreground">
            지도를 불러오고 있어요
          </p>
        )}
      </div>
      <PointList points={points} selectedId={selectedId} />
    </div>
  );
}

function PointList({ points, selectedId }: Pick<BoardingMapProps, "points" | "selectedId">) {
  return (
    <ul className="flex flex-col divide-y rounded-lg border bg-card px-3">
      {points.map((point) => {
        const selected = point.id === selectedId;
        return (
          <li
            key={point.id}
            aria-current={selected ? "true" : undefined}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex min-w-0 flex-col py-2">
              <span className={cn("text-caption font-semibold", selected && "text-primary")}>
                {point.name}
              </span>
              <span className="text-micro text-muted-foreground">{point.exit}</span>
            </span>
            <a
              href={naverMapLink(point)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 shrink-0 items-center gap-1 rounded-sm text-micro font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="sr-only">{point.name} </span>
              네이버 지도에서 보기
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** 이름표와 짧은 핀. 핀 아래 끝이 좌표에 닿는다. 이름은 textContent로 넣어 HTML로 해석되지 않게 한다. */
function markerIcon(maps: NaverMaps, name: string, selected: boolean) {
  const content = document.createElement("div");
  content.className = "flex w-max -translate-x-1/2 -translate-y-full flex-col items-center";
  const tag = document.createElement("span");
  tag.className = cn(
    "rounded-full border px-2.5 py-1 text-micro font-semibold shadow-card",
    selected
      ? "border-primary bg-primary text-primary-foreground"
      : "border-input bg-card text-foreground",
  );
  tag.textContent = name;
  const pin = document.createElement("span");
  pin.className = cn("h-2 w-0.5", selected ? "bg-primary" : "bg-muted-foreground");
  content.append(tag, pin);
  return { content, anchor: new maps.Point(0, 0) };
}
