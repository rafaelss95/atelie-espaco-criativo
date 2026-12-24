import type { FeedbackRecord } from '#source/feedback-repository';
import { hasTexts, isPayload } from '#source/api-payload';
import { isPreviewBuild } from '#source/preview-build';

const samples = [
  { name: 'Sandra', productName: 'Kit Básico', text: 'O kit ficou do jeito que a gente pediu.' },
  {
    productName: 'Kit Completo',
    text: 'Falei que queria rosa, mas sem parecer tudo igual. A arte veio com o nome e a turma certos, e a gente ajustou um detalhe antes de produzir. Deu para etiquetar o material todo.',
  },
  {
    name: 'Diego Cardoso',
    productName: 'Cartela avulsa',
    text: 'Os nomes da cartela vieram certos.',
  },
  {
    productName: 'Coleção Aluninhos',
    text: 'Eu tinha medo de o mascotinho não parecer com ela. Mandaram a arte antes de produzir e ainda perguntaram do penteado. Ela se reconheceu na hora.',
  },
  { productName: 'Chaveiro', text: 'O chaveiro ficou lindo na mochila.' },
  {
    productName: 'Kit Ideal',
    text: 'São dois filhos, então pedi um kit para cada um, com temas diferentes. Vieram separados e com os nomes certos.',
  },
  {
    name: 'Pedro de Almeida e Silva',
    productName: 'Adesivo vinil',
    text: 'Coloquei na garrafinha, e ela já foi para a escola com o nome.',
  },
  { productName: 'Kit Maternal', text: 'O kit da creche ficou a cara dele.' },
  {
    name: 'Marta Francisco',
    productName: 'Cartela avulsa mista',
    text: 'Pedi a cartela com o tema que a minha filha escolheu. Explicaram com clareza os tamanhos, e cada etiqueta serviu em um material.',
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
    const { name = feedback.name, productName, text } = replacements[position] ?? feedback;
    const { city, countryDivision, rating } = feedback;
    return { city, countryDivision, name, productName, rating, text };
  });
}

function isSampleFeedback(value: unknown): value is SampleFeedback {
  return isPayload(value) && hasTexts(value, ['productName', 'text']);
}

type SampleFeedback = { name?: string; productName: string; text: string };
