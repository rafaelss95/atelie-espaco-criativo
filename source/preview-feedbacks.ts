import type { FeedbackRecord } from '#source/feedback-repository';
import { hasTexts, isPayload } from '#source/api-payload';
import { isPreviewBuild } from '#source/preview-build';

const feedbacks = [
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
] as const satisfies ReadonlyArray<PreviewFeedback>;

export function parsePreviewFeedbacks(text: string): ReadonlyArray<PreviewFeedback> {
  const values: unknown = JSON.parse(text);
  return Array.isArray(values) ? values.filter((value) => isPreviewFeedback(value)) : [];
}

export function previewFeedbacks(branch: string | undefined): ReadonlyArray<PreviewFeedback> {
  return isPreviewBuild(branch) ? feedbacks : [];
}

export function withPreviewFeedbacks(
  records: ReadonlyArray<FeedbackRecord>,
  replacements: ReadonlyArray<PreviewFeedback>,
): ReadonlyArray<FeedbackRecord> {
  if (replacements.length === 0) {
    return records;
  }
  return records.slice(0, replacements.length).map((record, position) => {
    const { city, countryDivision, name, productName, text } = replacements[position] ?? record;
    const { rating } = record;
    return { city, countryDivision, name, productName, rating, text };
  });
}

function isPreviewFeedback(value: unknown): value is PreviewFeedback {
  return (
    isPayload(value) && hasTexts(value, ['city', 'countryDivision', 'name', 'productName', 'text'])
  );
}

type PreviewFeedback = {
  city: string;
  countryDivision: string;
  name: string;
  productName: string;
  text: string;
};
