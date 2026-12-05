export const personalizationDisplayFontFamily = "Nunito, Trebuchet MS, sans-serif";
export const personalizationLabelAgeBadgeMaxWidthInPixels = 88;
export const personalizationLabelNameMaxWidthInPixels = 96;
export const personalizationLabelNameMinimumFontSizeInPixels = 9;
export const personalizationLabelNameStartFontSizeInPixels = 16;

export type PersonalizationDisplayValue = {
  isPlaceholder: boolean;
  text: string;
};

export type PersonalizationPreviewPlaceholders = {
  age: string;
  name: string;
};

export type PersonalizationArtSlice = {
  age: string;
  color: string;
  name: string;
};

export function formatPersonalizationAgeLabel(age: string): string {
  const trimmed = age.trim();
  if (!trimmed) {
    return "";
  }
  const yearMatch = trimmed.match(/^ano\s*(\d+)$/i);
  if (yearMatch) {
    const years = Number(yearMatch[1]);
    if (years === 1) {
      return "1 ano";
    }
    return `Ano ${years}`;
  }
  if (/ano/i.test(trimmed)) {
    return trimmed;
  }
  const digits = trimmed.match(/\d+/);
  if (!digits) {
    return trimmed;
  }
  const value = Number(digits[0]);
  if (value === 1) {
    return "1 ano";
  }
  return `${value} anos`;
}

export function resolvePersonalizationNameDisplay(
  name: string,
  placeholders: PersonalizationPreviewPlaceholders,
): PersonalizationDisplayValue {
  const trimmed = name.trim();
  if (trimmed) {
    return { isPlaceholder: false, text: trimmed };
  }
  return { isPlaceholder: true, text: placeholders.name };
}

export function resolvePersonalizationAgeDisplay(
  age: string,
  placeholders: PersonalizationPreviewPlaceholders,
): PersonalizationDisplayValue {
  const formatted = formatPersonalizationAgeLabel(age);
  if (formatted) {
    return { isPlaceholder: false, text: formatted };
  }
  return { isPlaceholder: true, text: placeholders.age };
}
