import { NextResponse } from "next/server";
import { currentGuest, adminClient } from "@/lib/yard/server";
import { verifyAndFulfill } from "@/lib/yard/fulfill";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const user = await currentGuest();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const reference = typeof body.reference === "string" ? body.reference : "";
  if (!/^[a-zA-Z0-9._-]{4,150}$/.test(reference))
    return NextResponse.json({ error: "Invalid reference" }, { status: 400 });
  const { data: order } = await adminClient().from("by_orders")
    .select("id").eq("paystack_reference", reference).eq("user_id", user.id).maybeSingle();
  if (!order) return NextResponse.json({ error: "Payment order not found" }, { status: 404 });
  try { return NextResponse.json(await verifyAndFulfill(reference)); }
  catch (cause) {
    console.error("Payment verification failed", cause);
    return NextResponse.json({ error: "Payment verification could not finish" }, { status: 502 });
  }
}
