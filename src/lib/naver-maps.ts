"use client";

// 현재 사용하는 기본 API만 선언한다. API를 추가할 때 공식 문서와 함께 확장한다.
// https://navermaps.github.io/maps.js.ncp/docs/
export type NaverMap = {
  /** 좌표가 모두 보이게 맞춘다. 여백은 픽셀 단위다. */
  fitBounds(
    coords: object[],
    options?: { top?: number; right?: number; bottom?: number; left?: number; maxZoom?: number },
  ): void;
  destroy(): void;
};
export type NaverMarkerIcon = { content: string | HTMLElement; anchor?: object };
export type NaverMarker = {
  setIcon(icon: NaverMarkerIcon): void;
  setZIndex(zIndex: number): void;
};
export type NaverMaps = {
  LatLng: new (latitude: number, longitude: number) => object;
  Point: new (x: number, y: number) => object;
  Map: new (
    element: HTMLElement,
    options: { center: object; zoom: number; scrollWheel?: boolean },
  ) => NaverMap;
  Marker: new (options: {
    map: NaverMap;
    position: object;
    icon?: NaverMarkerIcon;
    clickable?: boolean;
  }) => NaverMarker;
};

declare global {
  interface Window {
    naver?: { maps?: NaverMaps };
    logperchNaverMapsReady?: () => void;
    navermap_authFailure?: () => void;
  }
}

export const NAVER_MAPS_AUTH_FAILURE_EVENT = "logperch:naver-maps-auth-failure";
let pending: Promise<NaverMaps> | undefined;
let authFailed = false;

/** 클라이언트에서 필요할 때만 호출한다. 동시 호출은 같은 SDK 로딩을 기다린다. */
export function loadNaverMaps(): Promise<NaverMaps> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("지도 SDK는 브라우저에서만 사용합니다."));
  }
  const keyId = process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID?.trim();
  if (!keyId) {
    return Promise.reject(new Error("NEXT_PUBLIC_NAVER_MAP_KEY_ID를 설정해 주세요."));
  }
  if (authFailed) {
    return Promise.reject(new Error("네이버 지도 인증에 실패했습니다."));
  }
  if (pending) return pending;
  if (window.naver?.maps) return Promise.resolve(window.naver.maps);

  pending = new Promise<NaverMaps>((resolve, reject) => {
    const script = document.createElement("script");
    const previousAuthFailure = window.navermap_authFailure;
    const cleanup = () => {
      window.clearTimeout(timeout);
      delete window.logperchNaverMapsReady;
      script.onerror = null;
    };
    const fail = (message: string) => {
      cleanup();
      script.remove();
      pending = undefined;
      reject(new Error(message));
    };
    // 인증 실패는 SDK 완료 후에도 도착할 수 있으므로 이벤트로도 알린다.
    window.navermap_authFailure = () => {
      authFailed = true;
      fail("네이버 지도 인증에 실패했습니다.");
      window.dispatchEvent(new Event(NAVER_MAPS_AUTH_FAILURE_EVENT));
      previousAuthFailure?.();
    };
    window.logperchNaverMapsReady = () => {
      if (!window.naver?.maps) {
        fail("네이버 지도 SDK를 초기화하지 못했습니다.");
        return;
      }
      cleanup();
      resolve(window.naver.maps);
    };
    script.onerror = () => {
      window.navermap_authFailure = previousAuthFailure;
      fail("네이버 지도 SDK를 다운로드하지 못했습니다.");
    };
    const timeout = window.setTimeout(() => {
      window.navermap_authFailure = previousAuthFailure;
      fail("네이버 지도 SDK 로딩 시간이 초과되었습니다.");
    }, 15_000);
    script.async = true;
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(keyId)}&callback=logperchNaverMapsReady`;
    document.head.append(script);
  });
  return pending;
}
