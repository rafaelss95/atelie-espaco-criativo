import type { DatabaseRow } from '#worker/shared.ts';
import { hasTexts, isListOf, isPayload } from '#source/api-payload.ts';
import { migratedDatabase } from '#source/local-api.ts';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind.ts';
import { SchoolLabelTone } from '#source/school-label-tone.ts';
import { parsedJson } from '#worker/product-row.ts';

const optionKinds = new Set<unknown>(Object.values(SchoolLabelOptionKind));
const tones = new Set<unknown>(Object.values(SchoolLabelTone));

export async function activeSchoolLabels(): Promise<ReadonlyArray<SchoolLabel>> {
  const { results } = await migratedDatabase()
    .prepare('SELECT * FROM school_labels WHERE is_active = 1 ORDER BY sort_order')
    .all();
  return results.flatMap((row) => schoolLabelOf(row));
}

function isChoice(value: unknown): value is SchoolLabelChoice {
  return isPayload(value) && hasTexts(value, ['label']);
}

function isItem(value: unknown): value is SchoolLabelItem {
  return isPayload(value) && hasTexts(value, ['title']);
}

function isOption(value: unknown): value is SchoolLabelOption {
  return isPayload(value) && optionKinds.has(value.kind) && isListOf(value.choices, isChoice);
}

function isTone(value: unknown): value is SchoolLabelTone {
  return tones.has(value);
}

function schoolLabelOf(row: DatabaseRow): SchoolLabel[] {
  const items = parsedJson(row.items_json);
  const options = parsedJson(row.options_json);
  const { tone } = row;
  if (!isListOf(items, isItem) || !isListOf(options, isOption) || !isTone(tone)) {
    return [];
  }
  return [
    {
      description: String(row.description),
      items,
      itemsHeading: String(row.items_heading),
      name: String(row.name),
      options,
      priceInReais: Number(row.price_in_reais),
      slug: String(row.slug),
      tone,
    },
  ];
}

export type SchoolLabel = {
  description: string;
  items: ReadonlyArray<SchoolLabelItem>;
  itemsHeading: string;
  name: string;
  options: ReadonlyArray<SchoolLabelOption>;
  priceInReais: number;
  slug: string;
  tone: SchoolLabelTone;
};

export type SchoolLabelChoice = { label: string; priceInReais?: number };

export type SchoolLabelItem = {
  count?: number;
  mark?: string;
  size?: string;
  title: string;
  use?: string;
};

type SchoolLabelOption = { choices: ReadonlyArray<SchoolLabelChoice>; kind: SchoolLabelOptionKind };
