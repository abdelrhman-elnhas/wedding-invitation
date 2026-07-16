import { NextResponse } from "next/server";
import { listGuestNotes } from "@/lib/db";

export async function GET() {
  const notes = await listGuestNotes();
  return NextResponse.json({ notes });
}
