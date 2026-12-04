import type {
  PersonalizationArtSlice,
  PersonalizationPreviewPlaceholders,
} from "#source/personalization-preview.ts";
import {
  personalizationDisplayFontFamily,
  personalizationLabelAgeBadgeMaxWidthInPixels,
  personalizationLabelNameMaxWidthInPixels,
  personalizationLabelNameMinimumFontSizeInPixels,
  personalizationLabelNameStartFontSizeInPixels,
  resolvePersonalizationAgeDisplay,
  resolvePersonalizationNameDisplay,
  themeAccentColor,
} from "#source/personalization-preview.ts";
import { resolvePersonalizationThemeKind } from "#source/personalization-themes.ts";

const centerDivisor = 2;
const personalizationPlatePulseClass = "art-on-piece--pulse";
const ageBadgeHeightInPixels = 18;
const ageBadgePaddingInPixels = 10;
const ageBadgeFontSizeInPixels = 10;
const ageBadgeMinimumWidthInPixels = 44;
const labelCardHeightInPixels = 44;
const labelCardWidthInPixels = 84;
const nameLineSpacingFactor = 1.15;

type SvgFactory = {
  create: (name: string) => Element;
  root: SVGSVGElement;
};

function svgNode(factory: SvgFactory, name: string): Element {
  return factory.create(name);
}

function fitSingleLineText(
  node: SVGTextElement,
  maxWidth: number,
  startSize: number,
  minimumSize: number,
): void {
  if (!node.getComputedTextLength) {
    return;
  }
  let size = startSize;
  node.setAttribute("font-size", String(size));
  while (size > minimumSize && node.getComputedTextLength() > maxWidth) {
    size -= 1;
    node.setAttribute("font-size", String(size));
  }
}

function splitNameLines(text: string): [string] | [string, string] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return [text.trim()];
  }
  const midpoint = Math.ceil(words.length / centerDivisor);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
}

function layoutNameText(node: SVGTextElement, text: string): void {
  node.replaceChildren();
  const lines = splitNameLines(text);
  let size = personalizationLabelNameStartFontSizeInPixels;
  const tryFit = (): boolean => {
    node.replaceChildren();
    node.setAttribute("font-size", String(size));
    if (lines.length === 1) {
      node.textContent = lines[0];
      return node.getComputedTextLength() <= personalizationLabelNameMaxWidthInPixels;
    }
    const startY = -((lines.length - 1) * nameLineSpacingFactor * size) / centerDivisor;
    lines.forEach((line, index) => {
      const span = node.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "tspan");
      span.setAttribute("x", "0");
      span.setAttribute("dy", index === 0 ? String(startY) : String(size * nameLineSpacingFactor));
      span.textContent = line;
      node.appendChild(span);
    });
    const longest = Math.max(
      ...[...node.querySelectorAll("tspan")].map((span) =>
        (span as SVGTSpanElement).getComputedTextLength
          ? (span as SVGTSpanElement).getComputedTextLength()
          : 0,
      ),
    );
    return longest <= personalizationLabelNameMaxWidthInPixels;
  };
  while (size > personalizationLabelNameMinimumFontSizeInPixels && !tryFit()) {
    size -= 1;
  }
  if (lines.length === 1) {
    fitSingleLineText(
      node,
      personalizationLabelNameMaxWidthInPixels,
      size,
      personalizationLabelNameMinimumFontSizeInPixels,
    );
  }
}

function syncAgeBadgeGeometry(
  badge: SVGGElement,
  label: string,
  accent: string,
  isPlaceholder: boolean,
): void {
  const background = badge.querySelector(".art-age-badge-background") as SVGRectElement | null;
  const text = badge.querySelector(".art-age") as SVGTextElement | null;
  if (!background || !text) {
    return;
  }
  text.textContent = label;
  text.setAttribute(
    "fill",
    isPlaceholder
      ? "var(--personalization-placeholder-muted)"
      : "var(--personalization-label-on-accent)",
  );
  text.setAttribute("font-size", String(ageBadgeFontSizeInPixels));
  text.setAttribute("font-weight", "800");
  fitSingleLineText(
    text,
    personalizationLabelAgeBadgeMaxWidthInPixels,
    ageBadgeFontSizeInPixels,
    personalizationLabelNameMinimumFontSizeInPixels,
  );
  const width = Math.max(
    text.getComputedTextLength() + ageBadgePaddingInPixels * centerDivisor,
    ageBadgeMinimumWidthInPixels,
  );
  background.setAttribute("x", String(-width / centerDivisor));
  background.setAttribute("y", String(-ageBadgeHeightInPixels / centerDivisor));
  background.setAttribute("width", String(width));
  background.setAttribute("height", String(ageBadgeHeightInPixels));
  background.setAttribute("rx", "9");
  background.setAttribute(
    "fill",
    isPlaceholder ? "var(--personalization-age-badge-placeholder)" : accent,
  );
  background.setAttribute("opacity", isPlaceholder ? "0.82" : "1");
}

export function mountPersonalizationLabelPlate(
  factory: SvgFactory,
  plate: SVGGElement,
  state: PersonalizationArtSlice,
  placeholders: PersonalizationPreviewPlaceholders,
): void {
  const kind = resolvePersonalizationThemeKind(state.theme);
  const accent = themeAccentColor(kind, state.color);
  plate.setAttribute("class", "art-on-piece");
  const card = svgNode(factory, "rect") as SVGRectElement;
  card.setAttribute("class", "art-label-card");
  card.setAttribute("x", String(-labelCardWidthInPixels / centerDivisor));
  card.setAttribute("y", String(-labelCardHeightInPixels / centerDivisor));
  card.setAttribute("width", String(labelCardWidthInPixels));
  card.setAttribute("height", String(labelCardHeightInPixels));
  card.setAttribute("rx", "14");
  card.setAttribute("fill", "var(--color-neutral-110)");
  card.setAttribute("stroke", accent);
  card.setAttribute("stroke-width", "2.2");
  card.setAttribute("opacity", "0.96");
  plate.appendChild(card);
  const name = svgNode(factory, "text") as SVGTextElement;
  name.setAttribute("class", "art-name");
  name.setAttribute("text-anchor", "middle");
  name.setAttribute("y", "-6");
  name.setAttribute("font-family", personalizationDisplayFontFamily);
  name.setAttribute("font-weight", "900");
  name.setAttribute("letter-spacing", "0.02em");
  plate.appendChild(name);
  const badge = svgNode(factory, "g") as SVGGElement;
  badge.setAttribute("class", "art-age-badge");
  badge.setAttribute("transform", "translate(0 12)");
  const badgeBackground = svgNode(factory, "rect") as SVGRectElement;
  badgeBackground.setAttribute("class", "art-age-badge-background");
  badge.appendChild(badgeBackground);
  const ageText = svgNode(factory, "text") as SVGTextElement;
  ageText.setAttribute("class", "art-age");
  ageText.setAttribute("text-anchor", "middle");
  ageText.setAttribute("dominant-baseline", "middle");
  ageText.setAttribute("y", "1");
  ageText.setAttribute("font-family", personalizationDisplayFontFamily);
  badge.appendChild(ageText);
  plate.appendChild(badge);
  syncPersonalizationArtCopy(factory.root, state, placeholders);
}

export function syncPersonalizationArtCopy(
  svg: SVGSVGElement,
  state: PersonalizationArtSlice,
  placeholders: PersonalizationPreviewPlaceholders,
): void {
  const kind = resolvePersonalizationThemeKind(state.theme);
  const accent = themeAccentColor(kind, state.color);
  svg.setAttribute("data-personalization-theme", kind || "none");
  const stage = svg.closest(".product-stage");
  if (stage instanceof HTMLElement) {
    stage.dataset.personalizationTheme = kind || "none";
  }
  const plate = svg.querySelector(".art-on-piece");
  const card = svg.querySelector(".art-label-card") as SVGRectElement | null;
  if (card) {
    card.setAttribute("stroke", accent);
  }
  const name = svg.querySelector(".art-name") as SVGTextElement | null;
  const badge = svg.querySelector(".art-age-badge") as SVGGElement | null;
  const nameDisplay = resolvePersonalizationNameDisplay(state.name, placeholders);
  const ageDisplay = resolvePersonalizationAgeDisplay(state.age, placeholders);
  if (name) {
    layoutNameText(name, nameDisplay.text);
    name.setAttribute(
      "fill",
      nameDisplay.isPlaceholder
        ? "var(--personalization-name-placeholder)"
        : "var(--personalization-name-ink)",
    );
    name.toggleAttribute("data-placeholder", nameDisplay.isPlaceholder);
  }
  if (badge) {
    syncAgeBadgeGeometry(badge, ageDisplay.text, accent, ageDisplay.isPlaceholder);
  }
  const themeMark = svg.querySelector(".art-theme-mark");
  if (themeMark) {
    themeMark.setAttribute("display", kind ? "" : "none");
    themeMark.setAttribute("data-kind", kind || "");
  }
  if (plate instanceof SVGGElement) {
    plate.toggleAttribute(
      "hidden",
      nameDisplay.isPlaceholder && ageDisplay.isPlaceholder,
    );
    pulsePersonalizationPlate(plate);
  }
}

export function pulsePersonalizationPlate(plate: SVGGElement): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  plate.classList.remove(personalizationPlatePulseClass);
  void plate.getBoundingClientRect();
  plate.classList.add(personalizationPlatePulseClass);
}
