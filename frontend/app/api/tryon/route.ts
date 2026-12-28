import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { clothsyTryOn } from "@/lib/clothsy";

const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);
const cache = new Map<string, { imageUrl: string; requestId?: string; latencyMs: number }>();
let tryOnUsage = 0;

function userFacingError(error: unknown): string {
  if (error instanceof Error) {
    const providerError = error as Error & {
      code?: string;
      status?: number;
    };
    switch (providerError.code) {
      case "PERSON_PHOTO_REJECTED":
        return "Use a clear, front-facing photo of exactly one adult person.";
      case "GARMENT_REJECTED":
        return "Use a clear photo containing one garment that can be used for a try-on.";
      case "IMAGE_TOO_LARGE":
        return "Each image must be 4 MB or smaller.";
      case "UNSUPPORTED_IMAGE":
        return "Convert the image to JPEG or PNG.";
      case "INVALID_API_KEY":
        return "Clothsy rejected the API key. Check CLOTHSY_API_KEY and restart the app.";
      case "INSUFFICIENT_CREDITS":
        return "The Clothsy account has no remaining credits.";
      case "START_FAILED":
        return "Clothsy could not start this try-on. Check that the person photo is full-length and clear, and that the garment is one visible item.";
      case "UNAVAILABLE":
      case "INTERNAL_ERROR":
      case "RATE_LIMITED":
        return "Clothsy is temporarily unavailable or busy. Wait briefly and retry once.";
      default:
        if (error.message) return error.message;
    }
  }
  return "The try-on could not be completed.";
}

function userFacingStatus(error: unknown): number {
  if (error instanceof Error) {
    const code = (error as Error & { code?: string }).code;
    if (code === "PERSON_PHOTO_REJECTED" || code === "GARMENT_REJECTED") return 422;
    if (code === "INVALID_API_KEY") return 401;
    if (code === "INSUFFICIENT_CREDITS") return 402;
    if (code === "IMAGE_TOO_LARGE") return 413;
    if (code === "UNSUPPORTED_IMAGE") return 415;
  }
  return 502;
}

/**
 * Handles a multipart/form‑data POST containing the shopper photo and garment photo.
 * Returns the try‑on result (image URL and request ID) or an error JSON.
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData();

    // Attempt to retrieve the two image files. The UploadCard component names the inputs
    // "userPhoto" and "garmentPhoto", but we also accept generic names for robustness.
    const userFile =
      (form.get("userPhoto") as File) ??
      (form.get("user") as File) ??
      (form.get("file1") as File);
    const garmentFile =
      (form.get("garmentPhoto") as File) ??
      (form.get("garment") as File) ??
      (form.get("file2") as File);

    if (!(userFile instanceof File) || !(garmentFile instanceof File)) {
      return NextResponse.json(
        { error: "Both user and garment image files are required" },
        { status: 400 }
      );
    }
    if (
      !ALLOWED_TYPES.has(userFile.type) ||
      !ALLOWED_TYPES.has(garmentFile.type)
    ) {
      return NextResponse.json(
        { error: "Only JPEG or PNG images are supported." },
        { status: 400 }
      );
    }
    if (userFile.size > MAX_IMAGE_SIZE || garmentFile.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "Each image must be 4 MB or smaller." },
        { status: 413 }
      );
    }

    const userBuffer = Buffer.from(await userFile.arrayBuffer());
    const garmentBuffer = Buffer.from(await garmentFile.arrayBuffer());

    const cacheKey = createHash("sha256")
      .update(userBuffer)
      .update(":")
      .update(garmentBuffer)
      .digest("hex");
    const cached = cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ ...cached, cacheHit: true, latencyMs: 0 });
    }

    if (!process.env.CLOTHSY_API_KEY?.trim()) {
      const result = await clothsyTryOn(
        userBuffer,
        garmentBuffer,
        "Wardrobe try-on",
        userFile.type,
        garmentFile.type
      );
      return NextResponse.json({
        ...result,
        cacheHit: false,
        latencyMs: 0,
      });
    }

    if (tryOnUsage >= 100) {
      return NextResponse.json(
        { error: "The team has reached the 100 try-on budget. No additional API calls are allowed." },
        { status: 402 }
      );
    }

    const itemName = form.get("itemName");
    const startedAt = Date.now();
    const result = await clothsyTryOn(
      userBuffer,
      garmentBuffer,
      typeof itemName === "string" && itemName.trim()
        ? itemName
        : "Wardrobe try-on",
      userFile.type,
      garmentFile.type
    );
    const latencyMs = Date.now() - startedAt;
    tryOnUsage += 1;
    const response = { ...result, cacheHit: false, latencyMs };
    cache.set(cacheKey, response);
    return NextResponse.json(response);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: userFacingError(error) },
      { status: userFacingStatus(error) }
    );
  }
}
