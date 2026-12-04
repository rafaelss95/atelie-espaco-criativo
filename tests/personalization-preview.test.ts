import { describe, expect, test } from "vitest";
import {
  formatPersonalizationAgeLabel,
  resolvePersonalizationAgeDisplay,
  resolvePersonalizationNameDisplay,
  themeAccentColor,
} from "#source/personalization-preview.ts";
import { PersonalizationThemeKind } from "#source/personalization-theme-kind.ts";
import { resolvePersonalizationThemeKind } from "#source/personalization-themes.ts";

const placeholders = { age: "Idade", name: "Nome" };

describe("personalization preview helpers", () => {
  test("formats age labels for badges", () => {
    expect(formatPersonalizationAgeLabel("")).toBe("");
    expect(formatPersonalizationAgeLabel("1")).toBe("1 ano");
    expect(formatPersonalizationAgeLabel("3")).toBe("3 anos");
    expect(formatPersonalizationAgeLabel("5 anos")).toBe("5 anos");
    expect(formatPersonalizationAgeLabel("ano 3")).toBe("Ano 3");
    expect(formatPersonalizationAgeLabel("ano 1")).toBe("1 ano");
    expect(formatPersonalizationAgeLabel("festa de 1 ano")).toBe("festa de 1 ano");
    expect(formatPersonalizationAgeLabel("sem numero")).toBe("sem numero");
  });
  test("resolves theme kinds including garden party names", () => {
    expect(resolvePersonalizationThemeKind("Jardim")).toBe(PersonalizationThemeKind.Garden);
    expect(resolvePersonalizationThemeKind("Jardim Encantado")).toBe(
      PersonalizationThemeKind.Other,
    );
    expect(resolvePersonalizationThemeKind("Bailarina")).toBe(PersonalizationThemeKind.Ballerina);
    expect(resolvePersonalizationThemeKind("Borboletas")).toBe(PersonalizationThemeKind.Butterfly);
    expect(resolvePersonalizationThemeKind("Princesa")).toBe(PersonalizationThemeKind.Princess);
  });
  test("maps theme accents and placeholder display values", () => {
    expect(themeAccentColor("", "")).toBe("var(--personalization-accent-default)");
    expect(themeAccentColor("", "#abc")).toBe("#abc");
    expect(themeAccentColor(PersonalizationThemeKind.Ballerina, "")).toBe(
      "var(--personalization-accent-ballerina)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Butterfly, "")).toBe(
      "var(--personalization-accent-butterfly)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Dinosaur, "")).toBe(
      "var(--personalization-accent-dinosaur)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Garden, "")).toBe(
      "var(--personalization-accent-garden)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Hero, "")).toBe(
      "var(--personalization-accent-hero)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Princess, "")).toBe(
      "var(--personalization-accent-princess)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Safari, "")).toBe(
      "var(--personalization-accent-safari)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Unicorn, "")).toBe(
      "var(--personalization-accent-unicorn)",
    );
    expect(themeAccentColor(PersonalizationThemeKind.Other, "#def")).toBe("#def");
    expect(resolvePersonalizationNameDisplay("  Ana  ", placeholders)).toEqual({
      isPlaceholder: false,
      text: "Ana",
    });
    expect(resolvePersonalizationNameDisplay("", placeholders)).toEqual({
      isPlaceholder: true,
      text: "Nome",
    });
    expect(resolvePersonalizationAgeDisplay("2", placeholders)).toEqual({
      isPlaceholder: false,
      text: "2 anos",
    });
    expect(resolvePersonalizationAgeDisplay("", placeholders)).toEqual({
      isPlaceholder: true,
      text: "Idade",
    });
  });
});
