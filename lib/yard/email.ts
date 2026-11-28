
import "server-only";

import { Resend } from "resend";
import QRCode from "qrcode";
import { adminClient } from "./server";

// =====================================
// HTML SAFETY
// =====================================

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return replacements[character] ?? character;
  });
}

// =====================================
// RESEND CONNECTION
// =====================================

function emailProvider(): Resend {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  return new Resend(apiKey);
}

function getSiteUrl(): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL;

  if (!site) {
    throw new Error("NEXT_PUBLIC_SITE_URL is not configured");
  }

  return site;
}

// =====================================
// EMAIL 1: REGISTRATION CONFIRMATION
// =====================================

export async function sendWelcome(
  email: string,
  name: string
): Promise<void> {
  const site = getSiteUrl();

  const paymentUrl = new URL("/payment", site).toString();

  const safeName = escapeHtml(name || "Guest");
  const safePaymentUrl = escapeHtml(paymentUrl);

  const { data, error } = await emailProvider().emails.send({
    from: "Bigger's Yard <no-reply@biggersyard.com>",
    to: [email],

    subject: "Registration Successful | Bigger's Yard 2026",

    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1"
          />
        </head>

        <body style="
          margin:0;
          padding:30px 15px;
          background:#f5f5f5;
          font-family:Arial,Helvetica,sans-serif;
        ">

          <div style="
            max-width:600px;
            margin:auto;
            background:#ffffff;
            border-radius:16px;
            overflow:hidden;
          ">

            <div style="
              background:#111111;
              padding:35px 25px;
              text-align:center;
            ">

              <h1 style="
                margin:0;
                color:#ffffff;
                font-size:30px;
              ">
                BIGGER'S
                <span style="color:#FF0000;">YARD</span>
              </h1>

              <p style="
                color:#dddddd;
                letter-spacing:2px;
                font-size:13px;
              ">
                CHRISTMAS 2026
              </p>

            </div>

            <div style="
              padding:35px 30px;
              color:#111111;
              line-height:1.7;
            ">

              <h2>Registration Successful!</h2>

              <p>Hello ${safeName},</p>

              <p>
                Welcome to Bigger's Yard!
                Your registration for our
                Christmas 2026 celebration
                was successful.
              </p>

              <p>
                Your account has been created.
                Please complete payment to
                receive your event ticket.
              </p>

              <div style="
                text-align:center;
                margin:30px 0;
              ">

                <a
                  href="${safePaymentUrl}"
                  style="
                    display:inline-block;
                    background:#FF0000;
                    color:#ffffff;
                    padding:16px 30px;
                    border-radius:30px;
                    text-decoration:none;
                    font-weight:bold;
                  "
                >
                  Complete Your Payment
                </a>

              </div>

              <p style="
                font-size:13px;
                color:#777777;
              ">
                If you have already paid,
                you can ignore this button.
              </p>

              <div style="
                background:#fff5f5;
                border:1px solid #ffe0e0;
                border-radius:12px;
                padding:20px;
                margin-top:25px;
              ">

                <h3 style="color:#FF0000;">
                  Event Details
                </h3>

                <p>
                  <strong>Event:</strong>
                  Bigger's Yard Christmas 2026
                </p>

                <p>
                  <strong>Date:</strong>
                  Friday, 25 December 2026
                </p>

                <p>
                  <strong>Venue:</strong>
                  BSU Staff Quarters
                </p>

                <p>
                  <strong>Location:</strong>
                  Makurdi, Benue State, Nigeria
                </p>

              </div>

              <h3>What happens after payment?</h3>

              <p>
                After we confirm your payment,
                you will receive another email
                containing:
              </p>

              <ul>
                <li>Payment confirmation</li>
                <li>Your personal QR ticket</li>
                <li>Event details</li>
                <li>A link to log in</li>
              </ul>

              <p>
                You can complete payment later
                using the button above.
              </p>

              <p>
                If you are asked to log in,
                use the email and password
                you provided during registration.
              </p>

              <p>See you at Bigger's Yard!</p>

              <p style="
                color:#FF0000;
                font-weight:bold;
              ">
                The Bigger's Yard Team
              </p>

            </div>

            <div style="
              background:#111111;
              padding:25px;
              text-align:center;
            ">

              <p style="
                margin:0;
                color:#ffffff;
              ">
                Good People. Great Memories.
              </p>

              <p style="
                color:#aaaaaa;
                font-size:12px;
              ">
                © 2026 Bigger's Yard.
                All rights reserved.
              </p>

            </div>

          </div>

        </body>
      </html>
    `,

    text: `
Hello ${name || "Guest"},

Your registration for Bigger's Yard
Christmas rendezvous 2026 was successful.

Complete your ticket payment:
${paymentUrl}

Event: Bigger's Yard Christmas rendezvous 2026
Date: Friday, 25 December 2026
Venue: BSU Staff Quarters
Location: Makurdi, Benue State, Nigeria

After payment confirmation, we will
email your QR ticket and login link.

If asked to sign in, use your registered
email address and password.

The Bigger's Yard Team
    `.trim(),
  });

  if (error) {
    console.error("Welcome email error:", error);
    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error(
      "Resend did not confirm acceptance of the registration email."
    );
  }
}

// =====================================
// EMAIL 2: PAYMENT + QR TICKET
// =====================================

export async function sendTicketEmail(
  ticketId: string,
  token: string,
  email: string
): Promise<void> {
  const supabase = adminClient();

  // Prevent simultaneous requests from sending
  // the same ticket email more than once.

  const { data: claimed, error: claimError } =
    await supabase
      .from("by_tickets")
      .update({
        email_claimed_at: new Date().toISOString(),
      })
      .eq("id", ticketId)
      .is("email_claimed_at", null)
      .select("id")
      .maybeSingle();

  if (claimError) {
    throw new Error(claimError.message);
  }

  // Another request has already claimed
  // this ticket email.
  if (!claimed) {
    return;
  }

  try {
    const site = getSiteUrl();

    const loginUrl = new URL("/login", site).toString();

    // Generate the QR code.
    const qrImage = await QRCode.toDataURL(
      `BY26:${token}`,
      {
        width: 420,
        margin: 2,
        errorCorrectionLevel: "H",
      }
    );

    // Convert the QR code to PNG bytes.
    const png = Buffer.from(
      qrImage.split(",")[1],
      "base64"
    );

    // Send the ticket email.
    const { data, error } = await emailProvider().emails.send({
      from: "Bigger's Yard Tickets <tickets@biggersyard.com>",
      to: [email],

      subject:
        "Payment Confirmed | Your Bigger's Yard QR Ticket",

      html: `
        <!DOCTYPE html>
        <html lang="en">
          <body style="
            margin:0;
            padding:30px 15px;
            background:#f5f5f5;
            font-family:Arial,Helvetica,sans-serif;
          ">

            <div style="
              max-width:600px;
              margin:auto;
              background:#ffffff;
              border-radius:16px;
              overflow:hidden;
            ">

              <div style="
                background:#111111;
                padding:35px 25px;
                text-align:center;
              ">

                <h1 style="
                  color:#ffffff;
                  margin:0;
                ">
                  BIGGER'S
                  <span style="color:#FF0000;">
                    YARD
                  </span>
                </h1>

                <p style="color:#dddddd;">
                  CHRISTMAS 2026
                </p>

              </div>

              <div style="
                padding:35px 30px;
                line-height:1.7;
                color:#111111;
              ">

                <h2 style="color:#FF0000;">
                  Payment Successful!
                </h2>

                <p>
                  Your payment for Bigger's Yard
                  Christmas 2026 has been confirmed.
                </p>

                <p>
                  Your personal QR ticket is attached
                  to this email as a PNG image.
                </p>

                <div style="
                  background:#fff5f5;
                  padding:20px;
                  border-radius:12px;
                  margin:25px 0;
                ">

                  <h3>Event Details</h3>

                  <p>
                    <strong>Date:</strong>
                    Friday, 25 December 2026
                  </p>

                  <p>
                    <strong>Venue:</strong>
                    BSU Staff Quarters
                  </p>

                  <p>
                    <strong>Location:</strong>
                    Makurdi, Benue State, Nigeria
                  </p>

                </div>

                <p>
                  Show your QR ticket at the
                  entrance for verification.
                </p>

                <p>
                  Each ticket can be used
                  for one admission only.
                </p>

                <div style="
                  text-align:center;
                  margin:30px 0;
                ">

                  <a
                    href="${escapeHtml(loginUrl)}"
                    style="
                      display:inline-block;
                      background:#FF0000;
                      color:#ffffff;
                      padding:16px 30px;
                      border-radius:30px;
                      text-decoration:none;
                      font-weight:bold;
                    "
                  >
                    Login to Your Account
                  </a>

                </div>

                <p>
                  You can also view your ticket
                  from your guest portal.
                </p>

                <p>
                  Thank you for joining us!
                </p>

                <p style="
                  font-weight:bold;
                  color:#FF0000;
                ">
                  The Bigger's Yard Team
                </p>

              </div>

              <div style="
                background:#111111;
                padding:25px;
                text-align:center;
              ">

                <p style="
                  color:#ffffff;
                  margin:0;
                ">
                  Good People. Great Memories.
                </p>

              </div>

            </div>

          </body>
        </html>
      `,

      text: `
Payment Successful!

Your payment for Bigger's Yard
Christmas rendezvous 2026 has been confirmed.

Your personal QR ticket is attached
to this email as a PNG image.

Date: Friday, 25 December 2026
Venue: BSU Staff Quarters
Location: Makurdi, Benue State, Nigeria

Login to your account:
${loginUrl}

Present your QR ticket at the entrance.
One ticket allows one admission only.

The Bigger's Yard Team
      `.trim(),

      attachments: [
        {
          filename: "biggers-yard-ticket.png",
          content: png,
        },
      ],
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data?.id) {
      throw new Error(
        "Resend did not confirm acceptance of the ticket email."
      );
    }

    // Record that Resend accepted the email.
    const { error: updateError } = await supabase
      .from("by_tickets")
      .update({
        email_sent_at: new Date().toISOString(),
      })
      .eq("id", ticketId);

    if (updateError) {
      console.error(
        "Ticket email accepted, but status update failed:",
        updateError
      );
    }

  } catch (error) {
    // Keep the ticket claim for manual review.
    // This avoids uncertain duplicate sends.
    console.error(
      "Ticket email failed. Review before retrying:",
      ticketId,
      error
    );

    throw error;
  }
}
