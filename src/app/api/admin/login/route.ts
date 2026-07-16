import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { rateLimit } from "@/lib/rateLimit";
import { getClientIp, hashIp } from "@/lib/security";
import { createAdminSessionCookie } from "@/lib/session";
import { adminLoginSchema } from "@/lib/validation";

const LIMIT = 5; // strict — this guards the only privileged endpoint
const WINDOW = "15 m";

export async function POST(req: NextRequest) {
  const ip = await getClientIp();
  const ipHash = hashIp(ip);

  const { success, retryAfterMs } = await rateLimit("admin-login", ipHash, LIMIT, WINDOW);
  if (!success) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 400 });
  }
  const { username, password } = parsed.data;

  const expectedUsername = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUsername || !passwordHash) {
    console.error("ADMIN_USERNAME or ADMIN_PASSWORD_HASH not configured");
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  const validUsername = username === expectedUsername;
  const validPassword = await bcrypt.compare(password, passwordHash);

  if (!validUsername || !validPassword) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  await createAdminSessionCookie();
  return NextResponse.json({ success: true });
}
