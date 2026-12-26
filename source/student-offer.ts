import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import { migratedDatabase } from '#source/local-api';

export async function activeStudentOffer(): Promise<StudentOffer | null> {
  const row = await migratedDatabase()
    .prepare('SELECT * FROM school_label_extras WHERE is_active = 1')
    .first();
  if (row == null) {
    return null;
  }
  return {
    name: String(row.name),
    pictureAlt: String(row.picture_alt),
    priceInReais: numberFrom(String(row.price_in_reais)),
  };
}

export type StudentOffer = { name: string; pictureAlt: string; priceInReais: number };
