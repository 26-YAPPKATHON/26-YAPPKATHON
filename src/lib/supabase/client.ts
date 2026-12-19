import { createBrowserClient } from "@supabase/ssr";

// 클라이언트 컴포넌트에서 쓴다.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
