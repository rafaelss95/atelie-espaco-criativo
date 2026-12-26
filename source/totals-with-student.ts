import type { SchoolLabel } from '#source/school-labels';
import { priceText } from '#source/school-label-price';
import { activeStudentOffer } from '#source/student-offer';

export async function totalsWithStudent(label: SchoolLabel): Promise<Record<string, string>> {
  const { originalPriceInReais, priceInReais } = label;
  const offer = await activeStudentOffer();
  if (offer == null) {
    return {};
  }
  return {
    'chosen-total': priceText(priceInReais + offer.priceInReais),
    ...(originalPriceInReais != null && {
      'former-total': priceText(originalPriceInReais + offer.priceInReais),
    }),
  };
}
