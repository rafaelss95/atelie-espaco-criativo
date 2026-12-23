export const store = {
  address: {
    city: 'Aracaju',
    condominium: 'Condomínio Eucaliptos',
    neighborhood: 'Ponto Novo',
    number: '131',
    postalCode: '49025-620',
    state: 'SE',
    street: 'Avenida Tancredo Neves',
  },
  email: 'milenefontes2001@icloud.com',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  pickup: { closes: '18:30', days: 'segunda a sexta', opens: '09:00' },
  productionTime: '3 dias úteis',
  whatsapp: '5579999211250',
} as const;

export const instagramUrl = `https://instagram.com/${store.instagram}`;
export const SITE_ADDRESS = 'https://atelie.espacocriativo.workers.dev';
export const shareImageUrl = siteUrl('/assets/back-to-school-share.jpg');

export function siteUrl(path: string): string {
  return new URL(path, SITE_ADDRESS).href;
}

export function whatsappMeHref(text?: string): string {
  const base = `https://wa.me/${store.whatsapp}`;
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

export function storeJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'BR',
      addressLocality: store.address.city,
      addressRegion: store.address.state,
      postalCode: store.address.postalCode,
      streetAddress: `${store.address.street}, ${store.address.number}, ${store.address.condominium}`,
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
    telephone: `+${store.whatsapp}`,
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
  const { city, condominium, neighborhood, number, state, street } = store.address;
  const { closes, days, opens } = store.pickup;
  return `No ${condominium}, ${street}, ${number}, ${neighborhood}, ${city}, ${state}, de ${days}, das ${formatPickupClock(opens)} às ${formatPickupClock(closes)}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
