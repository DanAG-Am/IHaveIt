// Duplicate detection configuration
// Adjust these values to tune the detection logic without changing code.

export const DUPLICATE_SIMILARITY_THRESHOLD = 0.85; // Cosine similarity >= this => duplicate
export const MATCH_SIMILARITY_THRESHOLD = 0.65; // Similarity >= this counts as a match for pairing
export const COLOR_DISTANCE_THRESHOLD = 50; // Euclidean distance in RGB space; lower = stricter color match

// Complementary category mapping (garment category => array of closet categories it can pair with)
export const COMPLEMENTARY_CATEGORIES = {
  top: ['bottom', 'shoes'],
  bottom: ['top', 'shoes'],
  outerwear: ['top', 'bottom', 'shoes'],
  shoes: ['top', 'bottom'],
};
