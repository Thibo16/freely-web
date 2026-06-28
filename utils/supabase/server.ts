import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Supabase client for Server Components, Server Actions, and Route Handlers.
 *
 * Notes for Next.js 16:
 * - `cookies()` is async and must be awaited.
 * - `@supabase/ssr` v0.12 expects the `getAll`/`setAll` cookie API
 *   (the older `get`/`set`/`remove` form is deprecated).
 *
 * Always create a fresh client per request — never share one across requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // `setAll` was called from a Server Component, where setting
            // cookies is not allowed. This is safe to ignore as long as a
            // middleware client refreshes the session — and for the public
            // invite flow these visitors are unauthenticated anyway.
          }
        },
      },
    }
  );
}
