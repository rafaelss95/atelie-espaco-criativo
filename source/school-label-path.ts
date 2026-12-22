export const LABEL_SIZES_ID = 'tamanhos';
export const SCHOOL_LABELS_PATH = '/etiquetas';

export function schoolLabelPath(slug: string): string {
  return `${SCHOOL_LABELS_PATH}/${slug}`;
}
