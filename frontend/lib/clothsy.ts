import { Clothsy } from "clothsy-ai";

export type TryOnResult = {
  imageUrl: string;
  requestId?: string;
};

/**
 * Calls the Clothsy AI try‑on API.
 * If `CLOTHSY_API_KEY` is not set, returns a demo placeholder image.
 */
export async function clothsyTryOn(
  userPhoto: Buffer,
  garmentPhoto: Buffer,
  garmentTitle = "Wardrobe try-on",
  userMimeType = "image/jpeg",
  garmentMimeType = "image/jpeg"
): Promise<TryOnResult> {
  const apiKey = process.env.CLOTHSY_API_KEY?.trim();
  if (!apiKey) {
    return {
      imageUrl: "/img/person-full.jpg",
      requestId: "demo",
    };
  }
  const clothsy = new Clothsy({
    apiKey,
    timeoutMs: 70_000,
    maxRetries: 0,
  });

  const person = await clothsy.images.upload(userPhoto, {
    filename: userMimeType === "image/png" ? "person.png" : "person.jpg",
    contentType: userMimeType as "image/jpeg" | "image/png",
  });
  const garment = await clothsy.images.upload(garmentPhoto, {
    filename: garmentMimeType === "image/png" ? "garment.png" : "garment.jpg",
    contentType: garmentMimeType as "image/jpeg" | "image/png",
  });

  const tryon = await clothsy.tryons.run({
    person: { imageId: person.id },
    garment: { imageId: garment.id },
    title: garmentTitle.slice(0, 120),
    consent: true,
  });

  if (!tryon.resultUrl) {
    throw new Error("The try-on completed without a result image.");
  }

  return {
    imageUrl: tryon.resultUrl,
    requestId: tryon.id,
  };
}
