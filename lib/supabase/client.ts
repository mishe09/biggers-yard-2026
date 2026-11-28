"use client";

import { createBrowserClient } from "@supabase/ssr";
import { authCookieName, type AuthScope } from "./scopes";

export function createClient(scope: AuthScope = "guest") {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing public Supabase settings");
  return createBrowserClient(url, key, {
    isSingleton: false,
    cookieOptions: { name: authCookieName(scope), path: "/", sameSite: "lax" },
  });
}
