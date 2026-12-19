import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  distDir: process.env.NEXT_PREVIEW_DIST_DIR || ".next",
  // AI 에이전트에게 Next 업그레이드를 권하는 AGENTS.md 안내를 끈다. 업그레이드는 사람이 판단한다.
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
