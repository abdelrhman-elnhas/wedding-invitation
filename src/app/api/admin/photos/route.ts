import { NextResponse } from "next/server";
import { listGuestPhotos } from "@/lib/db";

export async function GET() {
  const photos = await listGuestPhotos();
  return NextResponse.json({ photos });
}
