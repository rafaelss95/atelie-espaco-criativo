import { dateFormatter } from '#source/date-format.ts';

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
  createdAt: '2022-01-01',
  email: 'milenefontes2001@icloud.com',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  pickup: {
    closingTime: { hour: 18, minute: 30 },
    openingTime: { hour: 9, minute: 0 },
    workdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  productionBusinessDays: 3,
  whatsapp: '5579999211250',
} as const;
export const INSTAGRAM_URL = `https://instagram.com/${shop.instagram}`;
export const SITE_ADDRESS = 'https://atelie.espacocriativo.workers.dev';
export const SHARE_IMAGE_URL = siteUrl('/assets/back-to-school-share.jpg');
const twoDigitFormatter = new Intl.NumberFormat('pt-BR', { minimumIntegerDigits: 2 });

export function siteUrl(path: string): string {
  return new URL(path, SITE_ADDRESS).href;
}

export function whatsappMeHref(text?: string): string {
  const base = `https://wa.me/${shop.whatsapp}`;
  if (text == null || text.length === 0) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.');
}

export function whatsappSiteQuestionHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.');
}

export function shopJsonLd(): Record<string, unknown> {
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
        closes: formatClock(shop.pickup.closingTime),
        dayOfWeek: shop.pickup.workdays,
        opens: formatClock(shop.pickup.openingTime),
      },
    ],
    sameAs: [INSTAGRAM_URL],
    telephone: `+${shop.whatsapp}`,
  };
}

export function ownerAgeInYears(now: Date): number {
  const [day = '', month = '', year = ''] = dateFormatter.format(now).split('/');
  const [birthYear = '', birthMonth = '', birthDay = ''] = shop.ownerBirthDate.split('-');
  const hadBirthday = `${month}${day}` >= `${birthMonth}${birthDay}`;
  return Number(year) - Number(birthYear) - (hadBirthday ? 0 : 1);
}

function formatPostalCode(value: string): string {
  return value.replace(/^(\d{5})(\d{3})$/u, '$1-$2');
}

function formatClock({ hour, minute }: ClockTime): string {
  return `${twoDigitFormatter.format(hour)}:${twoDigitFormatter.format(minute)}`;
}

function formatSpokenClock({ hour, minute }: ClockTime): string {
  return minute === 0 ? `${hour}h` : `${hour}h${twoDigitFormatter.format(minute)}`;
}

export function pickupSentence(): string {
  const { city, condominium, neighborhood, number, state, street } = shop.address;
  const { closingTime, openingTime } = shop.pickup;
  return `No ${condominium}, ${street}, ${number}, ${neighborhood}, ${city}, ${state}, de segunda a sexta, das ${formatSpokenClock(openingTime)} às ${formatSpokenClock(closingTime)}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}

type ClockTime = { hour: number; minute: number };
