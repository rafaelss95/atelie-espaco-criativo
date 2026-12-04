export enum PersonalizationThemeKind {
  Ballerina = "ballerina",
  Butterfly = "butterfly",
  Dinosaur = "dinosaur",
  Garden = "garden",
  Hero = "hero",
  Other = "other",
  Princess = "princess",
  Safari = "safari",
  Unicorn = "unicorn",
}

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
  theme: string;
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

export function resolvePersonalizationThemeKind(theme: string): PersonalizationThemeKind | "" {
  const value = theme.trim().toLowerCase();
  if (!value) {
    return "";
  }
  if (value.includes("borbolet")) {
    return PersonalizationThemeKind.Butterfly;
  }
  if (value.includes("bailar")) {
    return PersonalizationThemeKind.Ballerina;
  }
  if (value.includes("jardim")) {
    return PersonalizationThemeKind.Garden;
  }
  if (value.includes("princes")) {
    return PersonalizationThemeKind.Princess;
  }
  if (value.includes("safari")) {
    return PersonalizationThemeKind.Safari;
  }
  if (value.includes("dino")) {
    return PersonalizationThemeKind.Dinosaur;
  }
  if (value.includes("unic")) {
    return PersonalizationThemeKind.Unicorn;
  }
  if (value.includes("her")) {
    return PersonalizationThemeKind.Hero;
  }
  return PersonalizationThemeKind.Other;
}

export function themeAccentColor(kind: PersonalizationThemeKind | "", accentColor: string): string {
  if (!kind) {
    return accentColor || "var(--personalization-accent-default)";
  }
  switch (kind) {
    case PersonalizationThemeKind.Ballerina: {
      return "var(--personalization-accent-ballerina)";
    }
    case PersonalizationThemeKind.Butterfly: {
      return "var(--personalization-accent-butterfly)";
    }
    case PersonalizationThemeKind.Dinosaur: {
      return "var(--personalization-accent-dinosaur)";
    }
    case PersonalizationThemeKind.Garden: {
      return "var(--personalization-accent-garden)";
    }
    case PersonalizationThemeKind.Hero: {
      return "var(--personalization-accent-hero)";
    }
    case PersonalizationThemeKind.Princess: {
      return "var(--personalization-accent-princess)";
    }
    case PersonalizationThemeKind.Safari: {
      return "var(--personalization-accent-safari)";
    }
    case PersonalizationThemeKind.Unicorn: {
      return "var(--personalization-accent-unicorn)";
    }
    case PersonalizationThemeKind.Other: {
      return accentColor || "var(--personalization-accent-default)";
    }
  }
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
