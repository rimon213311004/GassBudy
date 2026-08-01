import type { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth";
import { uploadImage, deleteImage } from "@/lib/cloudinary";
import { ok, fail } from "@/lib/api";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"];

// POST /api/upload   FormData: file (1..n), folder?
export async function POST(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    const form = await req.formData();
    const folder = (form.get("folder") as string) || "misc";
    const files = form.getAll("file").filter((f): f is File => f instanceof File);

    if (!files.length) return fail("No file provided");

    for (const file of files) {
      if (!ALLOWED.includes(file.type)) {
        return fail(`Unsupported file type: ${file.type || "unknown"}`);
      }
      if (file.size > MAX_BYTES) {
        return fail(`"${file.name}" is larger than 8 MB`);
      }
    }

    const uploaded = await Promise.all(files.map((f) => uploadImage(f, folder)));
    return ok({ images: uploaded }, 201);
  } catch (err) {
    console.error("[upload POST]", err);
    return fail("Upload failed", 500);
  }
}

// DELETE /api/upload?publicId=...
export async function DELETE(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  const publicId = req.nextUrl.searchParams.get("publicId");
  if (!publicId) return fail("publicId is required");

  await deleteImage(publicId);
  return ok({ deleted: true });
}
