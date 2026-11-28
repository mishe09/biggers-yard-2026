
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/yard/server";
import { adminClient } from "@/lib/yard/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await currentAdmin();
  const { data: profile } = user
    ? await adminClient().from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null };
  const staff = profile?.role === "super_admin" ? user : null;

  if (!staff) {
    return NextResponse.json(
      { error: "Admin only" },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const count = Number(body?.count);

  if (
    !Number.isSafeInteger(count) ||
    count < 1 ||
    count > 100
  ) {
    return NextResponse.json(
      { error: "Enter a number from 1 to 100" },
      { status: 400 }
    );
  }

  const { data, error } = await adminClient().rpc(
    "by_create_physical_batch",
    {
      p_admin: staff.id,
      p_count: count,
    }
  );

  if (error) {
    console.error("Batch generation failed", error);

    return NextResponse.json(
      { error: "Could not create batch" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { tickets: data },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
