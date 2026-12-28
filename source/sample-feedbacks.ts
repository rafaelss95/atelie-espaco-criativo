import type { FeedbackRecord } from '#source/feedback-repository';
import { hasTexts, isPayload } from '#source/api-payload';
import { isPreviewBuild } from '#source/preview-build';

const samples = [
  {
    city: 'Belém',
    countryDivision: 'PA',
    name: 'Marina Duarte',
    productName: 'Kit cineminha',
    text: 'Quanta perfeição no meu pedido. 😍😍 Chegaram todos bem embalados e com toda delicadeza e cuidado. Muito obrigada. Até a próxima festinha 🩷🩷',
  },
  {
    city: 'Porto Alegre',
    countryDivision: 'RS',
    name: 'Maria Luiza de Souza',
    productName: 'Kit festa',
    text: 'Ficaram lindos. Mesmo sendo de última hora, você me entregou essa perfeição. Muito obrigada.',
  },
  {
    city: 'Brasília',
    countryDivision: 'DF',
    name: 'Lúcia Pacheco',
    productName: 'Chá revelação',
    text: 'Apaixonada, muito bem feito, mandou brinde, amei muito! Entregou super rápido, enviou no dia seguinte!!',
  },
  {
    city: 'Itabaiana',
    countryDivision: 'SE',
    name: 'Caio',
    productName: 'Combo mesa',
    text: 'Eu amei tudo, está impecável 🥹🥹🥹🥹🥹🥹🥹 Parabéns!',
  },
  {
    city: 'Ribeirão Preto',
    countryDivision: 'SP',
    name: 'Ana Clara Mendes',
    productName: 'Caixa de padrinhos',
    text: 'Já recebi e super ameiiii! Atendimento maravilhoso e muito dedicada ao que faz. Tudo muito bem embalado. Ameiii muito, primeira vez de muitas 😍😍😍',
  },
  {
    city: 'Aracaju',
    countryDivision: 'SE',
    name: 'Helena',
    productName: 'Caixa de padrinhos',
    text: 'Muitíssimo obrigada! Estava tudo lindo e impecável.',
  },
  {
    city: 'Itabaiana',
    countryDivision: 'SE',
    name: 'Sandra',
    productName: 'Kit Básico',
    text: 'Oi, Mimi! Chegaram e são lindos e perfeitos. 😍😍😍😍😍 Parabéns pelo trabalho impecável. Eu quero pedir mais umas 5 de cada.',
  },
  {
    city: 'Rio de Janeiro',
    countryDivision: 'RJ',
    name: 'Diego',
    productName: 'Sacolinhas',
    text: 'As fotos dos personalizados na festa! Parabéns pelo seu trabalho! Tudo lindo 🫶😍',
  },
  {
    city: 'Belo Horizonte',
    countryDivision: 'MG',
    name: 'João',
    productName: 'Tubete',
    text: 'Tudo muito perfeito, um acabamento impecável. Eu amei de coração. Parabéns pelo seu trabalho ❤️',
  },
  {
    city: 'Goiânia',
    countryDivision: 'GO',
    name: 'Pedro Henrique',
    productName: 'Lousa mágica',
    text: 'Maravilhosa 😍👏🏻❤️ Linda, perfeita! 😻 Belíssimo trabalho 👏🏻😍❤️',
  },
] as const satisfies ReadonlyArray<SampleFeedback>;

export function parseSamples(text: string): ReadonlyArray<SampleFeedback> {
  const values: unknown = JSON.parse(text);
  return Array.isArray(values) ? values.filter((value) => isSampleFeedback(value)) : [];
}

export function sampleFeedbacks(branch: string | undefined): ReadonlyArray<SampleFeedback> {
  return isPreviewBuild(branch) ? samples : [];
}

export function withSamples(
  feedbacks: ReadonlyArray<FeedbackRecord>,
  replacements: ReadonlyArray<SampleFeedback>,
): ReadonlyArray<FeedbackRecord> {
  if (replacements.length === 0) {
    return feedbacks;
  }
  return feedbacks.slice(0, replacements.length).map((feedback, position) => {
    const { city, countryDivision, name, productName, text } = replacements[position] ?? feedback;
    const { rating } = feedback;
    return { city, countryDivision, name, productName, rating, text };
  });
}

function isSampleFeedback(value: unknown): value is SampleFeedback {
  return (
    isPayload(value) && hasTexts(value, ['city', 'countryDivision', 'name', 'productName', 'text'])
  );
}

type SampleFeedback = {
  city: string;
  countryDivision: string;
  name: string;
  productName: string;
  text: string;
};
