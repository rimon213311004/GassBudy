"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export type UploadedImage = { url: string; publicId: string; alt?: string };

export default function ImageUploader({
  value,
  onChange,
  folder = "products",
  max = 8,
}: {
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  folder?: string;
  max?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;

    const room = max - value.length;
    if (room <= 0) {
      setError(`You can attach at most ${max} images.`);
      return;
    }

    setUploading(true);
    setError(null);

    const form = new FormData();
    form.append("folder", folder);
    Array.from(files)
      .slice(0, room)
      .forEach((file) => form.append("file", file));

    const res = await fetch("/api/upload", { method: "POST", body: form });
    const json = await res.json();

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";

    if (!res.ok) {
      setError(json.message || "Upload failed");
      return;
    }
    onChange([...value, ...json.data.images]);
  }

  async function remove(publicId: string) {
    onChange(value.filter((img) => img.publicId !== publicId));
    // Fire-and-forget: the DB record is already updated optimistically.
    fetch(`/api/upload?publicId=${encodeURIComponent(publicId)}`, {
      method: "DELETE",
    }).catch(() => {});
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((img) => (
          <div
            key={img.publicId}
            className="group relative aspect-square overflow-hidden rounded-lg border border-steel-200 bg-steel-100"
          >
            <Image
              src={img.url}
              alt={img.alt || ""}
              fill
              sizes="150px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => remove(img.publicId)}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white opacity-0 transition group-hover:opacity-100"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-steel-200 text-xs font-medium text-steel-500 transition hover:border-flame-500 hover:text-flame-600 disabled:opacity-50"
          >
            {uploading ? (
              <span>Uploading…</span>
            ) : (
              <>
                <span className="text-2xl leading-none">+</span>
                <span>Add image</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p className="mt-2 text-xs text-steel-500">
        JPG, PNG, WebP or AVIF · max 8 MB each · up to {max} images. Stored on Cloudinary.
      </p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
