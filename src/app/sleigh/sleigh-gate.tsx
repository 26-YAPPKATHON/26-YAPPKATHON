"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { packageApi, apiRequest, PackageApiError } from "@/domains/winter-shuttle/package-api";
import { validConfig, type Config } from "@/lib/sleigh-config";
import { packageAction } from "@/domains/winter-shuttle/package-client";
import { sleighEntry } from "@/domains/winter-shuttle/sleigh-access";
import SavedSleigh from "@/domains/sleigh/components/saved-sleigh";
import { Button } from "@/components/ui/button";
async function remoteSubmission(entry: string, draft?: Config) {
  const path = "/me/applications/" + encodeURIComponent(entry) + "/sleigh";
  if (draft) {
    try {
      await apiRequest(path, { method: "POST", body: JSON.stringify(draft) });
    } catch (e) {
      if (!(e instanceof PackageApiError) || e.status !== 409) throw e;
    }
  }
  const { decorations } = await apiRequest<{ decorations: unknown }>(path);
  if (decorations === null && !draft) return null;
  if (!validConfig(decorations)) throw Error();
  return decorations;
}
export default function SleighGate({ trip }: { trip: string }) {
  const [entry, setEntry] = useState<string | null | undefined>(trip ? undefined : null);
  const [remote, setRemote] = useState(false);
  const verify = useCallback(async () => {
    try {
      if (trip && sessionStorage.getItem("noel-transport") === "api") {
        const { applications } = await packageApi.applications();
        const mine = applications.find(
          (a) =>
            a.festival.id === trip &&
            a.payment.deposit === "paid" &&
            !a.refund &&
            a.status !== "cancelled",
        );
        if (mine) {
          setRemote(true);
          setEntry(mine.applicationId);
          return mine.applicationId;
        }
      } else if (trip) {
        const result = await packageAction({ kind: "refresh", readOnly: true });
        const id = result.ok ? sleighEntry(result.view, trip)?.id : null;
        if (id) {
          setRemote(false);
          setEntry(id);
          return id;
        }
      }
    } catch {
      /* Storage unavailable. */
    }
    setEntry(null);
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
  if (entry)
    return (
      <SavedSleigh
        remoteSubmission={remote ? remoteSubmission : undefined}
        key={entry}
        entry={entry}
        trip={trip}
        verify={verify}
      />
    );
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
            <Link
              href="/prototype"
              onClick={() => sessionStorage.removeItem("noel-current-screen")}
            >
              여행 둘러보기
            </Link>
          </Button>
        </>
      )}
    </main>
  );
}
