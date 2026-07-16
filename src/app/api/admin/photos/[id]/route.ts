import { NextRequest, NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { getGuestPhotoById, deleteGuestPhoto } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photo = await getGuestPhotoById(id);
  if (photo) {
    // photo.file_path holds the full Blob URL returned when it was uploaded.
    await del(photo.file_path).catch(() => null);
    await deleteGuestPhoto(id);
  }
  return NextResponse.json({ success: true });
}
