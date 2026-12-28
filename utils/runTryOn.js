import { supabase } from './supabaseClient.js';

/**
 * Run a try‑on operation via the Clothys API, with caching.
 *
 * @param {string} personImageId - UUID of the user's full‑body photo (row in person_photos).
 * @param {string} garmentImageId - UUID of the product image (row in products).
 * @returns {Promise<Object>} Resolves to an object:
 *   { imageUrl, latencyMs, fromCache: boolean, error?: string }
 */
export async function runTryOn(personImageId, garmentImageId) {
  // 1️⃣ Look for a cached result first.
  const { data: cache, error: cacheErr } = await supabase
    .from('tryon_cache')
    .select('output_path, latency_ms')
    .eq('person_photo_id', personImageId)
    .eq('product_id', garmentImageId)
    .single();

  if (cacheErr && cacheErr.code !== 'PGRST116') {
    // Unexpected error querying the cache – log but continue to attempt the API call.
    console.error('Cache query error:', cacheErr);
  }

  if (cache) {
    return {
      imageUrl: cache.output_path,
      latencyMs: cache.latency_ms,
      fromCache: true,
    };
  }

  // 2️⃣ No cache – call the Clothys API.
  const clothysEndpoint = process.env.CLOTHSY_API_ENDPOINT || 'https://api.clothys.ai/v1/tryon';
  const apiKey = process.env.CLOTHSY_API_KEY;

  const payload = {
    person_image_id: personImageId,
    garment_image_id: garmentImageId,
  };

  const start = Date.now();
  let response;
  try {
    response = await fetch(clothysEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (networkErr) {
    console.error('Network error calling Clothys API:', networkErr);
    return { error: 'Network error while contacting try‑on service', fromCache: false };
  }

  const latencyMs = Date.now() - start;

  if (!response.ok) {
    const errText = await response.text();
    console.error('Clothys API error:', response.status, errText);
    return { error: `Clothys API returned ${response.status}`, latencyMs, fromCache: false };
  }

  let resultJson;
  try {
    resultJson = await response.json();
  } catch (parseErr) {
    console.error('Failed to parse Clothys response JSON:', parseErr);
    return { error: 'Invalid JSON from Clothys API', latencyMs, fromCache: false };
  }

  // Expected response shape – adjust according to actual docs.
  const imageUrl = resultJson.output_url || resultJson.image_url || resultJson.url;
  if (!imageUrl) {
    return { error: 'Clothys API did not return an image URL', latencyMs, fromCache: false };
  }

  // 3️⃣ Store the result in the cache table.
  const { error: insertErr } = await supabase.from('tryon_cache').insert({
    person_photo_id: personImageId,
    product_id: garmentImageId,
    output_path: imageUrl,
    latency_ms: latencyMs,
  });

  if (insertErr) {
    console.error('Failed to insert try‑on cache entry:', insertErr);
    // Continue – we still have a usable result.
  }

  return { imageUrl, latencyMs, fromCache: false };
}
