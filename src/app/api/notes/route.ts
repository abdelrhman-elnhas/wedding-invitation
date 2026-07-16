import { NextRequest, NextResponse } from "next/server";
import { createGuestNote } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { getClientIp, hashIp } from "@/lib/security";
import { noteSchema } from "@/lib/validation";

const LIMIT = 5; // max submissions
const WINDOW = "10 m"; // per 10 minutes

export async function POST(req: NextRequest) {
  try {
    const ip = await getClientIp();
    const ipHash = hashIp(ip);

    const { success, retryAfterMs } = await rateLimit("notes", ipHash, LIMIT, WINDOW);
    if (!success) {
      return NextResponse.json(
        { error: "You're submitting too fast. Please try again in a little while." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const parsed = noteSchema.safeParse(body);
    if (!parsed.success) {
      // If the honeypot field was filled in, pretend it succeeded so bots learn nothing.
      if (parsed.error.issues.some((i) => i.path[0] === "website")) {
        return NextResponse.json({ success: true }, { status: 201 });
      }
      const message = parsed.error.issues[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { name, message } = parsed.data;
    await createGuestNote({ name, message, ipHash });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/notes error", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
