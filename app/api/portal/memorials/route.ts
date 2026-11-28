import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { adminClient, currentGuest } from "@/lib/yard/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const guest = await currentGuest();
  if (!guest?.email) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  try {
    const form = await request.formData();
    const name = String(form.get("loved_one_name") || "").trim();
    const relationship = String(form.get("relationship") || "").trim();
    const message = String(form.get("message") || "").trim();
    const photo = form.get("photo");

    if (name.length < 2 || name.length > 120 || relationship.length > 80 || message.length > 1000) {
      return NextResponse.json({ error: "Please check the memorial details." }, { status: 400 });
    }
    if (!(photo instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size < 1 || photo.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Choose a JPG, PNG, or WebP image no larger than 5 MB." }, { status: 400 });
    }
    // Check the actual signature rather than relying only on a client-supplied MIME type.
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng = bytes.length >= 8 && bytes.slice(0, 8).every((byte, i) => byte === [137, 80, 78, 71, 13, 10, 26, 10][i]);
    const isWebp = bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
    if (!(photo.type === "image/jpeg" && isJpeg || photo.type === "image/png" && isPng || photo.type === "image/webp" && isWebp)) {
      return NextResponse.json({ error: "The selected file is not a valid image." }, { status: 400 });
    }

    const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
    const path = `${guest.id}/${randomUUID()}.${extension}`;
    const db = adminClient();
    const uploaded = await db.storage.from("by-memorial-photos").upload(path, bytes, { contentType: photo.type, upsert: false });
    if (uploaded.error) {
      console.error("Memorial storage error:", uploaded.error);
      return NextResponse.json({ error: "Photo upload failed. Check the private storage bucket." }, { status: 500 });
    }

    const { data, error } = await db.from("by_memorials").insert({
      user_id: guest.id, loved_one_name: name, relationship: relationship || null,
      message: message || null, photo_path: path, review_status: "pending",
    }).select("id,loved_one_name,relationship,message,review_status,created_at").single();

    if (error || !data) {
      await db.storage.from("by-memorial-photos").remove([path]);
      console.error("Memorial database error:", error);
      return NextResponse.json({ error: "Could not save the memorial." }, { status: 500 });
    }
    const signed = await db.storage.from("by-memorial-photos").createSignedUrl(path, 300);
    return NextResponse.json({ memorial: { ...data, image_url: signed.data?.signedUrl || null } }, { status: 201 });
  } catch (error) {
    console.error("Memorial submission error:", error);
    return NextResponse.json({ error: "Could not submit the memorial." }, { status: 500 });
  }
}
