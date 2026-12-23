import { formatClock, formatSpokenClock } from '#source/format-clock.ts';
import { formatDate } from '#source/format-date.ts';
import { formatPostalCode } from '#source/format-postal-code.ts';

export const shop = {
  address: {
    city: 'Aracaju',
    condominium: 'Condomínio Eucaliptos',
    countryCode: 'BR',
    neighborhood: 'Ponto Novo',
    number: '131',
    postalCode: '49025620',
    state: 'SE',
    street: 'Avenida Tancredo Neves',
  },
  businessHours: {
    closingTime: { hour: 18, minute: 30 },
    openingTime: { hour: 9, minute: 0 },
    workdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  createdAt: '2022-01-01',
  email: 'milenefontes2001@icloud.com',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  productionBusinessDays: 3,
  whatsapp: '5579999211250',
} as const;
export const INSTAGRAM_URL = new URL(shop.instagram, 'https://instagram.com').href;
export const SITE_ADDRESS = 'https://atelie.espacocriativo.workers.dev';
export const SHARE_IMAGE_URL = siteUrl('/assets/back-to-school-share.jpg');

export function siteUrl(path: string): string {
  return new URL(path, SITE_ADDRESS).href;
}

export function whatsappMeHref(text = ''): string {
  const url = new URL(shop.whatsapp, 'https://wa.me');
  if (text.length > 0) {
    url.searchParams.set('text', text);
  }
  return url.href.replaceAll('+', '%20');
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.');
}

export function whatsappSiteQuestionHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.');
}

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

export function ownerAgeInYears(now: Date): number {
  const [day = '', month = '', year = ''] = formatDate(now).split('/');
  const [birthYear = '', birthMonth = '', birthDay = ''] = shop.ownerBirthDate.split('-');
  const hadBirthday = `${month}${day}` >= `${birthMonth}${birthDay}`;
  return Number(year) - Number(birthYear) - (hadBirthday ? 0 : 1);
}

export function businessHoursText(): string {
  const { closingTime, openingTime } = shop.businessHours;
  return `de segunda a sexta, das ${formatSpokenClock(openingTime)} às ${formatSpokenClock(closingTime)}`;
}

export function pickupSentence(): string {
  const { city, condominium, neighborhood, number, state, street } = shop.address;
  return `No ${condominium}, ${street}, ${number}, ${neighborhood}, ${city}, ${state}, ${businessHoursText()}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
