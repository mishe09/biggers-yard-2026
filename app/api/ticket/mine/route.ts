import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { currentGuest, adminClient } from "@/lib/yard/server";

export const runtime = "nodejs";
export async function GET() {
  const guest = await currentGuest();
  if (!guest) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { data: ticket, error } = await adminClient().from("by_tickets")
    .select("id,qr_secret,issued_at,checked_in_at")
    .eq("user_id", guest.id).eq("event_code", "christmas-2026").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load ticket" }, { status: 500 });
  if (!ticket) return NextResponse.json({ hasTicket: false });
  const qr = await QRCode.toDataURL(`BY26:${ticket.qr_secret}`, { width: 420, margin: 2 });
  return NextResponse.json({ hasTicket: true, ticketId: ticket.id, qr, issuedAt: ticket.issued_at, checkedIn: !!ticket.checked_in_at });
}
