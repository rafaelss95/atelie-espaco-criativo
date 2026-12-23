export const shop = {
  address: {
    city: 'Aracaju',
    condominium: 'Condomínio Eucaliptos',
    country: 'BR',
    neighborhood: 'Ponto Novo',
    number: '131',
    postalCode: '49025620',
    state: 'SE',
    street: 'Avenida Tancredo Neves',
  },
  email: 'milenefontes2001@icloud.com',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  pickup: {
    closes: '18:30',
    daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
  },
  productionBusinessDays: 3,
  whatsapp: '5579999211250',
} as const;
export const instagramUrl = `https://instagram.com/${shop.instagram}`;
export const SITE_ADDRESS = 'https://atelie.espacocriativo.workers.dev';
export const shareImageUrl = siteUrl('/assets/back-to-school-share.jpg');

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
      addressCountry: shop.address.country,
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
        closes: shop.pickup.closes,
        dayOfWeek: shop.pickup.daysOfWeek,
        opens: shop.pickup.opens,
      },
    ],
    sameAs: [instagramUrl],
    telephone: `+${shop.whatsapp}`,
  };
}

function formatPostalCode(value: string): string {
  return value.replace(/^\d{5}/u, '$&-');
}

function formatPickupClock(value: string): string {
  const [hours = '', minutes = ''] = value.split(':');
  const hour = String(Number(hours));
  if (minutes === '00' || minutes.length === 0) {
    return `${hour}h`;
  }
  return `${hour}h${minutes}`;
}

export function pickupSentence(): string {
  const { city, condominium, neighborhood, number, state, street } = shop.address;
  const { closes, opens } = shop.pickup;
  return `No ${condominium}, ${street}, ${number}, ${neighborhood}, ${city}, ${state}, de segunda a sexta, das ${formatPickupClock(opens)} às ${formatPickupClock(closes)}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
