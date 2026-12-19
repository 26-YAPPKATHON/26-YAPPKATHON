"use client";
import { readDraft, saveDraft } from "@/lib/sleigh-draft";
import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { assets, asset } from "@/lib/sleigh-assets";
import { validConfig, type Config, type Sticker } from "@/lib/sleigh-config";
import Scene, { Artwork } from "./scene";
const palette = [
  "blue-present",
  "green-bow",
  "pinecone",
  "silver-ball",
  "gold-ball",
  "gingerbread",
].map((id) => asset(id)!);
export default function Studio({
  remote,
  disabled,
  onHang,
  draft,
}: {
  draft?: { trip: string; back: () => void; owner?: string };
  remote: boolean;
  disabled: boolean;
  onHang: (config: Config) => void;
}) {
  const [config, setConfig] = useState<Config>(() =>
      draft ? readDraft(draft.trip, draft.owner).config : [],
    ),
    [selected, setSelected] = useState("");
  const trip = draft?.trip;
  const owner = draft?.owner;
  useEffect(() => {
    if (trip) saveDraft(trip, config, false, owner);
  }, [config, trip, owner]);
  function attach(id: string) {
    if (!config.some((s) => s.id === id)) {
      if (config.length >= 3) return;
      const x =
        [200, 130, 270].find((x) =>
          config.every((s) => Math.abs(s.x - x) > 50 || Math.abs(s.y - 151) > 50),
        ) ?? 200;
      setConfig([...config, { id, x, y: 151 }]);
    }
    setSelected(id);
  }
  function move(s: Sticker) {
    setConfig((old) =>
      old.map((t) =>
        t.id === s.id
          ? {
              id: s.id,
              x: Math.round(Math.min(370, Math.max(30, s.x))),
              y: Math.round(Math.min(240, Math.max(30, s.y))),
            }
          : t,
      ),
    );
  }
  return (
    <section className="flex min-h-full flex-col bg-background" inert={disabled}>
      {draft && (
        <header className="flex h-app-bar items-center justify-between border-b px-page">
          <button
            aria-label="여행 상세로 돌아가기"
            onClick={draft.back}
            className="-ml-2 grid size-11 place-items-center"
          >
            <ChevronLeft />
          </button>
          <strong>썰매 꾸미기</strong>
          <span className="w-9" aria-hidden />
        </header>
      )}
      <div className="flex-1 px-page pt-4">
        <h1 className="text-xl font-bold break-keep text-primary">
          서로의 취향이 만나는 크리스마스
        </h1>
        <p className="my-3 text-caption break-keep text-olive">
          <span className="block text-balance">좋아하는 오너먼트로 나만의 썰매를 꾸며 보세요</span>
          <span className="block text-balance">
            나와 닮은 취향의 누군가가 옆자리에 찾아올지도 몰라요
          </span>
        </p>
        <div className="rounded-3xl border bg-secondary [&>svg]:scale-85">
          <Scene config={config} selected={selected} onSelect={setSelected} onMove={move} />
        </div>
        <div className="flex min-h-12 items-center gap-2 text-caption">
          <p className="mr-auto text-olive" aria-live="polite">
            장식 {config.length}개
          </p>
          <button
            disabled={!selected}
            className="rounded-lg border px-3 py-2 disabled:opacity-50"
            onClick={() => {
              setConfig(config.filter((s) => s.id !== selected));
              setSelected("");
            }}
          >
            {draft || !selected ? "선택" : asset(selected)!.name} 삭제
          </button>
          <button
            className="rounded-lg border px-3 py-2"
            onClick={() => {
              setConfig([]);
              setSelected("");
            }}
          >
            초기화
          </button>
        </div>
        <h2 className="font-bold">오너먼트 고르기</h2>
        <p className="text-caption text-olive">1~3개를 눌러 추가하고, 끌어서 위치를 바꿔요.</p>
        <div className="grid grid-cols-3 gap-2 py-2">
          {(draft ? palette : assets).map((a) => {
            const active = config.some((s) => s.id === a.id);
            return (
              <button
                key={a.id}
                disabled={!active && config.length >= 3}
                aria-pressed={active}
                onClick={() => attach(a.id)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-stroke-subtle bg-surface py-1 text-caption font-medium disabled:opacity-50 aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-primary"
              >
                <svg aria-hidden="true" className="size-11" viewBox="0 0 64 64">
                  <Artwork item={a} width={64} height={64} />
                </svg>
                {a.name}
              </button>
            );
          })}
        </div>
      </div>
      {!draft && (
        <p className="px-section py-2 text-caption text-content-subtle">
          {remote ? "내 신청에 저장돼요." : "이 브라우저에 저장돼요."} 제출하면 수정할 수 없어요.
        </p>
      )}
      <div className="sticky bottom-0 border-t bg-background px-page pt-3 pb-safe-bottom">
        <Button
          size="cta"
          className="mb-3 shadow-cta"
          disabled={disabled || !validConfig(config)}
          onClick={() => {
            if (!disabled && validConfig(config)) onHang(config);
          }}
        >
          {draft ? "완성하고 신청하기" : "썰매 제출하기"}
        </Button>
      </div>
    </section>
  );
}
