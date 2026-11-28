import { NextResponse } from "next/server";
import { adminClient, currentAdmin } from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentAdmin();
    if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

    const db = adminClient();
    const { data: profile, error: roleError } = await db
      .from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();
    if (roleError) throw roleError;
    if (profile?.role !== "super_admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { data: report, error: reportError } = await db.rpc("by_admin_dashboard");
    if (reportError) throw reportError;

    const { data: memorials, error: memorialError } = await db
      .from("by_memorials")
      .select("id,user_id,loved_one_name,relationship,message,photo_path,review_status,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (memorialError) throw memorialError;

    // Private photos are exposed only to an authenticated admin via short-lived URLs.
    const items = await Promise.all((memorials ?? []).map(async (item) => {
      const { data: signed, error: signingError } = await db.storage
        .from("by-memorial-photos").createSignedUrl(item.photo_path, 300);
      if (signingError) console.error("Memorial photo signing failed:", signingError.message);
      return { ...item, image_url: signed?.signedUrl ?? null, photo_path: undefined };
    }));

    return NextResponse.json({ ...report, adminName: profile.full_name || user.email, memorials: items }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Admin dashboard request failed:", error);
    return NextResponse.json({ error: "Could not load dashboard. Check the admin SQL migration and server logs." }, { status: 500 });
  }
}
