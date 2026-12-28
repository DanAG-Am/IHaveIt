import { runTryOn } from '../../../utils/runTryOn.js';
import { supabase } from '../../../utils/supabaseClient.js';
import { determineVerdict } from '../../../utils/duplicateDetection.js';

/**
 * Next.js API route handling a try‑on request.
 * Expected POST body: { personImageId: string, garmentImageId: string }
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST' });
  }

  const { personImageId, garmentImageId } = req.body || {};
  if (!personImageId || !garmentImageId) {
    return res.status(400).json({ error: 'Missing personImageId or garmentImageId' });
  }

  // 1️⃣ Run the try‑on (cached or fresh)
  const tryOnResult = await runTryOn(personImageId, garmentImageId);
  if (tryOnResult.error) {
    return res.status(502).json({ error: tryOnResult.error, latencyMs: tryOnResult.latencyMs });
  }

  // 2️⃣ Pull garment and closet data needed for duplicate detection.
  // Fetch the garment record.
  const { data: garment, error: garmentErr } = await supabase
    .from('products')
    .select('id, category, color, embedding')
    .eq('id', garmentImageId)
    .single();

  if (garmentErr) {
    console.error('Failed to fetch garment:', garmentErr);
    return res.status(500).json({ error: 'Unable to retrieve garment data' });
  }

  // Fetch the user's closet items.
  const { data: userPhotos, error: userErr } = await supabase
    .from('person_photos')
    .select('user_id')
    .eq('id', personImageId)
    .single();

  if (userErr) {
    console.error('Failed to get user from person photo:', userErr);
    return res.status(500).json({ error: 'Unable to determine user for closet lookup' });
  }

  const userId = userPhotos.user_id;
  const { data: closetItems, error: closetErr } = await supabase
    .from('closet_items')
    .select('id, category, color, embedding')
    .eq('user_id', userId);

  if (closetErr) {
    console.error('Failed to fetch closet items:', closetErr);
    return res.status(500).json({ error: 'Unable to retrieve closet items' });
  }

  // 3️⃣ Determine verdict using duplicate detection.
  const verdictResult = determineVerdict(garment, closetItems);

  // 4️⃣ Return response.
  return res.status(200).json({
    imageUrl: tryOnResult.imageUrl,
    latencyMs: tryOnResult.latencyMs,
    fromCache: tryOnResult.fromCache,
    verdict: verdictResult.verdict,
    reason: verdictResult.reason,
    matchedItems: verdictResult.matchedItems,
  });
}
