
import { NextResponse } from "next/server";
import { officerSession } from "@/lib/yard/officer";

export async function GET() {
  const officer = await officerSession([
    "verification",
    "registration",
    "super_admin",
  ]);

  if (!officer) {
    return NextResponse.json(
      {
        error: "Officer access required",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    staff: {
      name: officer.name,
      role: officer.role,
    },
  });
}
