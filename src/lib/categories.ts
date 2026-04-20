import { Category } from "./types";

export const DEFAULT_CATEGORIES: Omit<Category, "id">[] = [
  { name: "Food", emoji: "🍔", color: "230,126,34", isDefault: true },
  { name: "Transport", emoji: "🚌", color: "123,163,201", isDefault: true },
  { name: "Groceries", emoji: "🛒", color: "155,89,182", isDefault: true },
  { name: "Health", emoji: "💊", color: "231,76,60", isDefault: true },
  { name: "Entertainment", emoji: "🎬", color: "241,196,15", isDefault: true },
  { name: "Shopping", emoji: "🛍️", color: "232,67,147", isDefault: true },
  { name: "Bills", emoji: "📄", color: "52,152,219", isDefault: true },
  { name: "Income", emoji: "💰", color: "90,158,110", isDefault: true },
  { name: "Other", emoji: "✨", color: "149,165,166", isDefault: true },
];

export function getCategoryByName(
  categories: Category[],
  name: string
): Category | undefined {
  return categories.find((c) => c.name === name);
}

export function getCategoryColor(
  categories: Category[],
  name: string,
  alpha = 1
): string {
  const cat = getCategoryByName(categories, name);
  const rgb = cat?.color ?? "149,165,166";
  return `rgba(${rgb},${alpha})`;
}
