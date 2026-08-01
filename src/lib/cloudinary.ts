import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || "gasbuddy";

export type UploadedImage = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
};

/** Upload a browser File (from FormData) straight to Cloudinary. */
export async function uploadImage(
  file: File,
  subfolder = "misc"
): Promise<UploadedImage> {
  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<Record<string, unknown>>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: `${CLOUDINARY_FOLDER}/${subfolder}`,
          resource_type: "image",
          overwrite: false,
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, uploaded) => {
          if (error) return reject(error);
          if (!uploaded) return reject(new Error("Cloudinary returned no result"));
          resolve(uploaded as unknown as Record<string, unknown>);
        }
      )
      .end(buffer);
  });

  return {
    url: result.secure_url as string,
    publicId: result.public_id as string,
    width: result.width as number,
    height: result.height as number,
    format: result.format as string,
    bytes: result.bytes as number,
  };
}

/** Remove an asset by its public_id. Safe to call with a missing id. */
export async function deleteImage(publicId?: string | null) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // Deletion is best-effort — never block a DB write on it.
  }
}

export default cloudinary;
