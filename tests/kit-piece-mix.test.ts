import { expect, test } from 'vitest';
import type { ProductPieceMix } from '#source/product-repository.ts';
import { mixDivision, splitLargestRemainder } from '#source/kit-piece-mix.ts';

const BAPTISM_MIX: ProductPieceMix = {
  parts: [
    { pluralName: 'Caixas Anjinho', singularName: 'Caixa Anjinho', weight: 5 },
    { pluralName: 'Caixas Capela', singularName: 'Caixa Capela', weight: 5 },
    { pluralName: 'Porta-amêndoas', singularName: 'Porta-amêndoas', weight: 5 },
  ],
  referenceTotal: 15,
};
const SINGLE_PART_MIX: ProductPieceMix = {
  parts: [{ pluralName: 'Peças', singularName: 'Peça', weight: 1 }],
  referenceTotal: 1,
};
const EASY_ASSEMBLY_MIX: ProductPieceMix = {
  assemblyText: '{quantity} caixas pré-cortadas e vincadas',
  kind: 'easy-assembly',
};
const TIE_BREAK_MIX: ProductPieceMix = {
  parts: [
    { pluralName: 'As', singularName: 'A', weight: 1 },
    { pluralName: 'Bs', singularName: 'B', weight: 1 },
  ],
  referenceTotal: 2,
};
const UNWEIGHTED_MIX: ProductPieceMix = {
  parts: [{ pluralName: 'Peças', singularName: 'Peça', weight: 1 }],
};
const BAPTISM_QUANTITY = 10;
const EXPECTED_BAPTISM_FIRST_PART = 4;
const EXPECTED_BAPTISM_OTHER_PART = 3;
const MULTIPLE_PART_QUANTITY = 3;
const EASY_ASSEMBLY_QUANTITY = 3;
const TIE_BREAK_FIRST_PART = 2;
const TIE_BREAK_SECOND_PART = 1;

test('splits quantities from product mix data', () => {
  expect(splitLargestRemainder(BAPTISM_QUANTITY, BAPTISM_MIX)).toEqual([
    EXPECTED_BAPTISM_FIRST_PART,
    EXPECTED_BAPTISM_OTHER_PART,
    EXPECTED_BAPTISM_OTHER_PART,
  ]);
});

test('formats product mix using singular and plural names', () => {
  expect(mixDivision(BAPTISM_QUANTITY, BAPTISM_MIX)).toBe(
    '4 Caixas Anjinho, 3 Caixas Capela e 3 Porta-amêndoas',
  );
});

test('formats a single-part mix without a joiner', () => {
  expect(mixDivision(1, SINGLE_PART_MIX)).toBe('1 Peça');
});

test('formats assembly text supplied by the product record', () => {
  expect(mixDivision(EASY_ASSEMBLY_QUANTITY, EASY_ASSEMBLY_MIX)).toBe(
    '3 caixas pré-cortadas e vincadas',
  );
});

test('breaks largest-remainder ties by part order', () => {
  expect(splitLargestRemainder(MULTIPLE_PART_QUANTITY, TIE_BREAK_MIX)).toEqual([
    TIE_BREAK_FIRST_PART,
    TIE_BREAK_SECOND_PART,
  ]);
});

test('a mix without parts or reference total splits nothing', () => {
  expect(splitLargestRemainder(BAPTISM_QUANTITY, EASY_ASSEMBLY_MIX)).toEqual([]);
  expect(splitLargestRemainder(BAPTISM_QUANTITY, UNWEIGHTED_MIX)).toEqual([]);
});

test('a mix without parts or assembly text has no division', () => {
  expect(mixDivision(EASY_ASSEMBLY_QUANTITY, { kind: 'easy-assembly' })).toBeNull();
  expect(mixDivision(EASY_ASSEMBLY_QUANTITY, {})).toBeNull();
  expect(mixDivision(EASY_ASSEMBLY_QUANTITY, UNWEIGHTED_MIX)).toBeNull();
});
