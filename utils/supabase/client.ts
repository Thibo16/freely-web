import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for Client Components (runs in the browser).
 *
 * `createBrowserClient` manages cookies automatically, so no custom cookie
 * handlers are needed here. It reads the public env vars, which Next.js inlines
 * into the client bundle because they are prefixed with `NEXT_PUBLIC_`.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
