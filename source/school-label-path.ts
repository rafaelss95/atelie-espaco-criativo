export const KITS_PATH = '/#kits';
export const LABEL_SIZES_ID = 'tamanhos';
export const LABELS_ID = 'etiquetas';

export function schoolLabelPath(slug: string): string {
  return `/etiquetas/${slug}`;
}
