"use client";

import type { ReactNode } from "react";
import { Tabs } from "radix-ui";

/** Line Medium / Hug: category navigation, independent of boolean filters. */
export function LineTabs({
  options,
  value,
  onValueChange,
  label,
  children,
}: {
  options: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <Tabs.Root value={value} onValueChange={onValueChange}>
      <Tabs.List
        aria-label={label}
        className="flex h-control-medium overflow-x-auto border-b border-stroke-subtle"
      >
        {options.map((option) => (
          <Tabs.Trigger
            key={option}
            value={option}
            className="relative h-control-medium shrink-0 border-b-2 border-transparent px-tab py-tab text-label font-bold whitespace-nowrap text-content-subtle outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset disabled:text-content-disabled data-[state=active]:border-content data-[state=active]:text-content"
            onFocus={(event) =>
              event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
            }
          >
            {option}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {options.map((option) => (
        <Tabs.Content
          key={option}
          value={option}
          className="pt-section outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          {option === value ? children : null}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

export function CheckFilter({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex min-h-control-medium cursor-pointer items-center gap-control text-caption text-content-subtle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="size-4 cursor-pointer accent-content outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      />
      {label}
    </label>
  );
}
