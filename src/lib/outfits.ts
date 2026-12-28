// src/lib/outfits.ts

// Type definitions for wardrobe items and outfit templates
export type WardrobeItem = {
  id: string;
  name: string;
  category: string; // e.g., "top", "bottom", "shoes", "accessory"
  imageUrl: string;
  color?: string;
  brand?: string;
};

export type OutfitTemplate = {
  id: string;
  name: string;
  // List of required categories for this template, in order of placement
  requiredCategories: string[]; // e.g., ["top", "bottom", "shoes"]
  // Optional description shown to the user
  description?: string;
};

// Sample wardrobe items – in a real app these would be fetched from Supabase
export const SAMPLE_WARDROBE: WardrobeItem[] = [
  {
    id: "w1",
    name: "Classic White Tee",
    category: "top",
    imageUrl: "/images/wardrobe/white_tee.png",
    color: "white",
  },
  {
    id: "w2",
    name: "Blue Denim Jeans",
    category: "bottom",
    imageUrl: "/images/wardrobe/denim_jeans.png",
    color: "blue",
  },
  {
    id: "w3",
    name: "Black Sneakers",
    category: "shoes",
    imageUrl: "/images/wardrobe/black_sneakers.png",
    color: "black",
  },
  // Add more items as needed for testing/demo
];

// Pre‑defined outfit templates used by the planner UI
export const OUTFIT_TEMPLATES: OutfitTemplate[] = [
  {
    id: "t1",
    name: "Casual Day",
    requiredCategories: ["top", "bottom", "shoes"],
    description: "A relaxed everyday look.",
  },
  {
    id: "t2",
    name: "Smart Casual",
    requiredCategories: ["top", "bottom", "shoes"],
    description: "Polished but comfortable.",
  },
  {
    id: "t3",
    name: "Athleisure",
    requiredCategories: ["top", "bottom", "shoes"],
    description: "Sporty style for the active day.",
  },
];
