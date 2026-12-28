import { supabase } from '../../../utils/supabaseClient.js';

/**
 * GET /api/ratings/summary – return aggregated analytics for try‑on usage.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed; use GET' });
  }

  // 1️⃣ Aggregate rating stats.
  const { data: ratingAgg, error: ratingErr } = await supabase
    .from('tryon_ratings')
    .select('avg(fit_rating), avg(color_rating), count')
    .single();

  if (ratingErr) {
    console.error('Failed to aggregate ratings:', ratingErr);
    return res.status(500).json({ error: 'Could not compute rating analytics' });
  }

  // 2️⃣ Average latency from the cache (overall try‑on latency).
  const { data: latencyAgg, error: latencyErr } = await supabase
    .from('tryon_cache')
    .select('avg(latency_ms)')
    .single();

  if (latencyErr) {
    console.error('Failed to aggregate latency:', latencyErr);
    return res.status(500).json({ error: 'Could not compute latency analytics' });
  }

  const response = {
    totalRatings: ratingAgg.count,
    averageFitRating: Number(ratingAgg.avg_fit_rating?.toFixed(2) ?? 0),
    averageColorRating: Number(ratingAgg.avg_color_rating?.toFixed(2) ?? 0),
    averageLatencyMs: Number(latencyAgg.avg_latency_ms?.toFixed(0) ?? 0),
  };

  return res.status(200).json(response);
}
