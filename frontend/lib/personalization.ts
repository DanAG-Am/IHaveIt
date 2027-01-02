import {
  SAMPLE_WARDROBE,
} from "@/lib/outfits";

export const PERSONAL_DATA_VERSION = 3;

export const CLOTHING_CATEGORIES = [
  "top",
  "bottom",
  "dress",
  "jumpsuit",
  "outer",
  "shoes",
  "bag",
  "accessory",
  "activewear",
] as const;

export type ClothingCategory = (typeof CLOTHING_CATEGORIES)[number];

export const COLOR_OPTIONS = [
  "black",
  "white",
  "cream",
  "gray",
  "light gray",
  "charcoal",
  "navy",
  "dark blue",
  "blue",
  "beige",
  "brown",
  "red",
  "green",
  "olive",
  "pink",
  "purple",
  "yellow",
] as const;

export const OCCASION_OPTIONS = [
  "Everyday",
  "Work",
  "Weekend",
  "Travel",
  "Dinner",
  "Events",
] as const;

export type ClosetEntry = {
  id: string;
  name: string;
  category: ClothingCategory;
  thumbnail: string;
  color: string;
  purchasePrice: number | null;
  wearCount: number;
};

export type PersonalProfile = {
  style: string;
  occasions: string[];
  budgetLimit: string;
  favoriteColors: string[];
  avoidColors: string[];
};

export type WaitlistEntry = {
  id: string;
  itemName: string;
  category: ClothingCategory;
  color: string;
  price: number | null;
  addedAt: string;
  dueAt: string;
  occasion: string;
};

export type PersonalData = {
  profile: PersonalProfile;
  wardrobe: ClosetEntry[];
  waitlist: WaitlistEntry[];
  version?: number;
};

export type OutfitSuggestion = {
  id: string;
  title: string;
  description: string;
  pieces: ClosetEntry[];
};

export const DEFAULT_PROFILE: PersonalProfile = {
  style: "",
  occasions: ["Everyday", "Weekend"],
  budgetLimit: "",
  favoriteColors: [],
  avoidColors: [],
};

export function createInitialCloset(): ClosetEntry[] {
  return SAMPLE_WARDROBE.map(item => ({
    ...item,
    category: item.category as ClothingCategory,
    purchasePrice: null,
    wearCount: 0,
  }));
}

function isCategory(value: unknown): value is ClothingCategory {
  return typeof value === "string" &&
    CLOTHING_CATEGORIES.includes(value as ClothingCategory);
}

export function parsePersonalData(raw: string): PersonalData | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const value = parsed as Partial<PersonalData>;
    if (
      !value.profile ||
      !Array.isArray(value.wardrobe) ||
      !Array.isArray(value.waitlist)
    ) {
      return null;
    }

    const wardrobe = value.wardrobe.filter(
      (item): item is ClosetEntry =>
        !!item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        isCategory(item.category) &&
        typeof item.thumbnail === "string" &&
        typeof item.color === "string" &&
        (item.purchasePrice === null ||
          (typeof item.purchasePrice === "number" &&
            Number.isFinite(item.purchasePrice) &&
            item.purchasePrice >= 0)) &&
        typeof item.wearCount === "number" &&
        Number.isInteger(item.wearCount) &&
        item.wearCount >= 0
    );
    const waitlist = value.waitlist.filter(
      (item): item is WaitlistEntry =>
        !!item &&
        typeof item.id === "string" &&
        typeof item.itemName === "string" &&
        isCategory(item.category) &&
        typeof item.color === "string" &&
        (item.price === null ||
          (typeof item.price === "number" &&
            Number.isFinite(item.price) &&
            item.price >= 0)) &&
        typeof item.addedAt === "string" &&
        typeof item.dueAt === "string" &&
        Number.isFinite(Date.parse(item.addedAt)) &&
        Number.isFinite(Date.parse(item.dueAt)) &&
        typeof item.occasion === "string"
    );
    const currentWardrobe = wardrobe.map(item => {
      const sample = SAMPLE_WARDROBE.find(
        candidate => candidate.id === item.id
      );
      return sample
        ? {
            ...item,
            name: sample.name,
            thumbnail: sample.thumbnail,
            color: sample.color,
          }
        : item;
    });
    const profile = value.profile;

    return {
      version: PERSONAL_DATA_VERSION,
      profile: {
        style: typeof profile.style === "string" ? profile.style : "",
        occasions: Array.isArray(profile.occasions)
          ? profile.occasions.filter(
              (occasion): occasion is string =>
                typeof occasion === "string" &&
                OCCASION_OPTIONS.includes(
                  occasion as (typeof OCCASION_OPTIONS)[number]
                )
            )
          : [...DEFAULT_PROFILE.occasions],
        budgetLimit:
          typeof profile.budgetLimit === "string" ? profile.budgetLimit : "",
        favoriteColors: Array.isArray(profile.favoriteColors)
          ? profile.favoriteColors.filter(
              (color): color is string => typeof color === "string"
            )
          : [],
        avoidColors: Array.isArray(profile.avoidColors)
          ? profile.avoidColors.filter(
              (color): color is string => typeof color === "string"
            )
          : [],
      },
      wardrobe: currentWardrobe,
      waitlist,
    };
  } catch {
    return null;
  }
}

const COLOR_FAMILIES: string[][] = [
  ["navy", "dark blue", "blue"],
  ["green", "olive"],
  ["white", "cream"],
  ["gray", "light gray", "charcoal"],
  ["black", "charcoal"],
  ["beige", "cream"],
];

export function findPotentialDuplicates(
  category: ClothingCategory,
  color: string,
  wardrobe: ClosetEntry[]
): ClosetEntry[] {
  const normalizedColor = color.trim().toLowerCase();

  return wardrobe.filter(item => {
    if (item.category !== category) return false;
    const ownedColor = item.color.trim().toLowerCase();
    return (
      ownedColor === normalizedColor ||
      COLOR_FAMILIES.some(
        family =>
          family.includes(normalizedColor) && family.includes(ownedColor)
      )
    );
  });
}

function requiredCategories(
  category: ClothingCategory,
  occasion: string,
  variation: number,
  available: Set<ClothingCategory>
): ClothingCategory[] {
  const optional = (candidate: ClothingCategory) =>
    available.has(candidate) ? candidate : null;
  const firstAddition =
    occasion === "Everyday" || occasion === "Weekend" ? "accessory" : "outer";
  const secondAddition =
    occasion === "Work" || occasion === "Travel" ? "accessory" : "outer";
  const additionFor = (variation: number) =>
    optional(variation === 1 ? firstAddition : secondAddition);
  const maybeAddOn = variation > 0 ? additionFor(variation) : null;

  switch (category) {
    case "top":
      return [
        "bottom",
        "shoes",
        ...(maybeAddOn ? [maybeAddOn] : []),
      ];
    case "bottom":
      return [
        "top",
        "shoes",
        ...(maybeAddOn ? [maybeAddOn] : []),
      ];
    case "outer":
      return ["top", "bottom", "shoes"];
    case "shoes":
      return [
        "top",
        "bottom",
        ...(maybeAddOn ? [maybeAddOn] : []),
      ];
    case "accessory":
      return ["top", "bottom", "shoes"];
    case "dress":
      return [
        "shoes",
        ...(maybeAddOn ? [maybeAddOn] : []),
      ];
    case "jumpsuit":
      return [
        "shoes",
        ...(maybeAddOn ? [maybeAddOn] : []),
      ];
    case "bag":
      return ["top", "bottom", "shoes"];
    case "activewear":
      return ["shoes"];
  }
}

const OCCASION_COPY: Record<string, [string, string]> = {
  Everyday: ["Everyday ease", "An easy combination for your regular rotation."],
  Work: ["Workday polish", "A pulled-together look built from pieces you own."],
  Weekend: ["Weekend favorite", "A relaxed look that makes your closet work harder."],
  Travel: ["Travel-ready", "A versatile combination for a day on the move."],
  Dinner: ["Dinner out", "A considered look for an evening plan."],
  Events: ["Event-ready", "A more intentional combination for a special plan."],
};

export function buildOutfitSuggestions(
  category: ClothingCategory,
  occasion: string,
  wardrobe: ClosetEntry[],
  profile: PersonalProfile
): OutfitSuggestion[] {
  const available = new Set(wardrobe.map(item => item.category));
  const byCategory = new Map<ClothingCategory, ClosetEntry[]>();

  for (const closetCategory of CLOTHING_CATEGORIES) {
    const favoriteColors = new Set(profile.favoriteColors);
    const avoidColors = new Set(profile.avoidColors);
    const categoryPieces = wardrobe
      .filter(item => item.category === closetCategory)
      .sort((left, right) => {
        const leftScore =
          (favoriteColors.has(left.color) ? 2 : 0) -
          (avoidColors.has(left.color) ? 4 : 0) -
          left.wearCount / 100;
        const rightScore =
          (favoriteColors.has(right.color) ? 2 : 0) -
          (avoidColors.has(right.color) ? 4 : 0) -
          right.wearCount / 100;
        return rightScore - leftScore;
      });
    const preferredPieces = categoryPieces.filter(
      item => !avoidColors.has(item.color)
    );
    const pieces =
      preferredPieces.length > 0 ? preferredPieces : categoryPieces;
    byCategory.set(closetCategory, pieces);
  }

  const [baseTitle, baseDescription] =
    OCCASION_COPY[occasion] ?? OCCASION_COPY.Everyday;

  return [0, 1, 2].map(variation => {
    const categories = requiredCategories(
      category,
      occasion,
      variation,
      available
    );
    const pieces = categories.flatMap((pieceCategory, index) => {
      const choices = byCategory.get(pieceCategory) ?? [];
      if (choices.length === 0) return [];
      return [choices[(variation + index) % choices.length]];
    });

    return {
      id: `${occasion}-${variation}`,
      title:
        variation === 0
          ? baseTitle
          : variation === 1
            ? `${occasion} with a layer`
            : `${occasion} mix-and-match`,
      description: baseDescription,
      pieces,
    };
  });
}

export function categoryLabel(category: ClothingCategory): string {
  switch (category) {
    case "top":        return "top";
    case "bottom":     return "bottom";
    case "dress":      return "dress";
    case "jumpsuit":   return "jumpsuit";
    case "outer":      return "outerwear";
    case "shoes":      return "shoes";
    case "bag":        return "bag";
    case "accessory":  return "accessory";
    case "activewear": return "activewear";
  }
}
