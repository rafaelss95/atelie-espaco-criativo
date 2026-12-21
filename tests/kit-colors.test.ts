import { expect, test } from 'vitest';
import {
  hexFromHsl,
  hslFromHex,
  recolorSvgText,
  shiftKitColor,
  washedStopColor,
} from '#source/kit-colors.ts';

const BLUE_HUE_IN_DEGREES = 210;
const HUE_TOLERANCE_IN_DEGREES = 1;
const HIGHEST_CHANNEL = 255;
const MIDDLE_GRAY_CHANNEL = 128;
const PINK_SHIFTED_HUE_IN_DEGREES = 212;

test('converts a color to hue, saturation and lightness and back', () => {
  for (const hex of ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff', '#336699']) {
    expect(hexFromHsl(hslFromHex(hex))).toBe(hex);
  }
  expect(hslFromHex('#808080')).toStrictEqual({
    hue: 0,
    lightness: MIDDLE_GRAY_CHANNEL / HIGHEST_CHANNEL,
    saturation: 0,
  });
  expect(hslFromHex('var(--color)')).toStrictEqual({ hue: 0, lightness: 0, saturation: 0 });
});

test('moves the colors of a kit to the chosen hue and keeps pale and green parts', () => {
  expect(shiftKitColor('#f8f8f8', BLUE_HUE_IN_DEGREES)).toBe('#f8f8f8');
  expect(shiftKitColor('#33cc33', BLUE_HUE_IN_DEGREES)).toBe('#33cc33');
  expect(
    hueDistance(shiftKitColor('#cc3366', BLUE_HUE_IN_DEGREES), PINK_SHIFTED_HUE_IN_DEGREES),
  ).toBeLessThan(HUE_TOLERANCE_IN_DEGREES);
  expect(
    hueDistance(shiftKitColor('#cc9933', BLUE_HUE_IN_DEGREES), BLUE_HUE_IN_DEGREES),
  ).toBeLessThan(HUE_TOLERANCE_IN_DEGREES);
  expect(recolorSvgText('<rect fill="#33cc33"/>', BLUE_HUE_IN_DEGREES)).toBe(
    '<rect fill="#33cc33"/>',
  );
});

test('washes a background stop with the hue of the chosen background', () => {
  const background = hslFromHex('#3366cc');
  expect(hueDistance(washedStopColor('#ffccdd', background), background.hue)).toBeLessThan(
    HUE_TOLERANCE_IN_DEGREES,
  );
  const grayWash = washedStopColor('#ffccdd', hslFromHex('#808080'));
  expect(hslFromHex(grayWash).saturation).toBeCloseTo(1);
});

function hueDistance(hex: string, hue: number): number {
  return Math.abs(hslFromHex(hex).hue - hue);
}
