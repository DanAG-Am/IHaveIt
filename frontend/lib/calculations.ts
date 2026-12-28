export function calculateCostPerWear(price: number, expectedWears: number): number {
  if (expectedWears <= 0) {
    throw new Error("expectedWears must be > 0");
  }
  return price / expectedWears;
}

/**
 * Return a human‑readable label for a given outfit count.
 */
export function versatilityLabel(count: number): string {
  if (count <= 0) return "None";
  if (count === 1) return "1 outfit";
  return `${count} outfits`;
}
