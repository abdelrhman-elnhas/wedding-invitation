import { z } from "zod";

export const noteSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(80, "Name is too long"),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message")
    .max(600, "Message is too long (max 600 characters)"),
  // Honeypot field — real visitors never fill this in; bots often do.
  website: z.string().max(0, "Spam detected").optional().default(""),
});

export type NoteInput = z.infer<typeof noteSchema>;

export const photoUploadNameSchema = z
  .string()
  .trim()
  .min(1, "Please enter your name")
  .max(80, "Name is too long");

export const MAX_PHOTO_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
export const MAX_PHOTOS_PER_REQUEST = 5;

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
});
