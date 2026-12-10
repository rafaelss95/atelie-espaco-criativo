export type CategoryRecord = {
  id: string;
  label: string;
};

type CategoryApiPayload = {
  categories?: unknown;
};

function isCategoryRecord(value: unknown): value is CategoryRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const category = value as Partial<CategoryRecord>;
  return typeof category.id === "string" && typeof category.label === "string";
}

export async function getCategoriesFromApi(): Promise<readonly CategoryRecord[]> {
  try {
    const response = await fetch("/api/categories", { headers: { Accept: "application/json" } });
    if (!response.ok) {
      return [];
    }
    const payload = (await response.json()) as CategoryApiPayload;
    return Array.isArray(payload.categories) && payload.categories.every(isCategoryRecord)
      ? payload.categories
      : [];
  } catch {
    return [];
  }
}
