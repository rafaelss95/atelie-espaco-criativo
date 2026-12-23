export const store = {
  address: {
    city: 'Aracaju',
    condominium: 'Condomínio Eucaliptos',
    neighborhood: 'Ponto Novo',
    number: '131',
    postalCode: '49025-620',
    state: 'SE',
    street: 'Av. Tancredo Neves',
  },
  email: 'milenefontes2001@icloud.com',
  instagram: { handle: 'atelieespacocriativo__' },
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  pickup: { closes: '18:30', days: 'segunda a sexta', opens: '09:00' },
  productionTime: '3 dias úteis',
  whatsapp: { number: '5579999211250' },
} as const;

export const instagramUrl = `https://instagram.com/${store.instagram.handle}`;
export const SITE_ADDRESS = 'https://atelie.espacocriativo.workers.dev';
export const shareImageUrl = siteUrl('/assets/back-to-school-share.jpg');
const SITE_ORDER_TEXT = 'Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.';
const SITE_QUESTION_TEXT = 'Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.';

export function siteUrl(path: string): string {
  return new URL(path, SITE_ADDRESS).href;
}

export function whatsappMeHref(text?: string): string {
  const base = `https://wa.me/${store.whatsapp.number}`;
  if (text == null || text.length === 0) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref(SITE_ORDER_TEXT);
}

export function whatsappSiteQuestionHref(): string {
  return whatsappMeHref(SITE_QUESTION_TEXT);
}

export function storeJsonLd(): Record<string, unknown> {
  const streetAddress = `${store.address.street}, ${store.address.number}, ${store.address.condominium}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'BR',
      addressLocality: store.address.city,
      addressRegion: store.address.state,
      postalCode: store.address.postalCode,
      streetAddress,
    },
    email: store.email,
    name: store.name,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        closes: store.pickup.closes,
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: store.pickup.opens,
      },
    ],
    sameAs: [instagramUrl],
    telephone: `+${store.whatsapp.number}`,
  };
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
  const { city, condominium, neighborhood, number, state } = store.address;
  const { closes, days, opens } = store.pickup;
  const place = `${condominium}, Avenida Tancredo Neves, ${number}, ${neighborhood}, ${city}, ${state}`;
  const hours = `de ${days}, das ${formatPickupClock(opens)} às ${formatPickupClock(closes)}`;
  return `No ${place}, ${hours}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
