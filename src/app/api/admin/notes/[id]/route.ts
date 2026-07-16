import { NextRequest, NextResponse } from "next/server";
import { deleteGuestNote } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deleteGuestNote(id);
  return NextResponse.json({ success: true });
}
