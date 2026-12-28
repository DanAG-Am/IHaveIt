// lib/runTryOn.ts

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

// Types for the result
export interface TryOnResult {
  imageUrl: string;
  latencyMs: number;
}
export interface TryOnError {
  error: string;
}

// Environment variables (ensure they are defined on the server side only)
const CLOTHYS_API_KEY = process.env.CLOTHYS_API_KEY;
if (!CLOTHYS_API_KEY) {
  console.warn("CLOTHYS_API_KEY is not set – mock API will be used.");
}

// Supabase client – assumes SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Supabase environment variables are missing.");
}
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Helper to generate a deterministic cache key
function makeCacheKey(personImageId: string, garmentImageId: string): string {
  return `${personImageId}-${garmentImageId}`;
}

// Mock Clothys API – simulates latency and returns a placeholder image URL
async function mockClothysApi(
  personImageId: string,
  garmentImageId: string
): Promise<TryOnResult> {
  const start = Date.now();
  // Simulate network latency (100‑300 ms)
  const latency = 100 + Math.floor(Math.random() * 200);
  await new Promise((res) => setTimeout(res, latency));
  // Dummy image – in a real implementation this would be the generated try‑on URL
  const imageUrl = `https://via.placeholder.com/400x600?text=TryOn+${personImageId}+${garmentImageId}`;
  return { imageUrl, latencyMs: Date.now() - start };
}

// Zod schema for the request payload – used for internal validation
const tryOnRequestSchema = z.object({
  personImageId: z.string().min(1),
  garmentImageId: z.string().min(1),
});

/**
 * Core wrapper used by the API route and any future server‑side consumers.
 *
 * Steps:
 * 1. Validate input.
 * 2. Enforce per‑user daily quota (100 try‑ons per user per day).
 * 3. Look for a cached result in `tryon_cache`.
 * 4. If cached, return it.
 * 5. Otherwise call the (mock) Clothys API.
 * 6. Store the result in the cache and increment usage.
 * 7. Return the result.
 */
export async function runTryOn(
  personImageId: string,
  garmentImageId: string,
  // optional user identifier for quota tracking – callers should pass the authenticated user ID
  userId?: string
): Promise<TryOnResult | TryOnError> {
  // 1️⃣ Validate input
  const parseResult = tryOnRequestSchema.safeParse({ personImageId, garmentImageId });
  if (!parseResult.success) {
    return { error: "Invalid request payload" };
  }

  // 2️⃣ Daily quota (if a userId is provided)
  if (userId) {
    const today = new Date().toISOString().split("T")[0]; // YYYY‑MM‑DD
    const { data: usage, error: usageErr } = await supabase
      .from("tryon_usage")
      .select("count")
      .eq("user_id", userId)
      .eq("date", today)
      .single();
    if (usageErr && usageErr.code !== "PGRST116") {
      // Unexpected error
      console.error("Supabase usage lookup error", usageErr);
      return { error: "Internal server error" };
    }
    const used = usage?.count ?? 0;
    if (used >= 100) {
      return { error: "Daily try‑on quota exceeded" };
    }
    // Increment usage – upsert pattern
    await supabase
      .from("tryon_usage")
      .upsert({ user_id: userId, date: today, count: used + 1 }, { onConflict: "user_id,date" });
  }

  // 3️⃣ Cache lookup
  const cacheKey = makeCacheKey(personImageId, garmentImageId);
  const { data: cached, error: cacheErr } = await supabase
    .from("tryon_cache")
    .select("image_url, latency_ms")
    .eq("key", cacheKey)
    .single();

  if (cacheErr && cacheErr.code !== "PGRST116") {
    console.error("Supabase cache lookup error", cacheErr);
    return { error: "Internal server error" };
  }

  if (cached) {
    // 4️⃣ Return cached result
    return { imageUrl: cached.image_url, latencyMs: cached.latency_ms };
  }

  // 5️⃣ Call mock Clothys API
  const apiResult = await mockClothysApi(personImageId, garmentImageId);

  // 6️⃣ Store in cache
  const { error: insertErr } = await supabase
    .from("tryon_cache")
    .insert({ key: cacheKey, image_url: apiResult.imageUrl, latency_ms: apiResult.latencyMs })
    .single();
  if (insertErr) {
    console.warn("Failed to insert cache entry", insertErr);
    // Not fatal – we still have a valid result to return
  }

  // 7️⃣ Return result
  return apiResult;
}
