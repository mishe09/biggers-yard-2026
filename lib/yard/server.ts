import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { authCookieName, type AuthScope } from "@/lib/supabase/scopes";

async function scopedClient(scope: AuthScope) {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: { name: authCookieName(scope), path: "/", sameSite: "lax" },
      cookies: {
        getAll: () => store.getAll(),
        setAll: (items) => {
          try { items.forEach(({ name, value, options }) => store.set(name, value, options)); }
          catch { /* Server Components cannot set cookies. */ }
        },
      },
    }
  );
}

export const guestClient = () => scopedClient("guest");
export const adminAuthClient = () => scopedClient("admin");
export const officerAuthClient = () => scopedClient("officer");

export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing server-only Supabase settings");
  return createAdminClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function currentInScope(scope: AuthScope) {
  const client = await scopedClient(scope);
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email) return null;
  return data.user;
}
export async function currentGuest() {
  const user = await currentInScope("guest");
  if (!user) return null;
  const { data, error } = await adminClient()
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  // Only actual guests can use guest-only payment and ticket endpoints.
  if (error || data?.role !== "guest") return null;
  return user;
}
export const currentAdmin = () => currentInScope("admin");
export const currentOfficer = () => currentInScope("officer");
