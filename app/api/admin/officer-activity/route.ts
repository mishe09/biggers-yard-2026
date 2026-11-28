
import { NextResponse } from "next/server";

import {
  adminClient,
  currentAdmin,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================
// BIGGER'S YARD CHRISTMAS 2026
// ADMIN OFFICER ACTIVITY API
// ============================================

type OfficerRecord = {
  id: string;
  name: string;
  role: string;

  total_admitted: number;
  online_admitted: number;
  physical_admitted: number;
  physical_registered: number;
};

type AdminOfficerReport = {
  totalAdmitted: number;
  onlineAdmitted: number;
  physicalAdmitted: number;
  unattributedAdmitted: number;
  officers: OfficerRecord[];
};

// ============================================
// JSON RESPONSE HELPER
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
// GET ADMIN OFFICER REPORT
// ============================================

export async function GET() {
  try {
    // STEP 1: Verify the separate admin session.
    const admin = await currentAdmin();

    if (!admin) {
      return jsonResponse(
        {
          error:
            "Administrator login required.",
          code: "ADMIN_LOGIN_REQUIRED",
        },
        401
      );
    }

    const db = adminClient();

    // STEP 2: Check the role in the database.
    // Do not trust a role supplied by the browser.
    const {
      data: profile,
      error: profileError,
    } = await db
      .from("profiles")
      .select("role")
      .eq("id", admin.id)
      .maybeSingle();

    if (profileError) {
      console.error(
        "[ADMIN OFFICERS] Role lookup error:",
        profileError.message
      );

      return jsonResponse(
        {
          error:
            "Could not verify administrator access.",
          code: "ADMIN_ROLE_ERROR",
        },
        500
      );
    }

    if (profile?.role !== "super_admin") {
      return jsonResponse(
        {
          error:
            "Administrator permission required.",
          code: "ADMIN_ACCESS_DENIED",
        },
        403
      );
    }

    // STEP 3: Read the combined report.
    // Created in:
    // supabase/05-officer-dashboards.sql
    const {
      data,
      error,
    } = await db.rpc(
      "by_admin_officer_report"
    );

    if (error) {
      console.error(
        "[ADMIN OFFICERS] Report error:",
        error.message
      );

      return jsonResponse(
        {
          error:
            "Could not load officer activity.",
          code: "ADMIN_OFFICER_REPORT_ERROR",
        },
        500
      );
    }

    // STEP 4: Normalize the report.
    const report =
      (data ?? {}) as Partial<AdminOfficerReport>;

    const totals = {
      totalAdmitted:
        Number(report.totalAdmitted ?? 0),

      onlineAdmitted:
        Number(report.onlineAdmitted ?? 0),

      physicalAdmitted:
        Number(report.physicalAdmitted ?? 0),

      unattributedAdmitted:
        Number(report.unattributedAdmitted ?? 0),
    };

    const officers = Array.isArray(report.officers)
      ? report.officers.map((officer) => ({
          id: officer.id,
          name: officer.name,
          role: officer.role,

          totalAdmitted:
            Number(officer.total_admitted ?? 0),

          onlineAdmitted:
            Number(officer.online_admitted ?? 0),

          physicalAdmitted:
            Number(officer.physical_admitted ?? 0),

          physicalRegistered:
            Number(
              officer.physical_registered ?? 0
            ),
        }))
      : [];

    // STEP 5: Return all officer statistics.
    return jsonResponse({
      success: true,

      event: {
        code: "christmas-2026",
        name: "Bigger's Yard Christmas 2026",
      },

      totals,

      officers,

      officerCount: officers.filter(
        (officer) =>
          officer.role === "verification" ||
          officer.role === "registration"
      ).length,
    });
  } catch (error) {
    console.error(
      "[ADMIN OFFICERS] Unexpected error:",
      error
    );

    return jsonResponse(
      {
        error:
          "An unexpected error occurred while loading officer activity.",
        code: "ADMIN_OFFICER_ACTIVITY_ERROR",
      },
      500
    );
  }
}
