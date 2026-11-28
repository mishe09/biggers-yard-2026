
import { NextResponse } from "next/server";
import {
  adminClient,
  currentGuest,
} from "@/lib/yard/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GuestProfile = {
  username?: string | null;
  full_name?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  sex?: string | null;
  birth_month?: number | null;
  birth_day?: number | null;
  account_status?: string | null;
};

type Memorial = {
  id: string;
  loved_one_name: string;
  relationship: string | null;
  message: string | null;
  photo_path: string;
  review_status: string;
  created_at: string;
};

export async function GET() {
  // STEP 1: Check the user's login session.
  let guest;

  try {
    guest = await currentGuest();
  } catch (error) {
    console.error(
      "[PORTAL] Authentication error:",
      error
    );

    return NextResponse.json(
      {
        error: "Could not verify your login session.",
      },
      { status: 500 }
    );
  }

  if (!guest?.id || !guest.email) {
    return NextResponse.json(
      {
        error: "Please log in to access your portal.",
      },
      { status: 401 }
    );
  }

  // STEP 2: Read registration information.
  // Supabase Auth metadata is used as a fallback.
  const metadata = guest.user_metadata ?? {};

  let profile: GuestProfile | null = null;

  let memorials: Array<{
    id: string;
    loved_one_name: string;
    relationship: string | null;
    message: string | null;
    review_status: string;
    created_at: string;
    image_url: string | null;
  }> = [];

  // STEP 3: Connect to the database.
  // If this fails, the portal can still display
  // the user's authentication information.
  try {
    const db = adminClient();

    // Get the logged-in user's profile.
    const { data: savedProfile, error: profileError } =
      await db
        .from("profiles")
        .select(
          "username,full_name,whatsapp,instagram,sex,birth_month,birth_day,account_status"
        )
        .eq("id", guest.id)
        .maybeSingle();

    if (profileError) {
      console.error(
        "[PORTAL] Profile query failed:",
        profileError.message
      );
    } else {
      profile = savedProfile;
    }

    // Get only this guest's memorial submissions.
    // Missing memorial tables must not stop the portal.
    try {
      const {
        data: savedMemorials,
        error: memorialError,
      } = await db
        .from("by_memorials")
        .select(
          "id,loved_one_name,relationship,message,photo_path,review_status,created_at"
        )
        .eq("user_id", guest.id)
        .order("created_at", {
          ascending: false,
        });

      if (memorialError) {
        console.error(
          "[PORTAL] Memorial query failed:",
          memorialError.message
        );
      } else {
        const items =
          (savedMemorials ?? []) as Memorial[];

        memorials = await Promise.all(
          items.map(async (item) => {
            let imageUrl: string | null = null;

            if (item.photo_path) {
              try {
                const {
                  data: signed,
                  error: imageError,
                } = await db.storage
                  .from("by-memorial-photos")
                  .createSignedUrl(
                    item.photo_path,
                    300
                  );

                if (imageError) {
                  console.error(
                    "[PORTAL] Memorial image error:",
                    imageError.message
                  );
                } else {
                  imageUrl =
                    signed?.signedUrl ?? null;
                }
              } catch (error) {
                console.error(
                  "[PORTAL] Memorial photo unavailable:",
                  error
                );
              }
            }

            return {
              id: item.id,
              loved_one_name:
                item.loved_one_name,
              relationship:
                item.relationship,
              message: item.message,
              review_status:
                item.review_status,
              created_at: item.created_at,
              image_url: imageUrl,
            };
          })
        );
      }
    } catch (error) {
      console.error(
        "[PORTAL] Memorial loading error:",
        error
      );
    }
  } catch (error) {
    console.error(
      "[PORTAL] Database connection error:",
      error
    );
  }

  // STEP 4: Use saved profile values when available.
  // Otherwise, use the registration metadata.
  const savedName =
    profile?.full_name ??
    metadata.full_name;

  const fullName =
    typeof savedName === "string" &&
    savedName.trim()
      ? savedName.trim()
      : "Guest";

  // STEP 5: Return this guest's information.
  return NextResponse.json(
    {
      name: fullName,
      email: guest.email,

      profile: {
        username:
          profile?.username ??
          metadata.username ??
          "",

        whatsapp:
          profile?.whatsapp ??
          metadata.whatsapp ??
          "",

        instagram:
          profile?.instagram ??
          metadata.instagram ??
          "",

        sex:
          profile?.sex ??
          metadata.sex ??
          "",

        birth_month:
          profile?.birth_month ??
          metadata.birth_month ??
          null,

        birth_day:
          profile?.birth_day ??
          metadata.birth_day ??
          null,

        account_status:
          profile?.account_status ??
          "pending",
      },

      memorials,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
