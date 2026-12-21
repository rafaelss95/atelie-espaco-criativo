import type { Locator } from '@playwright/test';

const CHANNEL_MAXIMUM = 255;
const CONTRAST_BIAS = 0.05;
const GAMMA = 2.4;
const GAMMA_BIAS = 0.055;
const LINEAR_DIVISOR = 12.92;
const LINEAR_LIMIT = 0.03928;
const BLUE_WEIGHT = 0.0722;
const GREEN_WEIGHT = 0.7152;
const RED_WEIGHT = 0.2126;
const channelWeights = [RED_WEIGHT, GREEN_WEIGHT, BLUE_WEIGHT];
export const TRANSPARENT = 'rgba(0, 0, 0, 0)';

export function contrastRatio(one: string, other: string): number {
  const luminances = [luminanceOf(one), luminanceOf(other)];
  return (Math.max(...luminances) + CONTRAST_BIAS) / (Math.min(...luminances) + CONTRAST_BIAS);
}

export function styleOf(locator: Locator, property: string): Promise<string> {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

function linearChannel(channel: number): number {
  const value = channel / CHANNEL_MAXIMUM;
  return value <= LINEAR_LIMIT
    ? value / LINEAR_DIVISOR
    : ((value + GAMMA_BIAS) / (1 + GAMMA_BIAS)) ** GAMMA;
}

function luminanceOf(color: string): number {
  const channels = color.match(/[\d.]+/gu) ?? [];
  let luminance = 0;
  for (const [index, weight] of channelWeights.entries()) {
    luminance += weight * linearChannel(Number(channels[index]));
  }
  return luminance;
}
