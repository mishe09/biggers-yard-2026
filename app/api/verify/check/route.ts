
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
// CHECK A GUEST QR TICKET
// ============================================

export async function POST(request: Request) {
  try {
    // STEP 1: Verify officer permission.
    const officer = await officerSession([
      "verification",
      "registration",
      "super_admin",
    ]);

    if (!officer) {
      return NextResponse.json(
        {
          error:
            "You do not have permission to verify tickets.",
        },
        { status: 403 }
      );
    }

    // STEP 2: Read the QR text.
    const body = await request
      .json()
      .catch(() => null);

    const token = parseTicket(body?.qr);

    if (!token) {
      return NextResponse.json({
        status: "invalid",
        message: "Invalid QR code format.",
      });
    }

    const db = adminClient();

    // STEP 3: Find the ticket.
    const {
      data: ticket,
      error: ticketError,
    } = await db
      .from("by_tickets")
      .select(
        "id,user_id,event_code,issued_at,checked_in_at,physical_sale_id"
      )
      .eq("qr_secret", token)
      .eq("event_code", "christmas-2026")
      .maybeSingle();

    if (ticketError) {
      console.error(
        "[VERIFY] Ticket lookup error:",
        ticketError.message
      );

      return NextResponse.json(
        {
          error: "Could not check ticket.",
        },
        { status: 500 }
      );
    }

    if (!ticket) {
      return NextResponse.json({
        status: "invalid",
        message:
          "Ticket not found. Check that this QR code belongs to Bigger's Yard Christmas 2026.",
      });
    }

    // STEP 4: Read the guest profile.
    const {
      data: profile,
      error: profileError,
    } = await db
      .from("profiles")
      .select("full_name")
      .eq("id", ticket.user_id)
      .maybeSingle();

    if (profileError) {
      console.warn(
        "[VERIFY] Profile lookup:",
        profileError.message
      );
    }

    let serial: string | null = null;

    // STEP 5: Read the physical ticket serial.
    if (ticket.physical_sale_id) {
      const {
        data: physicalSale,
        error: saleError,
      } = await db
        .from("by_physical_sales")
        .select("ticket_serial")
        .eq("id", ticket.physical_sale_id)
        .maybeSingle();

      if (saleError) {
        console.warn(
          "[VERIFY] Physical sale lookup:",
          saleError.message
        );
      }

      serial =
        physicalSale?.ticket_serial ?? null;
    }

    // STEP 6: Return the ticket status.
    return NextResponse.json(
      {
        status: ticket.checked_in_at
          ? "already_used"
          : "valid",

        guestName:
          profile?.full_name ||
          "Registered Guest",

        source: ticket.physical_sale_id
          ? "physical"
          : "online",

        serial,

        checkedInAt: ticket.checked_in_at,

        qr: `BY26:${token}`,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "[VERIFY] Unexpected error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Ticket verification failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
