"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { assets, asset } from "../assets";
import { validConfig, type Config, type Sticker } from "../constants";
import Scene, { Artwork } from "./scene";
export default function Studio({
  local,
  initialConfig = [],
  disabled,
  onHang,
}: {
  local: boolean;
  initialConfig?: Config;
  disabled: boolean;
  onHang: (config: Config) => void;
}) {
  const [config, setConfig] = useState(initialConfig),
    [selected, setSelected] = useState("");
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
    <section inert={disabled}>
      <h1 className="px-section text-xl font-bold">내 썰매 꾸미기</h1>
      <p className="mb-4 px-section pt-1 text-sm text-content-subtle">
        함께 하고 싶은 활동을 1~3개 골라 주세요.
      </p>
      <Scene config={config} selected={selected} onSelect={setSelected} onMove={move} />
      <div className="flex min-h-12 items-center justify-between px-section text-sm">
        <p className="text-content-subtle">장식을 끌어서 옮길 수 있어요</p>
        {selected && (
          <button
            className="min-h-11 font-semibold text-primary"
            onClick={() => {
              setConfig(config.filter((s) => s.id !== selected));
              setSelected("");
            }}
          >
            {asset(selected)!.name} 삭제
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 px-section py-2">
        {assets.map((a) => {
          const active = config.some((s) => s.id === a.id);
          return (
            <button
              key={a.id}
              disabled={!active && config.length >= 3}
              aria-pressed={active}
              onClick={() => attach(a.id)}
              className="flex min-h-22 flex-col items-center justify-center gap-1 rounded-xl border border-stroke-subtle bg-surface py-2 text-sm font-medium disabled:opacity-50 aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-primary"
            >
              <svg aria-hidden="true" className="size-11" viewBox="0 0 64 64">
                <Artwork item={a} width={64} height={64} />
              </svg>
              {a.activity}
            </button>
          );
        })}
      </div>
      <p className="px-section py-2 text-caption text-content-subtle">
        {local
          ? "저장하면 같은 여행의 트리에 익명으로 걸려요."
          : "저장하면 가상 상대와 매칭을 체험할 수 있어요."}
      </p>
      <div className="sticky bottom-0 bg-surface px-section pt-2 pb-safe-bottom">
        <Button
          className="mb-3 h-12 w-full text-base font-semibold"
          disabled={disabled || !validConfig(config)}
          onClick={() => onHang(config)}
        >
          썰매 저장하기
        </Button>
      </div>
    </section>
  );
}
