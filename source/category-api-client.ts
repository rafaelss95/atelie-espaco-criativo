import { getApiList, hasTexts, isPayload } from '#source/api-payload.ts';

export async function getCategoriesFromApi(): Promise<ReadonlyArray<CategoryRecord>> {
  return (await getApiList('/api/categories', 'categories', isCategoryRecord)) ?? [];
}

function isCategoryRecord(value: unknown): value is CategoryRecord {
  return isPayload(value) && hasTexts(value, ['id', 'label']);
}

export type CategoryRecord = { id: string; label: string };
