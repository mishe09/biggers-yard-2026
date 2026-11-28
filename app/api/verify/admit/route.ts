
import { NextResponse } from "next/server";

import {
  officerSession,
  parseTicket,
} from "@/lib/yard/officer";

import {
  adminClient,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================
// BIGGER'S YARD
// QR TICKET ADMISSION API
// ============================================

export async function POST(request: Request) {
  try {
    // STEP 1: Verify the officer's session.
    const officer = await officerSession([
      "verification",
      "registration",
      "super_admin",
    ]);

    if (!officer) {
      return NextResponse.json(
        {
          error:
            "Officer authentication required.",
          code: "OFFICER_ACCESS_DENIED",
        },
        { status: 403 }
      );
    }

    // STEP 2: Read the submitted QR code.
    const body = await request
      .json()
      .catch(() => null);

    const token = parseTicket(body?.qr);

    if (!token) {
      return NextResponse.json(
        {
          status: "invalid",
          message:
            "This QR code is not a valid Bigger's Yard ticket.",
        },
        { status: 400 }
      );
    }

    // STEP 3: Admit the guest through Supabase.
    // The function:
    //  - checks officer permissions
    //  - checks the QR token
    //  - rejects duplicate admission
    //  - saves checked_in_at
    //  - saves checked_in_by
    const db = adminClient();

    const {
      data: admissionStatus,
      error: admissionError,
    } = await db.rpc("by_admit_ticket", {
      p_staff: officer.id,
      p_token: token,
    });

    if (admissionError) {
      console.error(
        "[ADMISSION] Database error:",
        admissionError.message
      );

      return NextResponse.json(
        {
          error:
            "Could not complete admission. Please try again.",
          code: "ADMISSION_DATABASE_ERROR",
        },
        { status: 500 }
      );
    }

    // STEP 4: Handle successful admission.
    if (admissionStatus === "admitted") {
      return NextResponse.json(
        {
          status: "admitted",
          message:
            "Guest admitted successfully.",
          admittedBy: officer.id,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // STEP 5: Reject an already-used ticket.
    if (
      admissionStatus === "already_used"
    ) {
      return NextResponse.json(
        {
          status: "already_used",
          message:
            "Entry denied. This ticket has already been used.",
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // STEP 6: Reject an unknown ticket.
    if (admissionStatus === "invalid") {
      return NextResponse.json(
        {
          status: "invalid",
          message:
            "Entry denied. Ticket not found.",
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // STEP 7: Handle unexpected database results.
    console.error(
      "[ADMISSION] Unexpected result:",
      admissionStatus
    );

    return NextResponse.json(
      {
        error:
          "The admission result could not be confirmed.",
        code: "UNKNOWN_ADMISSION_STATUS",
      },
      { status: 500 }
    );
  } catch (error) {
    console.error(
      "[ADMISSION] Unexpected server error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "An unexpected error occurred during admission.",
        code: "ADMISSION_SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}
