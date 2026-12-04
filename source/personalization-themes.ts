import { copy } from "#source/copy.ts";
import { PersonalizationThemeKind } from "#source/personalization-theme-kind.ts";

const personalizationThemeCopyKeyByKind: Record<PersonalizationThemeKind, keyof typeof copy.text> =
  {
    [PersonalizationThemeKind.Ballerina]: "themeBallerina",
    [PersonalizationThemeKind.Butterfly]: "themeButterfly",
    [PersonalizationThemeKind.Dinosaur]: "themeDinosaur",
    [PersonalizationThemeKind.Garden]: "themeGarden",
    [PersonalizationThemeKind.Hero]: "themeHero",
    [PersonalizationThemeKind.Other]: "themeLabel",
    [PersonalizationThemeKind.Princess]: "themePrincess",
    [PersonalizationThemeKind.Safari]: "themeSafari",
    [PersonalizationThemeKind.Unicorn]: "themeUnicorn",
  };

const personalizationThemeKindByLabel = new Map<string, PersonalizationThemeKind>(
  (
    Object.entries(personalizationThemeCopyKeyByKind) as [
      PersonalizationThemeKind,
      keyof typeof copy.text,
    ][]
  )
    .filter(([kind]) => kind !== PersonalizationThemeKind.Other)
    .map(([kind, key]) => [copy.text[key].trim().toLowerCase(), kind]),
);

export function resolvePersonalizationThemeKind(theme: string): PersonalizationThemeKind | "" {
  const value = theme.trim().toLowerCase();
  if (!value) {
    return "";
  }
  return personalizationThemeKindByLabel.get(value) ?? PersonalizationThemeKind.Other;
}
