import type { FeedbackRecord } from '#source/feedback-repository';

const customers = [
  {
    city: 'Porto Alegre',
    countryDivision: 'RS',
    name: 'Maria Luiza Souza',
    productName: 'Kit festa',
    text: 'Quanta perfeição no meu pedido. 😍😍 Chegaram todos bem embalados e com toda delicadeza e cuidado. Muito obrigada. Até a próxima festinha 🩷🩷',
  },
  {
    city: 'Belém',
    countryDivision: 'PA',
    name: 'Marina Duarte',
    productName: 'Kit cineminha',
    text: 'Apaixonada, muito bem feito, mandou brinde, amei muito! Entregou super rápido, enviou no dia seguinte!!',
  },
  {
    city: 'Itabaiana',
    countryDivision: 'SE',
    name: 'Caio',
    productName: 'Combo mesa',
    text: 'As fotos dos personalizados na festa! Parabéns pelo seu trabalho! Tudo lindo 🫶😍',
  },
  {
    city: 'Ribeirão Preto',
    countryDivision: 'SP',
    name: 'Ana Clara Mendes',
    productName: 'Caixa de padrinhos',
    text: 'Já recebi e super ameiiii! Atendimento maravilhoso e muito dedicada ao que faz. Tudo muito bem embalado. Ameiii muito, primeira vez de muitas 😍😍😍',
  },
  {
    city: 'Brasília',
    countryDivision: 'DF',
    name: 'Lúcia Pacheco',
    productName: 'Chá revelação',
    text: 'Muitíssimo obrigada! Estava tudo lindo e impecável.',
  },
  {
    city: 'Aracaju',
    countryDivision: 'SE',
    name: 'Helena',
    productName: 'Caixa de padrinhos',
    text: 'Oi, Mimi! Chegaram e são lindos e perfeitos. 😍😍😍😍😍 Parabéns pelo trabalho impecável. Eu quero pedir mais umas 5 de cada.',
  },
  {
    city: 'Goiânia',
    countryDivision: 'GO',
    name: 'Pedro Henrique Silva',
    productName: 'Lousa mágica',
    text: 'Tudo muito perfeito, um acabamento impecável. Eu amei de coração. Parabéns pelo seu trabalho ❤️',
  },
  {
    city: 'Belo Horizonte',
    countryDivision: 'MG',
    name: 'Marta Francisco',
    productName: 'Tubete',
    text: 'Eu amei tudo, está impecável 🥹🥹🥹🥹🥹🥹🥹 Parabéns!',
  },
  {
    city: 'Itabaiana',
    countryDivision: 'SE',
    name: 'Sandra',
    productName: 'Kit Básico',
    text: 'Ficaram lindos. Mesmo sendo de última hora, você me entregou essa perfeição. Muito obrigada.',
  },
  {
    city: 'Rio de Janeiro',
    countryDivision: 'RJ',
    name: 'Júlia Santos',
    productName: 'Sacolinhas',
    text: 'Maravilhosa 😍👏🏻❤️ Linda, perfeita! 😻 Belíssimo trabalho 👏🏻😍❤️',
  },
] as const satisfies ReadonlyArray<FeedbackCustomer>;

export function withCustomers(
  records: ReadonlyArray<FeedbackRecord>,
): ReadonlyArray<FeedbackRecord> {
  const known = customers.flatMap(({ city, countryDivision, name, productName, text }) => {
    const record = records.find((candidate) => candidate.text === text);
    return record == null
      ? []
      : [{ city, countryDivision, name, productName, rating: record.rating, text }];
  });
  const others = records.filter(({ text }) =>
    customers.every((customer) => customer.text !== text),
  );
  return [known, others].flat();
}

type FeedbackCustomer = Omit<FeedbackRecord, 'rating'>;
