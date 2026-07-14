"use server";

import cloudinary from "@/lib/cloudinary";

type UploadResult =
  | { success: true; urls: string[] }
  | { success: false; error: string };

export async function uploadImages(files: File[]): Promise<UploadResult> {
  try {
    const uploadPromises = files.map(async (file) => {
      const bytes = await file.arrayBuffer();

      const buffer = Buffer.from(bytes);

      return new Promise<string>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "drivex/cars",
          },

          (error, result) => {
            if (error) reject(error);
            else resolve(result!.secure_url);
          },
        );

        stream.end(buffer);
      });
    });

    const imageUrls = await Promise.all(uploadPromises);

    return {
      success: true,

      urls: imageUrls,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,

      error: "Upload failed",
    };
  }
}
