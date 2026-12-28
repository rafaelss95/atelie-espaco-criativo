import { expect, test } from 'vitest';
import { withCustomers } from '#source/feedback-customers';
import { migratedDatabase } from '#source/local-api';

const unknown = {
  city: null,
  countryDivision: null,
  name: 'Customer',
  productName: null,
  rating: 5,
  text: 'Excellent experience.',
};

test('a feedback shows its customer and keeps its place and its rating', () => {
  const text = 'Muitíssimo obrigada! Estava tudo lindo e impecável.';
  expect(
    withCustomers([{ ...unknown, city: 'Aracaju', countryDivision: 'SE', rating: 4, text }]),
  ).toStrictEqual([
    {
      city: 'Aracaju',
      countryDivision: 'SE',
      name: 'Lúcia Pacheco',
      productName: 'Cartela avulsa',
      rating: 4,
      text,
    },
  ]);
});

test('a feedback without a known customer stays as it came, after the others', () => {
  const known = { ...unknown, text: 'Muitíssimo obrigada! Estava tudo lindo e impecável.' };
  const [first, last] = withCustomers([unknown, known]);
  expect(first?.name).toBe('Lúcia Pacheco');
  expect(last).toStrictEqual(unknown);
});

test('a feedback leaves out the words about a party', () => {
  const text = 'As fotos dos personalizados na festa! Parabéns pelo seu trabalho! Tudo lindo 🫶😍';
  const [feedback] = withCustomers([{ ...unknown, text }]);
  expect(feedback?.name).toBe('Caio');
  expect(feedback?.text).toBe('Parabéns pelo seu trabalho! Tudo lindo 🫶😍');
});

test('every feedback of the migrations has a customer', async () => {
  const { results } = await migratedDatabase().prepare('SELECT text FROM feedbacks').all();
  const { city, countryDivision, name: unknownName, productName, rating } = unknown;
  const records = results.map(({ text }) => ({
    city,
    countryDivision,
    name: unknownName,
    productName,
    rating,
    text: String(text),
  }));
  const names = withCustomers(records).map(({ name }) => name);
  expect(names).toHaveLength(records.length);
  expect(names).not.toContain(unknownName);
});
