export type WardrobeItem = {
  id: string;
  name: string;
  category: "top" | "bottom" | "dress" | "jumpsuit" | "outer" | "shoes" | "bag" | "accessory" | "activewear";
  thumbnail: string;
  color: string;
};

export const SAMPLE_WARDROBE: WardrobeItem[] = [
  // ── Tops ──────────────────────────────────────────────────────────────────
  { id: "1",  name: "White tee",               category: "top",       thumbnail: "/img/wardrobe/white-tee.jpg",       color: "white"  },
  { id: "9",  name: "Oxford shirt",            category: "top",       thumbnail: "/img/wardrobe/oxford-shirt.jpg",    color: "blue"   },
  { id: "10", name: "Ribbed turtleneck",        category: "top",       thumbnail: "/img/wardrobe/turtleneck.jpg",      color: "burgundy" },
  { id: "11", name: "Fleece sweatshirt",        category: "top",       thumbnail: "/img/wardrobe/sweatshirt.jpg",      color: "cream"  },
  { id: "12", name: "Knit polo",               category: "top",       thumbnail: "/img/wardrobe/polo.jpg",            color: "mustard" },
  { id: "13", name: "Sleeveless tank",          category: "top",       thumbnail: "/img/wardrobe/tank-top.jpg",        color: "black"  },
  { id: "14", name: "Wrap blouse",             category: "top",       thumbnail: "/img/wardrobe/wrap-blouse.jpg",     color: "lilac"  },
  { id: "15", name: "Cable-knit sweater",       category: "top",       thumbnail: "/img/wardrobe/cable-sweater.jpg",   color: "forest green" },
  { id: "16", name: "Striped long-sleeve tee",  category: "top",       thumbnail: "/img/wardrobe/striped-tee.jpg",     color: "navy"   },

  // ── Bottoms ───────────────────────────────────────────────────────────────
  { id: "2",  name: "Dark straight-leg jeans",  category: "bottom",    thumbnail: "/img/wardrobe/dark-jeans.jpg",      color: "dark blue" },
  { id: "3",  name: "Neutral trousers",         category: "bottom",    thumbnail: "/img/wardrobe/neutral-trousers.jpg",color: "beige"  },
  { id: "17", name: "Charcoal straight jeans",  category: "bottom",    thumbnail: "/img/wardrobe/straight-jeans.jpg",  color: "charcoal" },
  { id: "18", name: "Wide-leg trousers",        category: "bottom",    thumbnail: "/img/wardrobe/wide-trousers.jpg",   color: "olive"  },
  { id: "19", name: "Denim shorts",             category: "bottom",    thumbnail: "/img/wardrobe/denim-shorts.jpg",    color: "light blue" },
  { id: "20", name: "Pleated midi skirt",       category: "bottom",    thumbnail: "/img/wardrobe/midi-skirt.jpg",      color: "navy"   },
  { id: "21", name: "Camel chinos",             category: "bottom",    thumbnail: "/img/wardrobe/chinos.jpg",          color: "camel"  },
  { id: "22", name: "Black leggings",           category: "bottom",    thumbnail: "/img/wardrobe/leggings.jpg",        color: "black"  },
  { id: "23", name: "Cargo pants",             category: "bottom",    thumbnail: "/img/wardrobe/cargo-pants.jpg",     color: "rust"   },
  { id: "24", name: "Joggers",                 category: "bottom",    thumbnail: "/img/wardrobe/joggers.jpg",         color: "gray"   },

  // ── Outerwear ─────────────────────────────────────────────────────────────
  { id: "4",  name: "Light overshirt",          category: "outer",     thumbnail: "/img/wardrobe/light-overshirt.jpg", color: "light gray" },
  { id: "5",  name: "Simple cardigan",          category: "outer",     thumbnail: "/img/wardrobe/cardigan.jpg",        color: "navy"   },
  { id: "25", name: "Trench coat",             category: "outer",     thumbnail: "/img/wardrobe/trench-coat.jpg",     color: "khaki"  },
  { id: "26", name: "Tailored blazer",          category: "outer",     thumbnail: "/img/wardrobe/blazer.jpg",          color: "navy"   },
  { id: "27", name: "Wool coat",               category: "outer",     thumbnail: "/img/wardrobe/wool-coat.jpg",       color: "camel"  },
  { id: "28", name: "Denim jacket",            category: "outer",     thumbnail: "/img/wardrobe/denim-jacket.jpg",    color: "blue"   },
  { id: "29", name: "Quilted vest",            category: "outer",     thumbnail: "/img/wardrobe/quilted-vest.jpg",    color: "black"  },
  { id: "30", name: "Rain jacket",             category: "outer",     thumbnail: "/img/wardrobe/rain-jacket.jpg",     color: "sage"   },

  // ── Shoes ─────────────────────────────────────────────────────────────────
  { id: "6",  name: "Low-profile sneakers",     category: "shoes",     thumbnail: "/img/wardrobe/sneakers.jpg",        color: "white"  },
  { id: "7",  name: "Ankle boots",             category: "shoes",     thumbnail: "/img/wardrobe/ankle-boots.jpg",     color: "brown"  },
  { id: "31", name: "Canvas sneakers",          category: "shoes",     thumbnail: "/img/wardrobe/canvas-sneakers.jpg", color: "white"  },
  { id: "32", name: "Black ankle boots",        category: "shoes",     thumbnail: "/img/wardrobe/black-boots.jpg",     color: "black"  },
  { id: "33", name: "Loafers",                 category: "shoes",     thumbnail: "/img/wardrobe/loafers.jpg",         color: "burgundy" },
  { id: "34", name: "Running shoes",           category: "shoes",     thumbnail: "/img/wardrobe/running-shoes.jpg",   color: "gray"   },
  { id: "35", name: "Leather sandals",          category: "shoes",     thumbnail: "/img/wardrobe/sandals.jpg",         color: "tan"    },
  { id: "36", name: "High-top sneakers",        category: "shoes",     thumbnail: "/img/wardrobe/high-tops.jpg",       color: "navy"   },
  { id: "37", name: "Chelsea boots",           category: "shoes",     thumbnail: "/img/wardrobe/chelsea-boots.jpg",   color: "brown"  },
  { id: "38", name: "Ballet flats",            category: "shoes",     thumbnail: "/img/wardrobe/ballet-flats.jpg",    color: "rose"   },

  // ── Accessories ───────────────────────────────────────────────────────────
  { id: "8",  name: "Plain tote",              category: "accessory", thumbnail: "/img/wardrobe/plain-tote.jpg",      color: "black"  },

  // ── Dresses ───────────────────────────────────────────────────────────────
  { id: "39", name: "Midi dress",              category: "dress",     thumbnail: "/img/wardrobe/midi-dress.jpg",      color: "black"  },
  { id: "40", name: "Floral dress",            category: "dress",     thumbnail: "/img/wardrobe/floral-dress.jpg",    color: "white"  },
  { id: "41", name: "Wrap dress",              category: "dress",     thumbnail: "/img/wardrobe/wrap-dress.jpg",      color: "navy"   },
  { id: "42", name: "Slip dress",              category: "dress",     thumbnail: "/img/wardrobe/slip-dress.jpg",      color: "beige"  },

  // ── Jumpsuits ─────────────────────────────────────────────────────────────
  { id: "43", name: "Linen jumpsuit",          category: "jumpsuit",  thumbnail: "/img/wardrobe/jumpsuit.jpg",        color: "cream"  },
  { id: "44", name: "Boiler suit",             category: "jumpsuit",  thumbnail: "/img/wardrobe/boiler-suit.jpg",     color: "black"  },

  // ── Bags ──────────────────────────────────────────────────────────────────
  { id: "45", name: "Shoulder bag",            category: "bag",       thumbnail: "/img/wardrobe/shoulder-bag.jpg",    color: "brown"  },
  { id: "46", name: "Crossbody bag",           category: "bag",       thumbnail: "/img/wardrobe/crossbody-bag.jpg",   color: "black"  },
  { id: "47", name: "Clutch",                  category: "bag",       thumbnail: "/img/wardrobe/clutch.jpg",          color: "gold"   },

  // ── Activewear ────────────────────────────────────────────────────────────
  { id: "48", name: "Sports bra",              category: "activewear",thumbnail: "/img/wardrobe/sports-bra.jpg",      color: "black"  },
  { id: "49", name: "Yoga pants",              category: "activewear",thumbnail: "/img/wardrobe/yoga-pants.jpg",      color: "black"  },
  { id: "50", name: "Track jacket",            category: "activewear",thumbnail: "/img/wardrobe/track-jacket.jpg",    color: "gray"   },
];

export type OutfitTemplate = {
  name: string;
  description: string;
  slots: string[]; // WardrobeItem IDs
};

export const OUTFIT_TEMPLATES: OutfitTemplate[] = [
  {
    name: "Everyday",
    description: "Relaxed and ready for anything",
    slots: ["1", "2", "6"],       // white tee + dark jeans + sneakers
  },
  {
    name: "A little polished",
    description: "Pulled together without trying too hard",
    slots: ["26", "3", "33"],     // blazer + neutral trousers + loafers
  },
  {
    name: "Layered / weather-ready",
    description: "Comfortable across changing conditions",
    slots: ["5", "2", "7", "8"], // cardigan + dark jeans + ankle boots + tote
  },
];
