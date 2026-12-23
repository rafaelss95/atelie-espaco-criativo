import type { FeedbackRecord } from '#source/feedback-repository.ts';
import { MAXIMUM_RATING } from '#source/feedback-repository.ts';

const PUBLISHED_BRANCH = 'main';
const samples = [
  {
    productName: 'Kit Completo',
    text: 'Aqui entra o que a mãe contou sobre as etiquetas: como ficou a arte, se o nome da criança veio certo e como o material foi para a escola.',
  },
  { productName: 'Adesivo vinil', text: 'Aqui cabe um comentário curto sobre a garrafinha.' },
  {
    productName: 'Coleção Aluninhos',
    text: 'Aqui entra o que a criança achou do mascotinho feito para ela.',
  },
  {
    productName: 'Cartela avulsa mista',
    text: 'Aqui a cliente conta como foi o pedido pelo WhatsApp, da escolha do tema até a aprovação da arte.',
  },
];

export function sampleFeedbacks(branch: string | undefined): ReadonlyArray<FeedbackRecord> {
  if (branch == null || branch.length === 0 || branch === PUBLISHED_BRANCH) {
    return [];
  }
  return samples.map(({ productName, text }) => ({
    city: 'Cidade',
    countryDivision: 'UF',
    name: 'Nome da cliente',
    productName,
    rating: MAXIMUM_RATING,
    text,
  }));
}
