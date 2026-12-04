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

export function themeAccentHex(kind: PersonalizationThemeKind | "", accentHex: string): string {
  if (!kind) {
    return accentHex || "#e2588a";
  }
  switch (kind) {
    case PersonalizationThemeKind.Ballerina: {
      return "#c9b8ef";
    }
    case PersonalizationThemeKind.Butterfly: {
      return "#f4a0bb";
    }
    case PersonalizationThemeKind.Dinosaur: {
      return "#7da35a";
    }
    case PersonalizationThemeKind.Garden: {
      return "#8fb56a";
    }
    case PersonalizationThemeKind.Hero: {
      return "#24729e";
    }
    case PersonalizationThemeKind.Princess: {
      return "#e6b559";
    }
    case PersonalizationThemeKind.Safari: {
      return "#c9843a";
    }
    case PersonalizationThemeKind.Unicorn: {
      return "#d7c4ef";
    }
    case PersonalizationThemeKind.Other: {
      return accentHex || "#e2588a";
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
