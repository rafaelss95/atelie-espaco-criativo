import type { FeedbackRecord } from '#source/feedback-repository';
import { shop } from '#source/shop';

const PARTY_WORDS = /As fotos dos personalizados na festa! | Até a próxima festinha/u;
const customers = [
  {
    city: 'Itabaiana',
    name: 'Sandra',
    productName: 'Kit Básico',
    text: 'Ficaram lindos. Mesmo sendo de última hora, você me entregou essa perfeição. Muito obrigada.',
  },
  {
    city: 'Aracaju',
    name: 'Maria Luiza de Souza',
    productName: 'Kit Completo',
    text: 'Quanta perfeição no meu pedido. 😍😍 Chegaram todos bem embalados e com toda delicadeza e cuidado. Muito obrigada. 🩷🩷',
  },
  {
    city: 'Pedrinhas',
    name: 'Diego Cardoso',
    productName: 'Cartela avulsa',
    text: 'Parabéns pelo seu trabalho! Tudo lindo 🫶😍',
  },
  {
    city: 'Lagarto',
    name: 'Ana Clara Mendes',
    productName: 'Kit Ideal com aluninho',
    text: 'Já recebi e super ameiiii! Atendimento maravilhoso e muito dedicada ao que faz. Tudo muito bem embalado. Ameiii muito, primeira vez de muitas 😍😍😍',
  },
  {
    city: 'Estância',
    name: 'João',
    productName: 'Chaveiro',
    text: 'Oi, Mimi! Chegaram e são lindos e perfeitos. 😍😍😍😍😍 Parabéns pelo trabalho impecável. Eu quero pedir mais umas 5 de cada.',
  },
  {
    city: 'São Cristóvão',
    name: 'Lúcia Pacheco',
    productName: 'Kit Ideal',
    text: 'Apaixonada, muito bem feito, mandou brinde, amei muito! Entregou super rápido, enviou no dia seguinte!!',
  },
  {
    city: 'Laranjeiras',
    name: 'Pedro de Almeida e Silva',
    productName: 'Adesivo vinil',
    text: 'Tudo muito perfeito, um acabamento impecável. Eu amei de coração. Parabéns pelo seu trabalho ❤️',
  },
  {
    city: 'Barra dos Coqueiros',
    name: 'Marina Duarte',
    productName: 'Kit Maternal',
    text: 'Eu amei tudo, está impecável 🥹🥹🥹🥹🥹🥹🥹 Parabéns!',
  },
  {
    city: 'Aracaju',
    name: 'Helena',
    productName: 'Kit Completo',
    text: 'Muitíssimo obrigada! Estava tudo lindo e impecável.',
  },
  {
    city: 'Simão Dias',
    name: 'Marta Francisco',
    productName: 'Cartela avulsa mista',
    text: 'Maravilhosa 😍👏🏻❤️ Linda, perfeita! 😻 Belíssimo trabalho 👏🏻😍❤️',
  },
] as const satisfies ReadonlyArray<FeedbackCustomer>;

export function withCustomers(
  records: ReadonlyArray<FeedbackRecord>,
): ReadonlyArray<FeedbackRecord> {
  const known = customers.flatMap(({ city, name, productName, text }) => {
    const record = records.find((candidate) => shownText(candidate.text) === text);
    if (record == null) {
      return [];
    }
    const { rating } = record;
    return [{ city, countryDivision: shop.address.state, name, productName, rating, text }];
  });
  const others = records.filter(({ text }) =>
    customers.every((customer) => customer.text !== shownText(text)),
  );
  return [known, others].flat();
}

function shownText(text: string): string {
  return text.replace(PARTY_WORDS, '');
}

type FeedbackCustomer = { city: string; name: string; productName: string; text: string };
