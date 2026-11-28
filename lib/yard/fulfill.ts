import { adminClient } from "./server";
import { sendTicketEmail } from "./email";

type PaystackVerification = {
  status: boolean;
  data?: { status: string; reference: string; amount: number; currency: string;
           customer?: { email?: string } };
};

export async function verifyAndFulfill(reference: string) {
  if (!/^[a-zA-Z0-9._-]{4,150}$/.test(reference)) throw new Error("Invalid payment reference");
  const db = adminClient();
  const { data: order, error: orderError } = await db.from("by_orders")
    .select("id,user_id,email,amount_kobo,currency,paystack_reference")
    .eq("paystack_reference", reference).maybeSingle();
  if (orderError || !order) throw new Error("Order not found");
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("Paystack is not configured");
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` }, cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not verify payment");
  const result: PaystackVerification = await response.json();
  const payment = result.data;
  if (!result.status || !payment || payment.status !== "success") return { paid: false };
  if (payment.reference !== order.paystack_reference || payment.currency !== "NGN" ||
      payment.amount !== order.amount_kobo ||
      payment.customer?.email?.toLowerCase() !== order.email.toLowerCase())
    throw new Error("Payment details do not match order");

  const { data: rows, error: fulfillError } = await db.rpc("by_mark_paid", {
    p_reference: reference, p_amount_kobo: order.amount_kobo, p_email: order.email,
  });
  if (fulfillError || !rows?.length) throw new Error("Could not issue ticket");
  const ticket = rows[0] as { ticket_id: string; ticket_token: string; ticket_user_id: string };
  // Do not allow a later order to email the same ticket to a different guest.
  if (ticket.ticket_user_id !== order.user_id) throw new Error("Ticket owner mismatch");
  try {
    await sendTicketEmail(ticket.ticket_id, ticket.ticket_token, order.email);
  } catch (cause) {
    // Payment and ticket remain confirmed even if email fails.
    console.error("Ticket issued, but email delivery needs attention", cause);
  }
  return { paid: true, ticketId: ticket.ticket_id };
}
