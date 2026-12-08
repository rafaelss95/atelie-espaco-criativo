import { simulateApiRequest } from "#source/api.ts";

export type FeedbackRecord = {
  city: string;
  countryDivision: string;
  name: string;
  productName: string;
  quantity: number;
  rating: number;
  text: string;
};

const inlineFeedbackRecords: readonly FeedbackRecord[] = [
  {
    city: "Itabaiana",
    countryDivision: "SE",
    name: "Caio",
    productName: "Combo mesa",
    quantity: 24,
    rating: 5,
    text: "Ficou do jeito que a gente pediu.",
  },
  {
    city: "Porto Alegre",
    countryDivision: "RS",
    name: "Maria Luiza de Souza",
    productName: "Kit festa",
    quantity: 36,
    rating: 5,
    text: "Mandei umas fotos da festa da prima e falei que queria rosa, mas sem parecer tudo igual. A equipe devolveu a arte com o nome da Olivia já na sacolinha, e a gente ajustou um detalhe antes de produzir. As crianças não largaram o kit.",
  },
  {
    city: "Rio de Janeiro",
    countryDivision: "RJ",
    name: "Diego",
    productName: "Sacolinhas",
    quantity: 40,
    rating: 5,
    text: "Os nomes vieram certos.",
  },
  {
    city: "Ribeirão Preto",
    countryDivision: "SP",
    name: "Ana Clara Mendes",
    productName: "Caixa de padrinhos",
    quantity: 30,
    rating: 5,
    text: "Eu tinha medo de errar o versículo da caixa. Eles mandaram a arte antes de produzir e ainda perguntaram se o dourado podia ser mais fechado. Ficou discreto, do jeito da igreja.",
  },
  {
    city: "Belo Horizonte",
    countryDivision: "MG",
    name: "João",
    productName: "Tubete",
    quantity: 30,
    rating: 5,
    text: "Pedido simples, sem enrolação.",
  },
  {
    city: "Brasília",
    countryDivision: "DF",
    name: "Lúcia Pacheco",
    productName: "Chá revelação",
    quantity: 24,
    rating: 5,
    text: "A revelação era na festa, então pedi uma arte azul e outra rosa. Eles deixaram as duas separadas e eu avisei qual usar. As caixinhas vieram com o nome certo.",
  },
  {
    city: "Goiânia",
    countryDivision: "GO",
    name: "Pedro Henrique",
    productName: "Lousa mágica",
    quantity: 15,
    rating: 5,
    text: "Meu filho desenhou em cima na hora. A tinta saiu fácil, como tinham dito.",
  },
  {
    city: "Belém",
    countryDivision: "PA",
    name: "Marina Duarte",
    productName: "Kit cineminha",
    quantity: 20,
    rating: 5,
    text: "Ficou a cara da festa.",
  },
  {
    city: "Aracaju",
    countryDivision: "SE",
    name: "Helena",
    productName: "Caixa de padrinhos",
    quantity: 12,
    rating: 5,
    text: "Pedi a caixa de padrinhos da afilhada com o versículo que a madrinha escolheu. Explicaram com clareza o que dava para personalizar, e a caixa chegou com a data da missa impressa.",
  },
];

export async function getFeedbacks(): Promise<readonly FeedbackRecord[]> {
  return simulateApiRequest(inlineFeedbackRecords);
}
