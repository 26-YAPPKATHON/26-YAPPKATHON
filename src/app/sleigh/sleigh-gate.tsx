"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, useRef } from "react";
import { packageAction } from "@/domains/winter-shuttle/package-client";
import { sleighEntry } from "@/domains/winter-shuttle/sleigh-access";
import { simulateMatch } from "@/domains/sleigh/actions";
import Comparison from "@/domains/sleigh/components/comparison";
import { Button } from "@/components/ui/button";
export default function SleighGate({ trip }: { trip: string }) {
  const [entry, setEntry] = useState<string | null | undefined>(trip ? undefined : null);
  const previous = useRef<string | null>(null);
  const verify = useCallback(async () => {
    try {
      if (trip && sessionStorage.getItem("noel-transport") !== "api") {
        const result = await packageAction({ kind: "refresh", readOnly: true });
        const id = result.ok ? sleighEntry(result.view, trip)?.id : null;
        if (id) {
          previous.current = id;
          setEntry(id);
          return id;
        }
      }
    } catch {
      /* Storage unavailable. */
    }
    setEntry(null);
    if (previous.current && process.env.NODE_ENV === "development" && location.port === "3128") {
      const revoked = previous.current;
      previous.current = null;
      await simulateMatch(trip, revoked, null).catch(() => {});
    }
    return null;
  }, [trip]);
  useEffect(() => {
    function refresh() {
      void verify();
    }
    function changed(e: StorageEvent) {
      if (!e.key || e.key === "snowbound-policy-fixture-v3") refresh();
    }
    if (!trip) return;
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", changed);
    const timer = setInterval(refresh, 5000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", changed);
    };
  }, [verify, trip]);
  if (entry) return <Comparison key={entry} entry={entry} trip={trip} verify={verify} />;
  return (
    <main className="mx-auto flex min-h-dvh max-w-120 flex-col justify-center bg-surface px-section text-center text-content">
      {entry === undefined ? (
        <div
          role="status"
          aria-label="신청 내역 확인 중"
          className="space-y-4 motion-safe:animate-pulse"
        >
          <div className="mx-auto h-7 w-56 rounded-lg bg-muted" />
          <div className="h-12 rounded-lg bg-muted" />
        </div>
      ) : (
        <>
          <h1 className="mb-6 text-xl font-bold text-balance break-keep">
            여행 신청 후 썰매를 꾸밀 수 있어요
          </h1>
          <Button asChild className="h-12 w-full text-base font-semibold">
            <Link href="/" onClick={() => sessionStorage.removeItem("noel-current-screen")}>
              여행 둘러보기
            </Link>
          </Button>
        </>
      )}
    </main>
  );
}
