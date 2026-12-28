import { COMPLEMENTARY_CATEGORIES, COLOR_DISTANCE_THRESHOLD, DUPLICATE_SIMILARITY_THRESHOLD, MATCH_SIMILARITY_THRESHOLD } from '../config/duplicateDetectionConfig.js';

/**
 * Convert a HEX color string (e.g. "#ffcc00") to an RGB array [r,g,b].
 */
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Euclidean distance between two RGB colors.
 */
function colorDistance(hexA, hexB) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Cosine similarity between two numeric vectors.
 * Returns a value in [-1, 1]; we treat higher as more similar.
 */
function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Determine the verdict for a garment against a user's closet.
 *
 * @param {Object} garment - The product to try on. Expected fields:
 *   { id, category, color, embedding }
 * @param {Array<Object>} closetItems - Array of owned items with same fields.
 * @returns {Object} { verdict: 'Skip'|'Buy'|'Wait', reason: string, matchedItems: Array }
 */
export function determineVerdict(garment, closetItems) {
  // 1️⃣ Filter by complementary category
  const allowedCategories = COMPLEMENTARY_CATEGORIES[garment.category] || [];
  const categoryFiltered = closetItems.filter(item => allowedCategories.includes(item.category));

  // 2️⃣ Apply color distance filter
  const colorFiltered = categoryFiltered.filter(item =>
    colorDistance(garment.color, item.color) <= COLOR_DISTANCE_THRESHOLD
  );

  // 3️⃣ Compute similarity scores
  const scored = colorFiltered.map(item => {
    const sim = cosineSimilarity(garment.embedding, item.embedding);
    return { item, similarity: sim };
  });

  // 4️⃣ Check for duplicate (high similarity)
  const duplicate = scored.find(entry => entry.similarity >= DUPLICATE_SIMILARITY_THRESHOLD);
  if (duplicate) {
    return {
      verdict: 'Skip',
      reason: `Found near‑duplicate item (ID ${duplicate.item.id}) with similarity ${duplicate.similarity.toFixed(2)}`,
      matchedItems: [duplicate.item]
    };
  }

  // 5️⃣ Count items that are at least a moderate match
  const goodMatches = scored.filter(entry => entry.similarity >= MATCH_SIMILARITY_THRESHOLD);

  if (goodMatches.length >= 2) {
    return {
      verdict: 'Buy',
      reason: `Found ${goodMatches.length} complementary items with sufficient similarity.`,
      matchedItems: goodMatches.map(m => m.item)
    };
  }

  // 6️⃣ Otherwise, wait – suggest missing complement category
  const missingCategories = Object.keys(COMPLEMENTARY_CATEGORIES[garment.category] || []).filter(cat =>
    !closetItems.some(item => item.category === cat)
  );
  const suggestion = missingCategories.length ? `Consider adding ${missingCategories.join(', ')}` : 'No strong matches found';
  return {
    verdict: 'Wait',
    reason: suggestion,
    matchedItems: []
  };
}
