// import { createHmac, timingSafeEqual } from "node:crypto";
// import { NextResponse } from "next/server";
// import { verifyAndFulfill } from "@/lib/yard/fulfill";

// export const runtime = "nodejs";

// // Paystack sends this event server-to-server. It has NO browser login session.
// // Verify the signature over the exact request bytes before using any data.
// export async function POST(request: Request) {
//   const secret = process.env.PAYSTACK_SECRET_KEY;
//   const receivedSignature = request.headers.get("x-paystack-signature");
//   if (!secret || !receivedSignature || !/^[a-f0-9]{128}$/i.test(receivedSignature)) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   const rawBody = Buffer.from(await request.arrayBuffer());
//   const expected = createHmac("sha512", secret).update(rawBody).digest();
//   const received = Buffer.from(receivedSignature, "hex");
//   if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   let event: { event?: string; data?: { reference?: string } };
//   try {
//     event = JSON.parse(rawBody.toString("utf8"));
//   } catch {
//     return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
//   }

//   if (event.event !== "charge.success") {
//     return NextResponse.json({ received: true });
//   }
//   const reference = event.data?.reference;
//   if (!reference || !/^[a-zA-Z0-9._-]{4,150}$/.test(reference)) {
//     return NextResponse.json({ error: "Invalid reference" }, { status: 400 });
//   }

//   try {
//     // Re-check the payment with Paystack and match order reference, amount,
//     // email and currency before issuing a QR ticket.
//     const outcome = await verifyAndFulfill(reference);
//     if (!outcome.paid) return NextResponse.json({ error: "Not yet confirmed" }, { status: 503 });
//     return NextResponse.json({ received: true });
//   } catch (error) {
//     console.error("Paystack webhook fulfillment error", error);
//     // A non-2xx response lets Paystack retry a temporary failure.
//     return NextResponse.json({ error: "Fulfillment failed" }, { status: 503 });
//   }
// }

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { NextResponse } from "next/server";
import { verifyAndFulfill } from "@/lib/yard/fulfill";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

// Compare two SHA512 signatures safely.
function signaturesMatch(
  expected: Buffer,
  signature: string
): boolean {
  if (!/^[a-f0-9]{128}$/i.test(signature)) {
    return false;
  }

  const received = Buffer.from(
    signature,
    "hex"
  );

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}

// ==========================================
// NEW PAYSTACK WEBHOOK SIGNATURE
// ==========================================

function verifyModernSignature(
  rawBody: Buffer,
  header: string,
  secret: string
): boolean {
  // Header example:
  // t=1760270400,v1=whk_xxx:hex_signature

  const parts = header
    .split(",")
    .map((part) => part.trim());

  const timestamps = parts
    .filter((part) => part.startsWith("t="));

  if (timestamps.length !== 1) {
    return false;
  }

  const timestampString =
    timestamps[0].slice(2);

  if (!/^\d+$/.test(timestampString)) {
    return false;
  }

  const timestamp =
    Number(timestampString);

  if (
    !Number.isSafeInteger(timestamp)
  ) {
    return false;
  }

  // Reject messages more than five minutes
  // away from the server's current time.
  const now = Math.floor(
    Date.now() / 1000
  );

  if (Math.abs(now - timestamp) > 300) {
    return false;
  }

  // Paystack signs:
  // timestamp + "." + original request bytes.
  const expected = createHmac(
    "sha512",
    secret
  )
    .update(timestampString)
    .update(".")
    .update(rawBody)
    .digest();

  // A webhook can carry multiple signatures
  // during signing-secret rotation.
  for (const part of parts) {
    if (!part.startsWith("v1=")) {
      continue;
    }

    const value = part.slice(3);
    const separator = value.indexOf(":");

    if (separator === -1) {
      continue;
    }

    const keyId = value.slice(0, separator);
    const signature =
      value.slice(separator + 1);

    if (!/^whk_[A-Za-z0-9_-]+$/.test(keyId)) {
      continue;
    }

    if (
      signaturesMatch(
        expected,
        signature
      )
    ) {
      return true;
    }
  }

  return false;
}

// ==========================================
// LEGACY PAYSTACK SIGNATURE
// ==========================================

function verifyLegacySignature(
  rawBody: Buffer,
  header: string,
  secret: string
): boolean {
  const expected = createHmac(
    "sha512",
    secret
  )
    .update(rawBody)
    .digest();

  return signaturesMatch(
    expected,
    header
  );
}

// ==========================================
// WEBHOOK ENDPOINT
// ==========================================

export async function POST(request: Request) {
  try {
    // 1. Read the original request bytes.
    const rawBody = Buffer.from(
      await request.arrayBuffer()
    );

    // Avoid processing excessively large payloads.
    if (rawBody.length > 1024 * 1024) {
      return reply(
        {
          error: "Payload too large.",
        },
        413
      );
    }

    // 2. Read webhook headers.
    const modernHeader =
      request.headers.get(
        "paystack-signature"
      );

    const legacyHeader =
      request.headers.get(
        "x-paystack-signature"
      );

    // New signing secret: whsec_...
    const webhookSecret =
      process.env.PAYSTACK_WEBHOOK_SECRET;

    // Optional old standard key: sk_live_...
    // Never use rk_live_ for legacy signatures.
    const legacySecret =
      process.env.PAYSTACK_LEGACY_SECRET_KEY;

    let verified = false;

    // 3. Verify the new signature.
    if (modernHeader) {
      if (
        webhookSecret?.startsWith("whsec_")
      ) {
        verified = verifyModernSignature(
          rawBody,
          modernHeader,
          webhookSecret
        );
      }
    } else if (
      legacyHeader &&
      legacySecret?.startsWith("sk_")
    ) {
      // Only use legacy validation when the
      // new signature header is absent.
      verified = verifyLegacySignature(
        rawBody,
        legacyHeader,
        legacySecret
      );
    }

    if (!verified) {
      console.warn(
        "[PAYSTACK] Invalid webhook signature."
      );

      return reply(
        {
          error: "Unauthorized.",
        },
        401
      );
    }

    // 4. Parse the verified event.
    let event: {
      event?: string;
      data?: {
        reference?: string;
      };
    };

    try {
      event = JSON.parse(
        rawBody.toString("utf8")
      );
    } catch {
      return reply(
        {
          error: "Invalid JSON.",
        },
        400
      );
    }

    // 5. Ignore unrelated Paystack events.
    if (
      event.event !== "charge.success"
    ) {
      return reply({
        received: true,
      });
    }

    const reference =
      event.data?.reference;

    if (
      typeof reference !== "string" ||
      !/^[a-zA-Z0-9._-]{4,150}$/.test(
        reference
      )
    ) {
      return reply(
        {
          error:
            "Invalid transaction reference.",
        },
        400
      );
    }

    // 6. Recheck the payment with Paystack.
    // This existing function must verify
    // status, amount, currency, order owner,
    // and prevent duplicate ticket issuance.
    try {
      const outcome =
        await verifyAndFulfill(reference);

      if (!outcome.paid) {
        return reply(
          {
            error:
              "Payment not yet confirmed.",
          },
          503
        );
      }

      return reply({
        received: true,
      });
    } catch (error) {
      console.error(
        "[PAYSTACK] Fulfillment error:",
        error
      );

      // Return a retryable error when
      // fulfillment fails.
      return reply(
        {
          error:
            "Fulfillment failed.",
        },
        503
      );
    }
  } catch (error) {
    console.error(
      "[PAYSTACK] Webhook error:",
      error
    );

    return reply(
      {
        error:
          "Could not process webhook.",
      },
      500
    );
  }
}
