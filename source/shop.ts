import { formatSpokenClock } from '#source/format-clock';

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
  deliveryArea: 'Aracaju e regiões próximas',
  email: 'contato@atelieespacocriativo.com.br',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  timeZone: 'America/Maceio',
  website: 'https://atelieespacocriativo.com.br',
  whatsapp: '5579999211250',
  workerHost: 'atelie.espacocriativo.workers.dev',
} as const;
export const INSTAGRAM_URL = new URL(shop.instagram, 'https://instagram.com').href;

export function addressText(): string {
  const { city, condominium, neighborhood, number, state, street } = shop.address;
  return `${condominium}, ${street}, ${number}, ${neighborhood}, ${city}, ${state}`;
}

export function businessHoursText(): string {
  const { closingTime, openingTime } = shop.businessHours;
  return `de segunda a sexta, das ${formatSpokenClock(openingTime)} às ${formatSpokenClock(closingTime)}`;
}

export function pickupSentence(): string {
  return `No ${addressText()}, ${businessHoursText()}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
