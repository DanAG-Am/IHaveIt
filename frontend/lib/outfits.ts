export type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
  color: string;
};

export const SAMPLE_WARDROBE: WardrobeItem[] = [
  {
    id: "1",
    name: "White tee",
    category: "top",
    thumbnail: "/img/wardrobe/white-tee.jpg",
    color: "white",
  },
  {
    id: "2",
    name: "Dark straight‑leg jeans",
    category: "bottom",
    thumbnail: "/img/wardrobe/dark-jeans.jpg",
    color: "dark blue",
  },
  {
    id: "3",
    name: "Neutral trousers",
    category: "bottom",
    thumbnail: "/img/wardrobe/neutral-trousers.jpg",
    color: "beige",
  },
  {
    id: "4",
    name: "Light overshirt",
    category: "outer",
    thumbnail: "/img/wardrobe/light-overshirt.jpg",
    color: "light gray",
  },
  {
    id: "5",
    name: "Simple cardigan",
    category: "outer",
    thumbnail: "/img/wardrobe/cardigan.jpg",
    color: "navy",
  },
  {
    id: "6",
    name: "Clean low‑profile sneakers",
    category: "shoes",
    thumbnail: "/img/wardrobe/sneakers.jpg",
    color: "white",
  },
  {
    id: "7",
    name: "Ankle boots",
    category: "shoes",
    thumbnail: "/img/wardrobe/ankle-boots.jpg",
    color: "brown",
  },
  {
    id: "8",
    name: "Plain tote",
    category: "accessory",
    thumbnail: "/img/wardrobe/plain-tote.jpg",
    color: "black",
  },
];

export type OutfitTemplate = {
  name: string;
  description: string;
  slots: string[];
};

export const OUTFIT_TEMPLATES: OutfitTemplate[] = [
  {
    name: "Everyday",
    description: "A relaxed look for daily wear",
    slots: ["1", "2", "6"],
  },
  {
    name: "A little polished",
    description: "A polished look for work or dinner",
    slots: ["5", "3", "7"],
  },
  {
    name: "Layered",
    description: "An easy weather-ready combination",
    slots: ["4", "2", "6"],
  },
];
