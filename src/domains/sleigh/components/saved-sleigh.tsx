"use client";
import Link from "next/link";
import Scene from "@/components/sleigh/scene";

import { useEffect, useState } from "react";
import { submission, submissionKey } from "@/lib/sleigh-submission";
import { submitSleigh } from "../actions";
import { type Config } from "../constants";

import Studio from "@/components/sleigh/sleigh-app";
export default function SavedSleigh({
  trip,
  entry,
  verify,
  remoteSubmission,
}: {
  trip: string;
  entry: string;
  remoteSubmission?: (entry: string, draft?: Config) => Promise<Config | null>;
  verify: () => Promise<string | null>;
}) {
  const key = submissionKey(trip, entry);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [saved, setSaved] = useState<Config | null | undefined>();
  useEffect(() => {
    let active = true;
    const channel = new BroadcastChannel(key);
    async function restore() {
      try {
        const stored = remoteSubmission ? await remoteSubmission(entry) : await submission(key);
        if (active) setSaved((old) => old ?? stored);
      } catch {
        if (active) setError("저장 공간을 확인하고 새로고침해 주세요.");
      }
    }
    void restore();
    channel.onmessage = restore;
    window.addEventListener("pageshow", restore);
    return () => {
      active = false;
      channel.close();
      window.removeEventListener("pageshow", restore);
    };
  }, [key, entry, remoteSubmission]);
  async function hang(config: Config) {
    if (busy || saved || !window.confirm("제출하면 수정할 수 없어요. 이 썰매를 최종 제출할까요?"))
      return;
    setBusy(true);
    try {
      if ((await verify()) !== entry) return;
      setError("");
      if (!remoteSubmission) {
        const next = await submitSleigh(config.map((s) => s.id));
        if (!next.ok) throw Error();
        if ((await verify()) !== entry) return;
      }
      const stored = remoteSubmission
        ? await remoteSubmission(entry, config)
        : await submission(key, config);
      if (!stored) throw Error();
      setSaved(stored);
      if (
        stored.length !== config.length ||
        stored.some(
          ({ id, x, y }, i) => id !== config[i].id || x !== config[i].x || y !== config[i].y,
        )
      )
        setNotice("이미 제출한 썰매를 보여 드려요.");
      const channel = new BroadcastChannel(key);
      channel.postMessage("saved");
      channel.close();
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
        <Link href="/prototype" className="py-2 text-sm">
          ← 내 여정
        </Link>
        <span className="font-bold">Noël, Solo</span>
      </header>
      {saved === undefined ? (
        <p className="px-section">
          <span
            className="block h-80 bg-muted motion-safe:animate-pulse"
            role="status"
            aria-label="썰매 준비 중"
          />
        </p>
      ) : !saved ? (
        <Studio remote={!!remoteSubmission} disabled={busy} onHang={hang} />
      ) : (
        <section className="px-section">
          <h1 className="text-xl font-bold">내 썰매를 제출했어요</h1>
          <p className="mt-2 text-sm text-content-subtle">제출한 썰매는 수정할 수 없어요.</p>
          {notice && <p className="mt-1 text-sm text-content-subtle">{notice}</p>}
          <Scene config={saved} />
          <Link href="/prototype" className="block py-4 text-center font-semibold text-primary">
            내 여정에서 다음 단계 확인
          </Link>
        </section>
      )}
      <p role="status" className="px-section text-sm text-destructive">
        {error}
      </p>
    </main>
  );
}
