import { neon } from "@neondatabase/serverless";
import { randomUUID } from "crypto";

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add a Postgres connection string (e.g. from Neon via the Vercel Marketplace) to your environment variables."
    );
  }
  return url;
}

// neon() returns a lightweight, HTTP-based query function — no persistent
// connection/pool to manage, which is what makes this safe to call from a
// serverless function on every request.
const sql = neon(getConnectionString());

// Every query below uses tagged-template parameters ("${value}"), which the
// Neon driver sends as bound parameters — never string concatenation — so
// there is no SQL injection surface here.

let schemaReady: Promise<void> | null = null;

/** Creates tables on first use if they don't exist yet — no manual migration step required. */
function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS guest_notes (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          message TEXT NOT NULL,
          ip_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS guest_photos (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          file_name TEXT NOT NULL,
          original_name TEXT NOT NULL,
          file_path TEXT NOT NULL,
          ip_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_guest_notes_created_at ON guest_notes (created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_guest_photos_created_at ON guest_photos (created_at DESC)`;
    })();
  }
  return schemaReady;
}

// ---------- Types ----------

export interface GuestNote {
  id: string;
  name: string;
  message: string;
  ip_hash: string;
  created_at: string;
}

export interface GuestPhoto {
  id: string;
  name: string;
  file_name: string;
  original_name: string;
  file_path: string;
  ip_hash: string;
  created_at: string;
}

// ---------- Guest notes ----------

export async function createGuestNote(input: {
  name: string;
  message: string;
  ipHash: string;
}): Promise<GuestNote> {
  await ensureSchema();
  const id = randomUUID();
  const rows = (await sql`
    INSERT INTO guest_notes (id, name, message, ip_hash)
    VALUES (${id}, ${input.name}, ${input.message}, ${input.ipHash})
    RETURNING *
  `) as GuestNote[];
  return rows[0];
}

export async function listGuestNotes(): Promise<GuestNote[]> {
  await ensureSchema();
  const rows = (await sql`SELECT * FROM guest_notes ORDER BY created_at DESC`) as GuestNote[];
  return rows;
}

export async function deleteGuestNote(id: string): Promise<void> {
  await ensureSchema();
  await sql`DELETE FROM guest_notes WHERE id = ${id}`;
}

// ---------- Guest photos ----------

export async function createGuestPhoto(input: {
  name: string;
  fileName: string;
  originalName: string;
  filePath: string;
  ipHash: string;
}): Promise<GuestPhoto> {
  await ensureSchema();
  const id = randomUUID();
  const rows = (await sql`
    INSERT INTO guest_photos (id, name, file_name, original_name, file_path, ip_hash)
    VALUES (${id}, ${input.name}, ${input.fileName}, ${input.originalName}, ${input.filePath}, ${input.ipHash})
    RETURNING *
  `) as GuestPhoto[];
  return rows[0];
}

export async function getGuestPhotoById(id: string): Promise<GuestPhoto | undefined> {
  await ensureSchema();
  const rows = (await sql`SELECT * FROM guest_photos WHERE id = ${id}`) as GuestPhoto[];
  return rows[0];
}

export async function listGuestPhotos(): Promise<GuestPhoto[]> {
  await ensureSchema();
  const rows = (await sql`SELECT * FROM guest_photos ORDER BY created_at DESC`) as GuestPhoto[];
  return rows;
}

export async function deleteGuestPhoto(id: string): Promise<void> {
  await ensureSchema();
  await sql`DELETE FROM guest_photos WHERE id = ${id}`;
}
