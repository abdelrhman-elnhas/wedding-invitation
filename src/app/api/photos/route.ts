import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { createGuestPhoto } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { getClientIp, hashIp, generateSafeFilename } from "@/lib/security";
import {
  photoUploadNameSchema,
  MAX_PHOTO_SIZE_BYTES,
  MAX_PHOTOS_PER_REQUEST,
} from "@/lib/validation";

const LIMIT = 3; // max upload submissions
const WINDOW = "15 m"; // per 15 minutes

export async function POST(req: NextRequest) {
  try {
    const ip = await getClientIp();
    const ipHash = hashIp(ip);

    const { success, retryAfterMs } = await rateLimit("photos", ipHash, LIMIT, WINDOW);
    if (!success) {
      return NextResponse.json(
        { error: "You're uploading too fast. Please try again in a little while." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
      );
    }

    const formData = await req.formData();

    const nameParsed = photoUploadNameSchema.safeParse(formData.get("name"));
    if (!nameParsed.success) {
      return NextResponse.json({ error: nameParsed.error.issues[0].message }, { status: 400 });
    }
    const name = nameParsed.data;

    // Honeypot
    const website = formData.get("website");
    if (typeof website === "string" && website.length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const files = formData.getAll("photos").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "Please choose at least one photo" }, { status: 400 });
    }
    if (files.length > MAX_PHOTOS_PER_REQUEST) {
      return NextResponse.json(
        { error: `You can upload at most ${MAX_PHOTOS_PER_REQUEST} photos at a time` },
        { status: 400 }
      );
    }
    for (const file of files) {
      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        return NextResponse.json({ error: `"${file.name}" is too large (max 8MB)` }, { status: 400 });
      }
      if (file.size === 0) {
        return NextResponse.json({ error: `"${file.name}" is empty` }, { status: 400 });
      }
    }

    let createdCount = 0;
    for (const file of files) {
      const safeFilename = generateSafeFilename(file.type);
      if (!safeFilename) {
        return NextResponse.json(
          { error: `"${file.name}" isn't a supported image type (jpg, png, webp, heic only)` },
          { status: 400 }
        );
      }

      // Uploads to Vercel Blob's storage — this is what makes photos survive
      // between requests on Vercel, where the function's local filesystem is
      // ephemeral. `addRandomSuffix` guarantees uniqueness even under
      // concurrent uploads; the returned `url` is what we store and later
      // render in <img>.
      const blob = await put(`uploads/${safeFilename}`, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type,
      });

      await createGuestPhoto({
        name,
        fileName: blob.pathname,
        originalName: file.name.slice(0, 200),
        filePath: blob.url,
        ipHash,
      });
      createdCount += 1;
    }

    return NextResponse.json({ success: true, count: createdCount }, { status: 201 });
  } catch (err) {
    console.error("POST /api/photos error", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
