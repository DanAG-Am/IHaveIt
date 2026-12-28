import { supabase } from '../../../utils/supabaseClient.js';

/**
 * POST /api/rate – store a user rating for a try‑on result.
 * Expected body: { tryonCacheId: string, userId: string, fitRating: number, colorRating: number }
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST' });
  }

  const { tryonCacheId, userId, fitRating, colorRating } = req.body || {};

  if (!tryonCacheId || !userId || !fitRating || !colorRating) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Validate rating ranges (1‑5).
  if (
    fitRating < 1 || fitRating > 5 ||
    colorRating < 1 || colorRating > 5
  ) {
    return res.status(400).json({ error: 'Ratings must be integers between 1 and 5' });
  }

  const { error: insertErr } = await supabase.from('tryon_ratings').insert({
    tryon_cache_id: tryonCacheId,
    user_id: userId,
    fit_rating: fitRating,
    color_rating: colorRating,
  });

  if (insertErr) {
    console.error('Failed to insert rating:', insertErr);
    return res.status(500).json({ error: 'Could not store rating' });
  }

  return res.status(200).json({ message: 'Rating saved' });
}
