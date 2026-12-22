export const categoryPalette = [
  {
    card: "bg-[#9deaf0] text-[#171719]",
    bar: "bg-[#49b8c5]",
  },
  {
    card: "bg-[#d99af5] text-[#171719]",
    bar: "bg-[#a76bc3]",
  },
  {
    card: "bg-[#d6f89d] text-[#171719]",
    bar: "bg-[#85b83d]",
  },
  {
    card: "bg-[#efc16f] text-[#171719]",
    bar: "bg-[#c18a2c]",
  },
  {
    card: "bg-[#f3a5bf] text-[#171719]",
    bar: "bg-[#c35d83]",
  },
  {
    card: "bg-[#a7c7fa] text-[#171719]",
    bar: "bg-[#5c87ca]",
  },
] as const;

const categoryColorIndexes: Record<string, number> = {
  rent: 0,
  transport: 1,
  health: 2,
  groceries: 3,
};

/**
 * Keeps default categories visually stable while allowing custom categories to reuse the palette deterministically.
 */
export function getCategoryColorIndex(category: string, customIndex: number) {
  const knownIndex = categoryColorIndexes[category.toLocaleLowerCase()];
  return knownIndex ?? customIndex % categoryPalette.length;
}
