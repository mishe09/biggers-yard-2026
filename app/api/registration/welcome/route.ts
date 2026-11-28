


import { NextResponse } from "next/server";

import {
  guestClient,
  adminClient,
} from "@/lib/yard/server";

import { sendWelcome } from "@/lib/yard/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noCache = {
  "Cache-Control": "no-store",
};

function respond(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: noCache,
  });
}

export async function POST() {
  try {
    // 1. Verify the guest session directly.
    // Do not require the profile to exist yet.
    const auth = await guestClient();

    const {
      data: { user },
      error: authError,
    } = await auth.auth.getUser();

    if (authError || !user?.id || !user.email) {
      console.error(
        "[WELCOME] No valid guest session:",
        authError?.message ?? "No user"
      );

      return respond(
        {
          ok: false,
          error:
            "Your login session is not ready. Please sign in and try again.",
        },
        401
      );
    }

    const db = adminClient();

    // 2. Check account role when a profile exists.
    // A new guest's profile may still be pending.
    const {
      data: profile,
      error: profileError,
    } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error(
        "[WELCOME] Profile lookup error:",
        profileError.message
      );

      return respond(
        {
          ok: false,
          error:
            "Could not verify the registration account.",
        },
        500
      );
    }

    if (profile && profile.role !== "guest") {
      return respond(
        {
          ok: false,
          error:
            "Only guest accounts can request a registration email.",
        },
        403
      );
    }

    // 3. Verify email configuration.
    if (!process.env.RESEND_API_KEY?.trim()) {
      console.error(
        "[WELCOME] RESEND_API_KEY is missing."
      );

      return respond(
        {
          ok: false,
          error:
            "Registration email service is not configured.",
        },
        503
      );
    }

    // 4. Prevent duplicate email requests.
    const { error: claimError } = await db
      .from("by_welcome_emails")
      .insert({
        user_id: user.id,
      });

    if (claimError?.code === "23505") {
      return respond({
        ok: true,
        alreadyRequested: true,
        message:
          "A registration email was previously requested.",
      });
    }

    if (claimError) {
      console.error(
        "[WELCOME] Database claim failed:",
        claimError
      );

      return respond(
        {
          ok: false,
          error:
            "Could not prepare the registration email.",
        },
        500
      );
    }

    // 5. Get the guest's name.
    const fullName =
      user.user_metadata?.full_name;

    const name =
      typeof fullName === "string" &&
      fullName.trim()
        ? fullName.trim()
        : "Guest";

    // 6. Send the registration email.
    try {
      await sendWelcome(user.email, name);

      console.log(
        "[WELCOME] Email accepted by Resend for user:",
        user.id
      );

      return respond({
        ok: true,
        alreadyRequested: false,
        message:
          "Registration email accepted by Resend.",
      });
    } catch (emailError) {
      console.error(
        "[WELCOME] Resend error:",
        emailError
      );

      // Release the record so a later request
      // can try again.
      const { error: releaseError } = await db
        .from("by_welcome_emails")
        .delete()
        .eq("user_id", user.id);

      if (releaseError) {
        console.error(
          "[WELCOME] Could not release email claim:",
          releaseError
        );
      }

      return respond(
        {
          ok: false,
          error:
            "Registration succeeded, but the confirmation email could not be sent. You can continue to payment.",
        },
        503
      );
    }
  } catch (error) {
    console.error(
      "[WELCOME] Unexpected error:",
      error
    );

    return respond(
      {
        ok: false,
        error:
          "Registration email service is temporarily unavailable.",
      },
      500
    );
  }
}
