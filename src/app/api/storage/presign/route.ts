import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPresignedUploadUrl } from "@/lib/storage";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const presignSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().min(1),
  fileSizeBytes: z.number().int().positive().max(MAX_FILE_SIZE_BYTES),
  folder: z.enum(["originals", "textures", "issues"]).default("originals"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = presignSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid upload request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { filename, contentType, folder } = parsed.data;
    if (!ALLOWED_MIME_TYPES.has(contentType.toLowerCase())) {
      return NextResponse.json(
        { error: "Unsupported format. Please upload JPEG, PNG, HEIC, or WebP." },
        { status: 400 }
      );
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

    const result = await createPresignedUploadUrl({
      key,
      contentType,
      expiresInSeconds: 900,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("[R2 presign] error:", err);
    return NextResponse.json(
      { error: "Unable to create upload URL" },
      { status: 500 }
    );
  }
}
