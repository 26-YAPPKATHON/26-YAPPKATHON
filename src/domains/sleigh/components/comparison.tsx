"use client";
import Link from "next/link";
import Scene from "./scene";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { previewMatch, simulateMatch } from "../actions";
import { common, validConfig, type Config } from "../constants";

import Studio from "./sleigh-app";
type Result = Awaited<ReturnType<typeof simulateMatch>>;
async function preview(config: Config) {
  const match = await previewMatch(config.map((s) => s.id));
  if (!match.partner || match.score === null || !Number.isFinite(match.score)) throw Error();
  return { ...match, config };
}
export default function Comparison({
  trip,
  entry,
  verify,
}: {
  trip: string;
  entry: string;
  verify: () => Promise<string | null>;
}) {
  const key = `sleigh-png-v1:${trip}:${entry}`;
  const local = process.env.NODE_ENV === "development" && location.port === "3128";
  const [result, setResult] = useState<Result>(null),
    [editing, setEditing] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState<Config | null | undefined>();
  useEffect(() => {
    function restore() {
      try {
        const c = JSON.parse(localStorage.getItem(key) || "null");
        setSaved(validConfig(c) ? c : null);
      } catch {
        setSaved(null);
      }
    }
    restore();
    function changed(e: StorageEvent) {
      if (e.key === key) restore();
    }
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [key]);
  useEffect(() => {
    if (!saved || (!local && saved === result?.config)) return;
    let active = true;
    async function refresh(config: Config) {
      try {
        if ((await verify()) !== entry) return;
        const next = local ? await simulateMatch(trip, entry, config) : await preview(config);
        if (active) {
          setResult((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
          setError("");
        }
      } catch {
        if (active) setError("비교 결과를 불러오지 못했어요. 다시 시도해 주세요.");
      }
    }
    void refresh(saved);
    const timer = local ? setInterval(() => void refresh(saved), 2500) : undefined;
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [entry, local, saved, trip, verify, result?.config]);
  async function hang(config: Config) {
    setBusy(true);
    try {
      if ((await verify()) !== entry) return;
      setError("");
      const next = local ? await simulateMatch(trip, entry, config) : await preview(config);
      if (!next) throw Error();
      if ((await verify()) !== entry) return;
      localStorage.setItem(key, JSON.stringify(config));
      setResult(next);
      setSaved(config);
      setEditing(false);
      window.scrollTo(0, 0);
    } catch {
      setError("저장하지 못했어요. 연결과 저장 공간을 확인한 후 다시 저장해 주세요.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto min-h-dvh max-w-120 bg-surface pb-safe-bottom text-content">
      <header className="flex items-center justify-between px-section py-4">
        <Link href="/" className="py-2 text-sm">
          ← 내 여정
        </Link>
        <span className="font-bold">Noël, Solo</span>
      </header>
      {saved === undefined || (!result && saved) ? (
        <p className="px-section">
          <span
            className="block h-80 bg-muted motion-safe:animate-pulse"
            role="status"
            aria-label="썰매 준비 중"
          />
        </p>
      ) : !result || (editing && (!local || !result.partner)) ? (
        <Studio local={local} initialConfig={saved ?? undefined} disabled={busy} onHang={hang} />
      ) : (
        <>
          <section className="px-section">
            <h1 className="text-xl font-bold">
              {result.partner ? "두 썰매를 비교했어요" : "같은 일정의 썰매를 기다려요."}
            </h1>
            {result.partner ? (
              <>
                <p className="mt-2 text-label break-keep">
                  장식 유사도 {Math.round((result.score ?? 0) * 100)}%<br />
                  {common(result.config, result.partner)}
                </p>
                <p className="mt-1 text-caption text-content-subtle">
                  {local
                    ? "같은 여행 신청자와의 매칭 체험이에요."
                    : "가상 상대와의 매칭 체험이에요. 실제 매칭은 진행되지 않아요."}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
                  <div>
                    <Scene config={result.config} />내 썰매
                  </div>
                  <div>
                    <Scene config={result.partner} />
                    {local ? "짝의 썰매" : "가상 상대의 썰매"}
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm">새로운 썰매가 도착하면 자동으로 매칭해요.</p>
            )}
            {(!local || !result.partner) && (
              <Button className="mt-5 h-12 w-full" onClick={() => setEditing(true)}>
                내 썰매 다시 꾸미기
              </Button>
            )}
          </section>
        </>
      )}
      <p role="status" className="px-section text-sm text-destructive">
        {error}{" "}
        {error && saved && !result && (
          <Button onClick={() => window.location.reload()}>다시 불러오기</Button>
        )}
      </p>
    </main>
  );
}
