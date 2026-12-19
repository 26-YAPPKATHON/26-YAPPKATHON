import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { RadioGroupItem } from "@/components/ui/radio-group";

/** 화면 제목. 와인색 굵은 글씨, display는 랜딩 첫 화면에만 쓴다. */
export function PageHeading({
  title,
  description,
  size = "title",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  size?: "title" | "display";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <h1 className={cn("text-primary", size === "display" ? "text-display" : "text-title")}>
        {title}
      </h1>
      {description && <p className="text-body text-muted-foreground">{description}</p>}
    </div>
  );
}

/** 화면 안의 묶음. 제목 오른쪽에 '14대' 같은 보조 값을 둘 수 있다. */
export function Section({
  title,
  aside,
  description,
  children,
  className,
}: {
  title: ReactNode;
  aside?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-label font-bold">{title}</h2>
          {aside && <span className="text-micro text-muted-foreground">{aside}</span>}
        </div>
        {description && <p className="text-caption text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/** 왼쪽 항목, 오른쪽 값으로 된 정보 목록 (축제 개장 시각, 탑승 거점 …). */
export function InfoList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("flex flex-col divide-y", className)}>{children}</dl>;
}

export function InfoRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-caption text-muted-foreground">{label}</dt>
      <dd className="flex items-center gap-1.5 text-right text-caption font-semibold">
        {children}
      </dd>
    </div>
  );
}

/**
 * 안내 상자. default는 크림 바탕(주의사항, 결제 전 확인),
 * dashed는 시나몬 점선(옆자리 첫 질문, 강조하고 싶은 한 문장)에 쓴다.
 */
export function Notice({
  title,
  children,
  tone = "default",
  className,
}: {
  title?: ReactNode;
  children: ReactNode;
  tone?: "default" | "dashed";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-lg p-4 text-caption",
        tone === "default" && "bg-secondary text-secondary-foreground",
        tone === "dashed" && "rounded-xl border border-dashed border-cinnamon bg-cinnamon-soft",
        className,
      )}
    >
      {title && <p className="font-bold">{title}</p>}
      <div className="text-secondary-foreground [&_li]:ml-4 [&_li]:list-disc">{children}</div>
    </div>
  );
}

/** 번호가 붙은 단계 (여행을 고르면 시작돼요). */
export function StepList({
  steps,
  className,
}: {
  steps: { title: ReactNode; description?: ReactNode }[];
  className?: string;
}) {
  return (
    <ol className={cn("flex flex-col gap-4", className)}>
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-olive text-micro font-bold text-olive-foreground">
            {i + 1}
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-body font-semibold">{step.title}</p>
            {step.description && (
              <p className="text-micro text-muted-foreground">{step.description}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** 모집 현황 카드: 상태, 현재/정원, 진행 막대, 한 줄 설명. */
export function CountProgress({
  label,
  current,
  total,
  description,
  className,
}: {
  label: ReactNode;
  current: number;
  total: number;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border bg-card p-4", className)}>
      <div className="flex items-center justify-between text-caption font-semibold">
        <span>{label}</span>
        <span className="text-primary">
          {current}/{total}명
        </span>
      </div>
      <Progress
        value={total > 0 ? (current / total) * 100 : 0}
        aria-label={`${total}명 중 ${current}명`}
      />
      {description && <p className="text-micro text-muted-foreground">{description}</p>}
    </div>
  );
}

/** 카드 모양의 라디오 선택지 (탑승 거점). RadioGroup 안에서 쓴다. */
export function OptionCard({
  value,
  label,
  description,
  disabled,
}: {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className="flex min-h-12 items-center gap-3 rounded-md border bg-card px-4 py-3 has-disabled:opacity-50 has-data-[state=checked]:border-olive has-data-[state=checked]:shadow-xs">
      <RadioGroupItem value={value} disabled={disabled} />
      <span className="flex flex-col">
        <span className="text-caption font-semibold">{label}</span>
        {description && <span className="text-micro text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}
