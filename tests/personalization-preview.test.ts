import { describe, expect, test } from "vitest";
import {
  formatPersonalizationAgeLabel,
} from "#source/personalization-preview.ts";
import { PersonalizationThemeKind } from "#source/personalization-theme-kind.ts";
import { resolvePersonalizationThemeKind } from "#source/personalization-themes.ts";

describe("personalization preview helpers", () => {
  test("formats age labels for badges", () => {
    expect(formatPersonalizationAgeLabel("")).toBe("");
    expect(formatPersonalizationAgeLabel("1")).toBe("1 ano");
    expect(formatPersonalizationAgeLabel("3")).toBe("3 anos");
    expect(formatPersonalizationAgeLabel("5 anos")).toBe("5 anos");
    expect(formatPersonalizationAgeLabel("ano 3")).toBe("Ano 3");
  });
  test("resolves theme kinds including garden party names", () => {
    expect(resolvePersonalizationThemeKind("Jardim")).toBe(PersonalizationThemeKind.Garden);
    expect(resolvePersonalizationThemeKind("Jardim Encantado")).toBe(
      PersonalizationThemeKind.Garden,
    );
    expect(resolvePersonalizationThemeKind("Bailarina")).toBe(PersonalizationThemeKind.Ballerina);
    expect(resolvePersonalizationThemeKind("Borboletas")).toBe(PersonalizationThemeKind.Butterfly);
    expect(resolvePersonalizationThemeKind("Princesa")).toBe(PersonalizationThemeKind.Princess);
  });
});
