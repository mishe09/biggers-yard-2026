
// import { NextResponse } from "next/server";
// import { randomUUID } from "node:crypto";
// import { adminClient, currentGuest } from "@/lib/yard/server";

// export const runtime = "nodejs";
// export async function POST() {
//   const guest = await currentGuest();
//   if (!guest?.email) return NextResponse.json({ error: "Please log in before paying" }, { status: 401 });
//   const db = adminClient();
//   const { data: existing } = await db.from("by_tickets")
//     .select("id").eq("user_id", guest.id).eq("event_code", "christmas-2026").maybeSingle();
//   if (existing) return NextResponse.json({ error: "A ticket is already issued for this account" }, { status: 409 });

//   const naira = Number(process.env.TICKET_PRICE_NGN);
//   const secret = process.env.PAYSTACK_SECRET_KEY;
//   const site = process.env.NEXT_PUBLIC_SITE_URL;
//   if (!Number.isSafeInteger(naira) || naira <= 0 || !secret || !site)
//     return NextResponse.json({ error: "Payment is not configured. Contact the organiser." }, { status: 503 });
//   const reference = `BY26-${randomUUID()}`;
//   const amount = naira * 100;
//   if (!Number.isSafeInteger(amount)) return NextResponse.json({ error: "Invalid ticket price" }, { status: 500 });

//   // Save the server-owned price and user mapping before creating checkout.
//   const { error: storeError } = await db.from("by_orders").insert({
//     user_id: guest.id, email: guest.email.toLowerCase(), paystack_reference: reference,
//     amount_kobo: amount, currency: "NGN", status: "pending",
//   });
//   if (storeError) return NextResponse.json({ error: "Could not create payment order" }, { status: 500 });

//   try {
//     const response = await fetch("https://api.paystack.co/transaction/initialize", {
//       method: "POST",
//       headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
//       body: JSON.stringify({
//         email: guest.email, amount, currency: "NGN", reference,
//         callback_url: `${site.replace(/\/$/, "")}/payment/return`,
//       }),
//       cache: "no-store",
//     });
//     const result = await response.json();
//     const checkout: string | undefined = result?.data?.authorization_url;
//     if (!response.ok || result.status !== true || !checkout ||
//         new URL(checkout).protocol !== "https:" ||
//         !["checkout.paystack.com", "paystack.com"].includes(new URL(checkout).hostname)) {
//       throw new Error("Paystack could not start checkout");
//     }
//     return NextResponse.json({ authorization_url: checkout });
//   } catch (cause) {
//     console.error("Paystack initialize failed", cause);
//     return NextResponse.json({ error: "Checkout could not start. Please retry." }, { status: 502 });
//   }
// }


import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  adminClient,
  currentGuest,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EVENT_CODE = "christmas-2026";

function reply(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST() {
  try {
    // 1. Only logged-in guests can pay.
    const guest = await currentGuest();

    if (!guest?.email) {
      return reply(
        {
          error:
            "Please log in before paying.",
        },
        401
      );
    }

    const db = adminClient();

    // 2. Prevent a second ticket for this event.
    const {
      data: existing,
      error: ticketError,
    } = await db
      .from("by_tickets")
      .select("id")
      .eq("user_id", guest.id)
      .eq("event_code", EVENT_CODE)
      .maybeSingle();

    if (ticketError) {
      console.error(
        "[PAYSTACK] Ticket lookup:",
        ticketError
      );

      return reply(
        {
          error:
            "Could not check your ticket. Please retry.",
        },
        500
      );
    }

    if (existing) {
      return reply(
        {
          error:
            "A ticket is already issued for this account.",
        },
        409
      );
    }

    // 3. Read server-side payment settings.
    const naira = Number(
      process.env.TICKET_PRICE_NGN
    );

    const secret =
      process.env.PAYSTACK_SECRET_KEY;

    const site =
      process.env.NEXT_PUBLIC_SITE_URL;

    if (
      !Number.isSafeInteger(naira) ||
      naira <= 0 ||
      !secret ||
      !site
    ) {
      return reply(
        {
          error:
            "Payment is not configured. Contact the organiser.",
        },
        503
      );
    }

    // 4. Validate the website URL.
    let callbackUrl: string;

    try {
      const parsed = new URL(site);

      const isHttps =
        parsed.protocol === "https:";

      const isLocal =
        parsed.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(
          parsed.hostname
        );

      if (!isHttps && !isLocal) {
        throw new Error(
          "Public payment website must use HTTPS."
        );
      }

      callbackUrl = new URL(
        "/payment/return",
        parsed
      ).toString();
    } catch {
      return reply(
        {
          error:
            "Payment website URL is invalid.",
        },
        503
      );
    }

    // 5. Create a unique payment reference.
    const reference =
      `BY26-${randomUUID()}`;

    // Paystack expects the amount in kobo.
    const amount = naira * 100;

    if (!Number.isSafeInteger(amount)) {
      return reply(
        {
          error: "Invalid ticket price.",
        },
        500
      );
    }

    // 6. Save the payment order before checkout.
    const { error: storeError } =
      await db
        .from("by_orders")
        .insert({
          user_id: guest.id,
          email: guest.email.toLowerCase(),
          paystack_reference: reference,
          amount_kobo: amount,
          currency: "NGN",
          status: "pending",
        });

    if (storeError) {
      console.error(
        "[PAYSTACK] Order creation:",
        storeError
      );

      return reply(
        {
          error:
            "Could not create payment order.",
        },
        500
      );
    }

    // 7. Start the Paystack checkout.
    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: guest.email,
          amount,
          currency: "NGN",
          reference,
          callback_url: callbackUrl,
        }),
        cache: "no-store",
      }
    );

    const result = await response
      .json()
      .catch(() => null);

    const checkout =
      result?.data?.authorization_url;

    if (
      !response.ok ||
      result?.status !== true ||
      typeof checkout !== "string"
    ) {
      console.error(
        "[PAYSTACK] Initialize rejected:",
        {
          status: response.status,
          message: result?.message,
        }
      );

      return reply(
        {
          error:
            "Paystack could not start checkout. Please retry.",
        },
        502
      );
    }

    // 8. Accept only official HTTPS Paystack URLs.
    let checkoutUrl: URL;

    try {
      checkoutUrl = new URL(checkout);
    } catch {
      return reply(
        {
          error:
            "Paystack returned an invalid checkout URL.",
        },
        502
      );
    }

    if (
      checkoutUrl.protocol !== "https:" ||
      ![
        "checkout.paystack.com",
        "paystack.com",
      ].includes(checkoutUrl.hostname)
    ) {
      return reply(
        {
          error:
            "Paystack returned an untrusted checkout URL.",
        },
        502
      );
    }

    // 9. Return the checkout link.
    return reply({
      authorization_url:
        checkoutUrl.toString(),
    });
  } catch (error) {
    console.error(
      "[PAYSTACK] Initialization error:",
      error
    );

    return reply(
      {
        error:
          "Checkout could not start. Please retry.",
      },
      502
    );
  }
}
