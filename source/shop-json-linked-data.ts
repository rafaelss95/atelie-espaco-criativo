import { formatClock } from '#source/format-clock.ts';
import { formatPostalCode } from '#source/format-postal-code.ts';
import { INSTAGRAM_URL, shop } from '#source/shop.ts';

export function shopJsonLinkedData(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    address: {
      '@type': 'PostalAddress',
      addressCountry: shop.address.countryCode,
      addressLocality: shop.address.city,
      addressRegion: shop.address.state,
      postalCode: formatPostalCode(shop.address.postalCode),
      streetAddress: `${shop.address.street}, ${shop.address.number}, ${shop.address.condominium}`,
    },
    email: shop.email,
    name: shop.name,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        closes: formatClock(shop.businessHours.closingTime),
        dayOfWeek: shop.businessHours.workdays,
        opens: formatClock(shop.businessHours.openingTime),
      },
    ],
    sameAs: [INSTAGRAM_URL],
    telephone: `+${shop.whatsapp}`,
  };
}
