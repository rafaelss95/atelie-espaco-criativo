import type { DatabaseRow } from '#worker/shared.ts';
import { hasTexts, isListOf, isPayload } from '#source/api-payload.ts';
import { migratedDatabase } from '#source/local-api.ts';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind.ts';
import { parsedJson } from '#worker/product-row.ts';

const optionKinds = new Set<unknown>(Object.values(SchoolLabelOptionKind));

export async function activeSchoolLabels(): Promise<ReadonlyArray<SchoolLabel>> {
  const { results } = await migratedDatabase()
    .prepare('SELECT * FROM school_labels WHERE is_active = 1 ORDER BY sort_order')
    .all();
  return results.flatMap((row) => schoolLabelOf(row));
}

function isChoice(value: unknown): value is SchoolLabelChoice {
  return isPayload(value) && hasTexts(value, ['label']);
}

function isOption(value: unknown): value is SchoolLabelOption {
  return isPayload(value) && optionKinds.has(value.kind) && isListOf(value.choices, isChoice);
}

function isText(value: unknown): value is string {
  return typeof value === 'string';
}

function schoolLabelOf(row: DatabaseRow): SchoolLabel[] {
  const items = parsedJson(row.items_json);
  const options = parsedJson(row.options_json);
  if (!isListOf(items, isText) || !isListOf(options, isOption)) {
    return [];
  }
  return [
    {
      description: String(row.description),
      items,
      name: String(row.name),
      options,
      pictureAlt: String(row.picture_alt),
      pictureName: String(row.picture_name),
      priceInReais: Number(row.price_in_reais),
      slug: String(row.slug),
    },
  ];
}

export type SchoolLabel = {
  description: string;
  items: ReadonlyArray<string>;
  name: string;
  options: ReadonlyArray<SchoolLabelOption>;
  pictureAlt: string;
  pictureName: string;
  priceInReais: number;
  slug: string;
};

export type SchoolLabelChoice = { label: string; priceInReais?: number };

type SchoolLabelOption = { choices: ReadonlyArray<SchoolLabelChoice>; kind: SchoolLabelOptionKind };
