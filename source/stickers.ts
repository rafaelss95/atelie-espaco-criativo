import type { ColorPickerSwatch } from "#source/color-picker-presets.ts";
import { ColorPickerSwatchLabelKey, colorPickerSwatches } from "#source/color-picker-presets.ts";

export enum StickerName {
  Balloon = "balloon",
  Bow = "bow",
  Cake = "cake",
  Candle = "candle",
  Cloud = "cloud",
  Crown = "crown",
  Dove = "dove",
  Flag = "flag",
  Flower = "flower",
  Gift = "gift",
  Heart = "heart",
  MilkBox = "milk-box",
  PyramidBox = "pyramid-box",
  SmallBag = "small-bag",
  Star = "star",
  Teddy = "teddy",
}

export enum StickerTone {
  Azul = "azul",
  Dourado = "dourado",
  Lilas = "lilas",
  Rosa = "rosa",
  Verde = "verde",
}

export const STICKER_NAMES = Object.values(StickerName);
export const STICKER_TONES = Object.values(StickerTone);
function presetHex(
  swatches: readonly ColorPickerSwatch[],
  ariaLabelKey: ColorPickerSwatchLabelKey,
): string {
  const match = swatches.find((entry) => entry.ariaLabelKey === ariaLabelKey);
  if (!match) {
    throw new Error("missing swatch");
  }
  return match.hex;
}

export const STICKER_TONE_HEX: Record<StickerTone, string> = {
  [StickerTone.Azul]: presetHex(colorPickerSwatches, ColorPickerSwatchLabelKey.ColorBlue),
  [StickerTone.Dourado]: presetHex(colorPickerSwatches, ColorPickerSwatchLabelKey.ColorGold),
  [StickerTone.Lilas]: presetHex(colorPickerSwatches, ColorPickerSwatchLabelKey.ColorLilac),
  [StickerTone.Rosa]: presetHex(colorPickerSwatches, ColorPickerSwatchLabelKey.ColorPink),
  [StickerTone.Verde]: presetHex(colorPickerSwatches, ColorPickerSwatchLabelKey.ColorGreen),
};
export const STICKER_RIBBON_PROPERTIES = [
  "--sticker-ribbon-01",
  "--sticker-ribbon-02",
  "--sticker-ribbon-03",
  "--sticker-ribbon-04",
  "--sticker-ribbon-05",
  "--sticker-ribbon-06",
  "--sticker-ribbon-07",
  "--sticker-ribbon-08",
  "--sticker-ribbon-09",
  "--sticker-ribbon-10",
  "--sticker-ribbon-11",
  "--sticker-ribbon-12",
  "--sticker-ribbon-13",
] as const;

export const STICKER_TONE_PROPERTIES = [
  "--sticker-tone-01",
  "--sticker-tone-02",
  "--sticker-tone-03",
  "--sticker-tone-04",
  "--sticker-tone-05",
  "--sticker-tone-06",
  "--sticker-tone-07",
  "--sticker-tone-08",
  "--sticker-tone-09",
  "--sticker-tone-10",
  "--sticker-tone-11",
  "--sticker-tone-12",
  "--sticker-tone-13",
  "--sticker-tone-14",
  "--sticker-tone-15",
  "--sticker-tone-16",
  "--sticker-tone-17",
  "--sticker-tone-18",
  "--sticker-tone-19",
  "--sticker-tone-20",
  "--sticker-tone-21",
] as const;

export const STICKER_PAINT_PROPERTIES = [
  ...STICKER_RIBBON_PROPERTIES,
  ...STICKER_TONE_PROPERTIES,
] as const;

export function isStickerName(value: string): value is StickerName {
  return (STICKER_NAMES as readonly string[]).includes(value);
}

export function isStickerTone(value: string): value is StickerTone {
  return (STICKER_TONES as readonly string[]).includes(value);
}

export function normalizeStickerHex(hex: string): string {
  return hex.trim().toLowerCase();
}

export function stickerToneFromHex(hex: string): StickerTone | null {
  const normalized = normalizeStickerHex(hex);
  for (const tone of STICKER_TONES) {
    if (STICKER_TONE_HEX[tone] === normalized) {
      return tone;
    }
  }
  return null;
}

export function resolveStickerPaintColor(input: string): string {
  const normalized = normalizeStickerHex(input);
  const exactTone = stickerToneFromHex(normalized);
  if (exactTone) {
    return exactTone;
  }
  if (isStickerTone(normalized)) {
    return normalized;
  }
  if (normalized.startsWith("#")) {
    return normalized;
  }
  return StickerTone.Rosa;
}

export function stickerColorControlKey(input: string): string {
  return resolveStickerPaintColor(input);
}

export function stickerAssetPath(name: StickerName | string): string {
  return `assets/stickers/${name}.svg`;
}

export function stickerGraphicClass(tone: StickerTone | string): string {
  return `sticker-graphic sticker-tone-${tone}`;
}

export function stickerRasterKey(type: string, tone: string): string {
  return `${type}:${tone}`;
}

let stickerInstanceCount = 0;

export function nextStickerInstanceSuffix(): string {
  stickerInstanceCount += 1;
  return `sticker-${stickerInstanceCount}`;
}

export function uniquifyStickerSvgIds(svg: string, suffix: string): string {
  const ids = [
    ...new Set([...svg.matchAll(/\sid="([^"]+)"/gu)].flatMap((match) => match.slice(1))),
  ].sort((left, right) => right.length - left.length);
  let result = svg;
  for (const id of ids) {
    const unique = `${id}-${suffix}`;
    result = result
      .replaceAll(`id="${id}"`, `id="${unique}"`)
      .replaceAll(`url(#${id})`, `url(#${unique})`)
      .replaceAll(`url("#${id}")`, `url("#${unique}")`)
      .replaceAll(`url('#${id}')`, `url('#${unique}')`)
      .replaceAll(`href="#${id}"`, `href="#${unique}"`);
  }
  return result;
}
