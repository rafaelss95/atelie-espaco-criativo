import { formatSpokenClock } from '#source/format-clock';
import { formatDate } from '#source/format-date';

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
  email: 'contato@atelieespacocriativo.com.br',
  instagram: 'atelieespacocriativo__',
  name: 'Ateliê Espaço Criativo',
  ownerBirthDate: '2001-02-04',
  productionBusinessDays: 3,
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

export function ownerAgeInYears(now: Date): number {
  const [day = '', month = '', year = ''] = formatDate(now).split('/');
  const [birthYear = '', birthMonth = '', birthDay = ''] = shop.ownerBirthDate.split('-');
  const today = Date.parse(`${year}-${month}-${day}`);
  const birthday = Date.parse(`${year}-${birthMonth}-${birthDay}`);
  const hadBirthday = today >= birthday;
  return Number(year) - Number(birthYear) - (hadBirthday ? 0 : 1);
}

export function pickupSentence(): string {
  return `No ${addressText()}, ${businessHoursText()}. É com hora marcada, combinada pelo WhatsApp na confirmação do pedido.`;
}
