"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Note {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

interface Photo {
  id: string;
  name: string;
  file_path: string;
  original_name: string;
  created_at: string;
}

type Tab = "notes" | "photos";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("notes");
  const [notes, setNotes] = useState<Note[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [notesRes, photosRes] = await Promise.all([
      fetch("/api/admin/notes"),
      fetch("/api/admin/photos"),
    ]);

    if (notesRes.status === 401 || photosRes.status === 401) {
      router.push("/admin/login");
      return;
    }

    const notesData = await notesRes.json();
    const photosData = await photosRes.json();
    setNotes(notesData.notes ?? []);
    setPhotos(photosData.photos ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    // Standard fetch-on-mount pattern; loadData sets state only after the
    // network response resolves, not synchronously within the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    await fetch(`/api/admin/notes/${id}`, { method: "DELETE" });
  }

  async function handleDeletePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/admin/photos/${id}`, { method: "DELETE" });
  }

  return (
    <div className="min-h-screen bg-ivory px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl text-ink">Admin dashboard</h1>
          <button
            onClick={handleLogout}
            className="border border-ink/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-ivory transition-colors"
          >
            Log out
          </button>
        </div>

        <div className="mt-8 flex gap-2 border-b border-ink/10">
          <button
            onClick={() => setTab("notes")}
            className={`px-4 py-2 text-sm uppercase tracking-widest ${
              tab === "notes" ? "border-b-2 border-gold text-ink" : "text-ink-light"
            }`}
          >
            Guestbook notes ({notes.length})
          </button>
          <button
            onClick={() => setTab("photos")}
            className={`px-4 py-2 text-sm uppercase tracking-widest ${
              tab === "photos" ? "border-b-2 border-gold text-ink" : "text-ink-light"
            }`}
          >
            Photos ({photos.length})
          </button>
        </div>

        {loading ? (
          <p className="mt-10 text-sm text-ink-light">Loading...</p>
        ) : tab === "notes" ? (
          <div className="mt-8 flex flex-col gap-4">
            {notes.length === 0 && <p className="text-sm text-ink-light">No notes yet.</p>}
            {notes.map((note) => (
              <div key={note.id} className="rounded-sm border border-ink/10 bg-white/50 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-lg text-ink">{note.name}</p>
                    <p className="mt-1 text-xs text-ink-light/70">
                      {new Date(note.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="shrink-0 text-xs uppercase tracking-widest text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-ink-light">{note.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {photos.length === 0 && <p className="text-sm text-ink-light">No photos yet.</p>}
            {photos.map((photo) => (
              <div key={photo.id} className="group relative overflow-hidden rounded-sm border border-ink/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.file_path} alt={`Uploaded by ${photo.name}`} className="h-40 w-full object-cover" />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="self-end text-xs uppercase tracking-widest text-red-300 hover:underline"
                  >
                    Delete
                  </button>
                  <div>
                    <p className="text-sm text-ivory">{photo.name}</p>
                    <p className="text-xs text-ivory/70">
                      {new Date(photo.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
