import { countedText } from '@rafaelss95/toolkit/counted-text';

export const PERSONALIZATION_DISPLAY_FONT_FAMILY = 'Nunito, Trebuchet MS, sans-serif';
export const PERSONALIZATION_LABEL_AGE_BADGE_MAXIMUM_WIDTH_IN_PIXELS = 88;
export const PERSONALIZATION_LABEL_NAME_MAXIMUM_WIDTH_IN_PIXELS = 76;
export const PERSONALIZATION_LABEL_NAME_MINIMUM_FONT_SIZE_IN_PIXELS = 9;
export const PERSONALIZATION_LABEL_NAME_START_FONT_SIZE_IN_PIXELS = 16;

export function formatPersonalizationAgeLabel(age: string): string | null {
  const trimmed = age.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const { schoolYear } = /^ano\s*(?<schoolYear>\d+)$/iu.exec(trimmed)?.groups ?? {};
  if (schoolYear != null) {
    return Number(schoolYear) === 1 ? '1 ano' : `Ano ${String(Number(schoolYear))}`;
  }
  if (/ano/iu.test(trimmed)) {
    return trimmed;
  }
  const [digits = null] = /\d+/u.exec(trimmed) ?? [];
  return digits == null ? trimmed : countedText(Number(digits), 'ano', 'anos');
}

export function resolvePersonalizationNameDisplay(
  name: string,
  placeholders: PersonalizationPreviewPlaceholders,
): PersonalizationDisplayValue {
  const trimmed = name.trim();
  if (trimmed.length > 0) {
    return { isPlaceholder: false, text: trimmed };
  }
  return { isPlaceholder: true, text: placeholders.name };
}

export function resolvePersonalizationAgeDisplay(
  age: string,
  placeholders: PersonalizationPreviewPlaceholders,
): PersonalizationDisplayValue {
  const formatted = formatPersonalizationAgeLabel(age);
  if (formatted != null) {
    return { isPlaceholder: false, text: formatted };
  }
  return { isPlaceholder: true, text: placeholders.age };
}

export type PersonalizationDisplayValue = { isPlaceholder: boolean; text: string };

export type PersonalizationPreviewPlaceholders = { age: string; name: string };
