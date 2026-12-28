// pages/api/tryon.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

// Types for request and response
interface TryOnRequestBody {
  personImageId: string;
  garmentImageId: string;
}

interface TryOnResult {
  imageUrl: string;
  latencyMs: number;
}

interface ErrorResponse {
  error: string;
}

// Initialize Supabase client (expects SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env)
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

// Mocked Clothys API call – replace with real implementation later
async function callClothysApi(
  personImageId: string,
  garmentImageId: string
): Promise<TryOnResult> {
  // Simulate latency
  const start = Date.now();
  // Dummy image URL – in real case you would POST to the external service using CLOTHSY_API_KEY
  const dummyUrl = `https://dummy.clothys.com/tryon/${personImageId}-${garmentImageId}.png`;
  const latencyMs = Date.now() - start;
  return { imageUrl: dummyUrl, latencyMs };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TryOnResult | ErrorResponse>
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = req.body as Partial<TryOnRequestBody>;
  const { personImageId, garmentImageId } = body;

  if (!personImageId || !garmentImageId) {
    return res.status(400).json({ error: 'Missing required fields: personImageId, garmentImageId' });
  }

  // Load API key – server side only
  const clothysApiKey = process.env.CLOTHSY_API_KEY;
  if (!clothysApiKey) {
    return res.status(500).json({ error: 'CLOTHSY_API_KEY not configured' });
  }

  try {
    // Enforce daily budget (100 try‑ons per day)
    const today = new Date().toISOString().split('T')[0]; // YYYY‑MM‑DD
    const { data: usageData, error: usageError } = await supabase
      .from('tryon_usage')
      .select('count')
      .eq('date', today)
      .single();
    if (usageError && usageError.code !== 'PGRST116') {
      // PGRST116 = No rows found – treat as zero usage
      console.error('Supabase usage query error:', usageError);
      return res.status(500).json({ error: 'Failed to check usage' });
    }
    const currentCount = usageData?.count ?? 0;
    if (currentCount >= 100) {
      return res.status(429).json({ error: 'Daily try‑on budget exceeded' });
    }

    // Check cache
    const cacheKey = `${personImageId}:${garmentImageId}`;
    const { data: cacheData, error: cacheError } = await supabase
      .from('tryon_cache')
      .select('result')
      .eq('key', cacheKey)
      .single();
    if (cacheError && cacheError.code !== 'PGRST116') {
      console.error('Supabase cache query error:', cacheError);
      return res.status(500).json({ error: 'Failed to read cache' });
    }
    if (cacheData) {
      // Cache hit – return cached result without incrementing usage
      return res.status(200).json(cacheData.result);
    }

    // Cache miss – call the (mock) Clothys API
    const result = await callClothysApi(personImageId, garmentImageId);

    // Store result in cache
    const { error: insertCacheError } = await supabase
      .from('tryon_cache')
      .insert({ key: cacheKey, result });
    if (insertCacheError) {
      console.error('Failed to insert cache:', insertCacheError);
      // Continue – cache failure should not block response
    }

    // Increment usage count
    const { error: incError } = await supabase
      .from('tryon_usage')
      .upsert({ date: today, count: currentCount + 1 }, { onConflict: ['date'] });
    if (incError) {
      console.error('Failed to increment usage:', incError);
      // Continue – usage failure should not block response
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('Unexpected error in try‑on handler:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
