import Image from "next/image";
import { cn } from "@/lib/utils";

/** Noël, Solo 워드마크. 앱 바에는 md, 탑승권 같은 좁은 곳에는 sm을 쓴다. */
export function BrandLogo({ size = "md", className }: { size?: "sm" | "md"; className?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      alt="Noël, Solo"
      width={640}
      height={213}
      priority={size === "md"}
      className={cn("w-auto object-contain", size === "md" ? "h-11" : "h-7", className)}
    />
  );
}
