
import { NextResponse } from "next/server";

import { officerSession } from "@/lib/yard/officer";
import { adminClient } from "@/lib/yard/server";
import { sendTicketEmail } from "@/lib/yard/email";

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

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) => {
      const map: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return map[character] ?? character;
    }
  );
}

// ==========================================
// SEND BRANDED ACTIVATION EMAIL
// ==========================================

async function sendActivationEmail({
  email,
  fullName,
  nickname,
  activationLink,
}: {
  email: string;
  fullName: string;
  nickname: string;
  activationLink: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.PHYSICAL_INVITE_FROM;

  if (!apiKey || !sender) {
    throw new Error(
      "Resend invitation email is not configured."
    );
  }

  const name = escapeHtml(fullName);
  const nick = escapeHtml(nickname);
  const link = escapeHtml(activationLink);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  />
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f5f5f5;
    font-family:Arial,Helvetica,sans-serif;
    color:#111111;
  "
>
  <div style="padding:30px 12px;">
    <div
      style="
        max-width:560px;
        margin:0 auto;
        background:#ffffff;
        border:1px solid #eeeeee;
        border-radius:18px;
        overflow:hidden;
      "
    >
      <div
        style="
          background:#111111;
          padding:32px 24px;
          text-align:center;
        "
      >
        <h1
          style="
            margin:0;
            color:#ffffff;
            font-size:28px;
            font-weight:900;
          "
        >
          BIGGER'S
          <span style="color:#ff3030;">YARD</span>
        </h1>

        <p
          style="
            margin:10px 0 0;
            font-size:11px;
            font-weight:700;
            letter-spacing:2px;
            color:#ffaaaa;
          "
        >
          CHRISTMAS RENDEZVOUS 2026
        </p>
      </div>

      <div style="padding:34px 27px;">
        <p
          style="
            margin:0 0 10px;
            color:#ff0000;
            font-weight:800;
            font-size:12px;
            letter-spacing:2px;
          "
        >
          YOU'RE INVITED
        </p>

        <h2
          style="
            margin:0 0 18px;
            font-size:27px;
            line-height:1.2;
            color:#111111;
          "
        >
          Welcome to the Yard!
        </h2>

        <p
          style="
            font-size:15px;
            line-height:1.8;
            color:#444444;
          "
        >
          Hello ${name},
        </p>

        <p
          style="
            font-size:15px;
            line-height:1.8;
            color:#444444;
          "
        >
          Your physical ticket for Bigger's Yard
          Christmas 2026 has been registered.
        </p>

        <p
          style="
            font-size:15px;
            line-height:1.8;
            color:#444444;
          "
        >
          We have created your guest account.
          Your next step is to choose a password.
        </p>

        <div
          style="
            background:#fff4f4;
            border:1px solid #ffe0e0;
            border-radius:12px;
            padding:18px;
            margin:24px 0;
          "
        >
          <p
            style="
              margin:0 0 9px;
              font-size:13px;
              color:#555555;
            "
          >
            <strong>Nickname:</strong> ${nick}
          </p>

          <p
            style="
              margin:0 0 9px;
              font-size:13px;
              color:#555555;
            "
          >
            <strong>Date:</strong>
            Friday, December 25, 2026
          </p>

          <p
            style="
              margin:0;
              font-size:13px;
              color:#555555;
            "
          >
            <strong>Location:</strong>
            Makurdi, Benue State
          </p>
        </div>

        <p
          style="
            font-size:15px;
            line-height:1.8;
            color:#444444;
          "
        >
          Click the red button below to set
          your password and activate your account.
        </p>

        <table
          role="presentation"
          cellpadding="0"
          cellspacing="0"
          border="0"
          align="center"
          style="margin:28px auto;"
        >
          <tr>
            <td
              align="center"
              bgcolor="#ff0000"
              style="border-radius:50px;"
            >
              <a
                href="${link}"
                style="
                  display:inline-block;
                  padding:17px 32px;
                  background:#ff0000;
                  color:#ffffff;
                  text-decoration:none;
                  font-size:15px;
                  font-weight:800;
                  border-radius:50px;
                "
              >
                Set My Password
              </a>
            </td>
          </tr>
        </table>

        <p
          style="
            font-size:13px;
            line-height:1.8;
            color:#777777;
            text-align:center;
          "
        >
          After setting your password,
          log in with your email address to
          view your QR ticket and guest details.
        </p>

        <p
          style="
            margin-top:28px;
            font-size:12px;
            line-height:1.7;
            color:#888888;
          "
        >
          If you did not buy a Bigger's Yard ticket,
          contact the event organizers.
          Do not share this invitation.
        </p>
      </div>

      <div
        style="
          background:#fafafa;
          padding:22px;
          text-align:center;
          border-top:1px solid #eeeeee;
        "
      >
        <p
          style="
            margin:0;
            font-size:12px;
            font-weight:800;
            color:#111111;
          "
        >
          GOOD PEOPLE. GREAT MEMORIES.
        </p>

        <p
          style="
            margin:9px 0 0;
            font-size:11px;
            color:#999999;
          "
        >
          Bigger's Yard Christmas Rendezvous 2026
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [email],
        subject:
          "Bigger's Yard 2026 — Set Up Your Guest Account",
        html,
      }),
      cache: "no-store",
    }
  );

  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result?.id) {
    console.error(
      "[PHYSICAL] Resend invitation:",
      result
    );

    throw new Error(
      "Invitation email was not accepted."
    );
  }
}

// ==========================================
// REGISTER PHYSICAL GUEST
// ==========================================

export async function POST(request: Request) {
  try {
    // STEP 1: Check officer permissions.
    const officer = await officerSession([
      "verification",
      "registration",
      "super_admin",
    ]);

    if (!officer) {
      return reply(
        {
          error:
            "Officer session is missing or you do not have permission to register physical tickets.",
        },
        403
      );
    }

    // STEP 2: Read the registration form.
    const body = await request
      .json()
      .catch(() => null);

    const serial = String(
      body?.serial ?? ""
    )
      .trim()
      .toUpperCase();

    const fullName = String(
      body?.fullName ?? ""
    ).trim();

    const email = String(
      body?.email ?? ""
    )
      .trim()
      .toLowerCase();

    const phone = String(
      body?.phone ?? ""
    ).trim();


const nickname = String(
  body?.nickname ?? ""
)
  .trim()
  .replace(/\s+/g, " ")
  .toLowerCase();


    const instagram = String(
      body?.instagram ?? ""
    )
      .trim()
      .replace(/^@/, "")
      .toLowerCase();

    const confirmedPayment =
      body?.confirmedPayment === true;

    // STEP 3: Validate ticket serial.
    if (!/^BY\d{3,}$/.test(serial)) {
      return reply(
        {
          error:
            "Enter a valid physical ticket serial, such as BY101.",
        },
        400
      );
    }

    // Validate name.
    if (
      fullName.length < 2 ||
      fullName.length > 120
    ) {
      return reply(
        {
          error: "Enter the guest's full name.",
        },
        400
      );
    }

    // Validate email.
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return reply(
        {
          error:
            "Enter a valid guest email address.",
        },
        400
      );
    }

    // Validate phone.
    if (
      phone.length > 30 ||
      (phone && !/^[+\d\s()-]+$/.test(phone))
    ) {
      return reply(
        {
          error:
            "Enter a valid phone number.",
        },
        400
      );
    }

// Validate nickname. Spaces are allowed.
if (
  nickname.length < 3 ||
  nickname.length > 30 ||
  !/^[a-z0-9_.]+(?: [a-z0-9_.]+)*$/.test(nickname)
) {
  return reply(
    {
      error:
        "Nickname must contain 3–30 characters. Letters, numbers, spaces, underscores, and periods are allowed.",
    },
    400
  );
}


    // Validate optional Instagram handle.
    if (
      instagram &&
      !/^[a-z0-9._]{1,30}$/.test(instagram)
    ) {
      return reply(
        {
          error:
            "Enter a valid Instagram handle or leave it empty.",
        },
        400
      );
    }

    if (!confirmedPayment) {
      return reply(
        {
          error:
            "Confirm that payment was collected and the printed ticket was checked.",
        },
        400
      );
    }

    // STEP 4: Check physical ticket price.
    const priceNaira = Number(
      process.env.PHYSICAL_TICKET_PRICE_NGN
    );

    if (
      !Number.isSafeInteger(priceNaira) ||
      priceNaira <= 0 ||
      !Number.isSafeInteger(priceNaira * 100)
    ) {
      return reply(
        {
          error:
            "Physical ticket price is not configured.",
        },
        503
      );
    }

    // STEP 5: Check email and website configuration.
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL;

    if (
      !siteUrl ||
      !process.env.RESEND_API_KEY ||
      !process.env.PHYSICAL_INVITE_FROM
    ) {
      return reply(
        {
          error:
            "Website URL or invitation email is not configured.",
        },
        503
      );
    }

    let activationPageUrl: string;

    try {
      const parsedSite = new URL(siteUrl);

      const secure =
        parsedSite.protocol === "https:";

      const local =
        parsedSite.protocol === "http:" &&
        [
          "localhost",
          "127.0.0.1",
        ].includes(parsedSite.hostname);

      if (!secure && !local) {
        throw new Error(
          "HTTPS is required for public invitation links."
        );
      }

      activationPageUrl = new URL(
        "/auth/activate",
        parsedSite
      ).toString();
    } catch {
      return reply(
        {
          error:
            "NEXT_PUBLIC_SITE_URL must contain a valid website address.",
        },
        503
      );
    }

    const db = adminClient();

    // STEP 6: Confirm serial exists.
    const {
      data: inventory,
      error: inventoryError,
    } = await db
      .from("by_physical_inventory")
      .select("serial,state")
      .eq("event_code", EVENT_CODE)
      .eq("serial", serial)
      .maybeSingle();

    if (inventoryError) {
      console.error(
        "[PHYSICAL] Inventory:",
        inventoryError
      );

      return reply(
        {
          error:
            "Could not check physical ticket inventory.",
        },
        500
      );
    }

    if (!inventory) {
      return reply(
        {
          error:
            "This ticket serial does not exist in the inventory.",
        },
        404
      );
    }

    if (
      inventory.state !== "available"
    ) {
      return reply(
        {
          error:
            "This physical ticket has already been registered or is unavailable.",
        },
        409
      );
    }

    // STEP 7: Create a secure invitation link.
    //
    // This creates the invited Auth user.
    // It does not send the invitation email.
    //
    // We use the guest's nickname as the
    // username metadata value for compatibility
    // with the existing profiles table.
    const {
      data: invitation,
      error: inviteError,
    } = await db.auth.admin.generateLink({
      type: "invite",
      email,
      options: {
        redirectTo: activationPageUrl,
        data: {
          username: nickname,
          nickname,
          full_name: fullName,
          whatsapp: phone,
          instagram,
          registration_source: "physical",
        },
      },
    });

    const guestId =
      invitation?.user?.id;

    const activationLink =
      invitation?.properties?.action_link;

    if (
      inviteError ||
      !guestId ||
      !activationLink
    ) {
      console.error(
        "[PHYSICAL] Invitation preparation:",
        inviteError
      );

      return reply(
        {
          error:
            "Could not prepare the guest account. If this email already has an account, contact the administrator.",
        },
        409
      );
    }

    // STEP 8: Register the physical ticket.
    //
    // This SQL function:
    // - records the physical sale
    // - creates the QR ticket
    // - marks the serial as redeemed
    // - records the officer
    //
    // These database changes run together
    // within one PostgreSQL transaction.
    const {
      data: issued,
      error: issueError,
    } = await db.rpc(
      "by_register_physical_serial",
      {
        p_staff: officer.id,
        p_guest: guestId,
        p_serial: serial,
        p_name: fullName,
        p_phone: phone,
        p_amount_kobo: priceNaira * 100,
      }
    );

    if (issueError) {
      console.error(
        "[PHYSICAL] Registration RPC:",
        issueError
      );

      // The invitation has not been emailed.
      // Keep the Auth user for administrator review.
      // Do not delete the user automatically.
      return reply(
        {
          error:
            "Ticket registration failed. No invitation email was sent. Contact the administrator before retrying this guest.",
        },
        500
      );
    }

    const ticket = Array.isArray(issued)
      ? issued[0]
      : issued;

    if (
      !ticket?.ticket_id ||
      !ticket?.ticket_token
    ) {
      console.error(
        "[PHYSICAL] Invalid ticket result:",
        ticket
      );

      return reply(
        {
          error:
            "Ticket registration returned an unexpected result. Contact the administrator. Do not register this serial again.",
        },
        500
      );
    }

    // STEP 9: Send the red-button invitation email.
    let invitationEmailAccepted = false;

    try {
      await sendActivationEmail({
        email,
        fullName,
        nickname,
        activationLink,
      });

      invitationEmailAccepted = true;
    } catch (emailError) {
      console.error(
        "[PHYSICAL] Invitation email:",
        emailError
      );
    }

    // STEP 10: Send the QR ticket email.
    let ticketEmailAccepted = false;

    try {
      await sendTicketEmail(
        String(ticket.ticket_id),
        String(ticket.ticket_token),
        email
      );

      ticketEmailAccepted = true;
    } catch (emailError) {
      console.error(
        "[PHYSICAL] QR ticket email:",
        emailError
      );
    }

    // STEP 11: Return registration status.
    return reply({
      ok: true,
      serial,
      ticketId: ticket.ticket_id,
      invitationEmailAccepted,
      ticketEmailAccepted,

      message:
        invitationEmailAccepted &&
        ticketEmailAccepted
          ? "Physical ticket registered. The password invitation and QR ticket emails were accepted for delivery."
          : "Physical ticket registered successfully, but one or more emails could not be sent. Contact the administrator to check email delivery. Do not register this serial again.",
    });
  } catch (error) {
    console.error(
      "[PHYSICAL] Unexpected error:",
      error
    );

    return reply(
      {
        error:
          "Physical registration failed. Contact the administrator before retrying the serial.",
      },
      500
    );
  }
}
