import { NextResponse } from "next/server";
import { adminClient, currentAdmin } from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const user = await currentAdmin();
  if (!user) return null;
  const { data, error } = await adminClient().from("profiles")
    .select("role").eq("id", user.id).maybeSingle();
  if (error || data?.role !== "super_admin") return null;
  return user;
}

export async function GET() {
  try {
    if (!(await verifyAdmin())) return NextResponse.json({ error: "Access denied." }, { status: 403 });
    const db = adminClient();
    const { data, error } = await db.from("by_memorials")
      .select("id,user_id,loved_one_name,relationship,message,photo_path,review_status,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    const memorials = await Promise.all((data ?? []).map(async (item) => {
      const { data: signed } = await db.storage.from("by-memorial-photos").createSignedUrl(item.photo_path, 300);
      return { ...item, photo_path: undefined, image_url: signed?.signedUrl ?? null };
    }));
    return NextResponse.json({ memorials }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin memorial list failed:", error);
    return NextResponse.json({ error: "Could not load memorials." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await verifyAdmin();
    if (!admin) return NextResponse.json({ error: "Access denied." }, { status: 403 });
    const body = await request.json().catch(() => null);
    if (!body || typeof body.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(body.id) ||
        body.review_status !== "reviewed") {
      return NextResponse.json({ error: "Invalid memorial update." }, { status: 400 });
    }
    const db = adminClient();
    const { data, error } = await db.from("by_memorials")
      .update({ review_status: "reviewed" })
      .eq("id", body.id).eq("review_status", "pending").select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Already reviewed or not found." }, { status: 409 });
    // Record the administrative action in server logs until an audit-log
    // schema is standardised for this application.
    console.info("Memorial marked reviewed", { adminId: admin.id, memorialId: body.id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Memorial review failed:", error);
    return NextResponse.json({ error: "Could not mark memorial reviewed." }, { status: 500 });
  }
}
