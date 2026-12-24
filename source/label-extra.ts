import { migratedDatabase } from '#source/local-api';

export async function activeLabelExtra(): Promise<LabelExtra | null> {
  const row = await migratedDatabase()
    .prepare('SELECT * FROM school_label_extras WHERE is_active = 1')
    .first();
  if (row == null) {
    return null;
  }
  return {
    name: String(row.name),
    pictureAlt: String(row.picture_alt),
    priceInReais: Number(row.price_in_reais),
  };
}

export type LabelExtra = { name: string; pictureAlt: string; priceInReais: number };
