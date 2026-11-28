
import { NextResponse } from "next/server";

import {
  officerSession,
} from "@/lib/yard/officer";

import {
  adminClient,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================
// BIGGER'S YARD CHRISTMAS 2026
// INDIVIDUAL OFFICER DASHBOARD API
// ============================================

type OfficerReport = {
  totalAdmitted: number;
  onlineAdmitted: number;
  physicalAdmitted: number;
  physicalRegistered: number;

  recent: Array<{
    id: string;
    guest_name: string | null;
    source: "online" | "physical";
    checked_in_at: string;
  }>;
};

// ============================================
// DISABLE BROWSER CACHING
// ============================================

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control":
        "private, no-store, max-age=0",
    },
  });
}

// ============================================
// GET OFFICER DASHBOARD
// ============================================

export async function GET() {
  try {
    // STEP 1: Verify officer login.
    const officer = await officerSession([
      "verification",
      "registration",
      "super_admin",
    ]);

    if (!officer) {
      return jsonResponse(
        {
          error:
            "Officer authentication required.",
          code: "OFFICER_ACCESS_DENIED",
        },
        403
      );
    }

    // STEP 2: Connect to Supabase.
    const db = adminClient();

    // STEP 3: Request only this officer's data.
    //
    // The function was created in:
    // supabase/05-officer-dashboards.sql
    //
    // The officer ID is taken from the verified
    // server session, never from the browser.
    const {
      data,
      error,
    } = await db.rpc("by_officer_report", {
      p_staff: officer.id,
    });

    if (error) {
      console.error(
        "[OFFICER DASHBOARD] Database error:",
        error.message
      );

      return jsonResponse(
        {
          error:
            "Could not load officer dashboard records.",
          code: "OFFICER_REPORT_ERROR",
        },
        500
      );
    }

    // STEP 4: Use safe default values.
    const report =
      (data ?? {}) as Partial<OfficerReport>;

    const totals = {
      totalAdmitted:
        Number(report.totalAdmitted ?? 0),

      onlineAdmitted:
        Number(report.onlineAdmitted ?? 0),

      physicalAdmitted:
        Number(report.physicalAdmitted ?? 0),

      physicalRegistered:
        Number(report.physicalRegistered ?? 0),
    };

    // STEP 5: Read recent admissions.
    const recent = Array.isArray(report.recent)
      ? report.recent
      : [];

    // STEP 6: Return this officer's dashboard.
    return jsonResponse({
      success: true,

      officer: {
        id: officer.id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
      },

      totals,

      recent,

      event: {
        code: "christmas-2026",
        name: "Bigger's Yard Christmas 2026",
      },
    });
  } catch (error) {
    console.error(
      "[OFFICER DASHBOARD] Unexpected error:",
      error
    );

    return jsonResponse(
      {
        error:
          "An unexpected error occurred while loading your dashboard.",
        code: "OFFICER_DASHBOARD_ERROR",
      },
      500
    );
  }
}
