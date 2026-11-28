
import { NextResponse } from "next/server";

import {
  adminClient,
  currentAdmin,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(
  body: Record<string, unknown>,
  status: number
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET() {
  try {
    // STEP 1: Check Supabase configuration.
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      console.error(
        "[ADMIN] Missing Supabase environment variable."
      );

      return reply(
        {
          error: "Admin server configuration is incomplete.",
          code: "MISSING_CONFIGURATION",
        },
        500
      );
    }

    // STEP 2: Check the separate admin session.
    const user = await currentAdmin();

    if (!user) {
      console.warn(
        "[ADMIN] No valid admin session."
      );

      return reply(
        {
          error: "Administrator session not found.",
          code: "NO_ADMIN_SESSION",
        },
        401
      );
    }

    // STEP 3: Read the account role.
    const db = adminClient();

    const { data: profile, error } = await db
      .from("profiles")
      .select("role,full_name,account_status")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error(
        "[ADMIN] Profile lookup failed:",
        error
      );

      return reply(
        {
          error: "Could not read administrator profile.",
          code: "PROFILE_LOOKUP_FAILED",
        },
        500
      );
    }

    // STEP 4: Confirm administrator permission.
    if (profile?.role !== "super_admin") {
      console.warn(
        "[ADMIN] Account is not a super_admin."
      );

      return reply(
        {
          error: "This account does not have administrator access.",
          code: "NOT_ADMIN",
        },
        403
      );
    }

    // STEP 5: Return authorised admin information.
    return reply(
      {
        name:
          profile.full_name ||
          user.email ||
          "Administrator",

        email: user.email,
        role: "super_admin",
      },
      200
    );
  } catch (error) {
    console.error(
      "[ADMIN] Unexpected session error:",
      error
    );

    return reply(
      {
        error: "Administrator session check failed.",
        code: "ADMIN_SESSION_ERROR",
      },
      500
    );
  }
}
