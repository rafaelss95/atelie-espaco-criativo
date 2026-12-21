const BLUE_HUE_OFFSET = 4;
const CHANNEL_MAXIMUM = 255;
const FULL_CIRCLE_IN_DEGREES = 360;
const GREEN_HUE_OFFSET = 2;
const GREEN_HUE_RANGE_IN_DEGREES = { end: 165, start: 70 };
const HEX_COLOR_PATTERN = /#[\da-f]{6}\b/giu;
const HEX_DIGIT_PATTERN = /^#?(?<red>[\da-f]{2})(?<green>[\da-f]{2})(?<blue>[\da-f]{2})/iu;
const HEX_PAIR_LENGTH = 2;
const HEX_RADIX = 16;
const HALF = 0.5;
const HUE_PAIR = 2;
const HUE_SECTOR_COUNT = 6;
const HUE_SECTOR_IN_DEGREES = 60;
const LIGHTNESS_RANGE = 2;
const LIGHTNESS_MIDDLE = 0.5;
const PALE_LIGHTNESS = 0.96;
const PALE_SATURATION = 0.12;
const PINK_HUE_RANGE_IN_DEGREES = { end: 22, start: 300 };
const ROSE_HUE_IN_DEGREES = 338;
const WASH_SATURATION = { floor: 0.08, maximum: 0.7, minimum: 0.2 };

export function hexFromHsl({ hue, lightness, saturation }: HslColor): string {
  const chroma = (1 - Math.abs(lightness / HALF - 1)) * saturation;
  const sector = wrappedHue(hue) / HUE_SECTOR_IN_DEGREES;
  const second = chroma * (1 - Math.abs((sector % HUE_PAIR) - 1));
  const sectorChannels = [
    [chroma, second, 0],
    [second, chroma, 0],
    [0, chroma, second],
    [0, second, chroma],
    [second, 0, chroma],
    [chroma, 0, second],
  ] as const;
  const [red = 0, green = 0, blue = 0] =
    sectorChannels[Math.min(HUE_SECTOR_COUNT - 1, Math.floor(sector))] ?? [];
  const match = lightness - chroma * HALF;
  return `#${[red, green, blue].map((channel) => hexPair(channel + match)).join('')}`;
}

export function hslFromHex(hex: string): HslColor {
  const { blue = '', green = '', red = '' } = HEX_DIGIT_PATTERN.exec(hex)?.groups ?? {};
  if (red.length === 0) {
    return { hue: 0, lightness: 0, saturation: 0 };
  }
  const channels = {
    blue: Number.parseInt(blue, HEX_RADIX) / CHANNEL_MAXIMUM,
    green: Number.parseInt(green, HEX_RADIX) / CHANNEL_MAXIMUM,
    red: Number.parseInt(red, HEX_RADIX) / CHANNEL_MAXIMUM,
  };
  const highest = Math.max(channels.red, channels.green, channels.blue);
  const lowest = Math.min(channels.red, channels.green, channels.blue);
  const lightness = (highest + lowest) * HALF;
  const spread = highest - lowest;
  if (spread === 0) {
    return { hue: 0, lightness, saturation: 0 };
  }
  const saturation =
    lightness > LIGHTNESS_MIDDLE
      ? spread / (LIGHTNESS_RANGE - highest - lowest)
      : spread / (highest + lowest);
  return { hue: channelHue(channels, highest, spread), lightness, saturation };
}

export function recolorSvgText(svgText: string, targetHue: number): string {
  return svgText.replaceAll(HEX_COLOR_PATTERN, (hex) => shiftKitColor(hex, targetHue));
}

export function shiftKitColor(hex: string, targetHue: number): string {
  const color = hslFromHex(hex);
  const isPale = color.saturation < PALE_SATURATION || color.lightness > PALE_LIGHTNESS;
  const isGreen =
    color.hue >= GREEN_HUE_RANGE_IN_DEGREES.start && color.hue <= GREEN_HUE_RANGE_IN_DEGREES.end;
  if (isPale || isGreen) {
    return hex;
  }
  const isPink =
    color.hue >= PINK_HUE_RANGE_IN_DEGREES.start || color.hue <= PINK_HUE_RANGE_IN_DEGREES.end;
  const hue = isPink ? wrappedHue(color.hue + targetHue - ROSE_HUE_IN_DEGREES) : targetHue;
  return hexFromHsl({ ...color, hue });
}

export function washedStopColor(stopColor: string, background: HslColor): string {
  const stop = hslFromHex(stopColor);
  const saturation =
    background.saturation < WASH_SATURATION.floor
      ? stop.saturation
      : Math.max(WASH_SATURATION.minimum, Math.min(WASH_SATURATION.maximum, stop.saturation));
  return hexFromHsl({ hue: background.hue, lightness: stop.lightness, saturation });
}

function channelHue(channels: RgbChannels, highest: number, spread: number): number {
  const { blue, green, red } = channels;
  let sector = (red - green) / spread + BLUE_HUE_OFFSET;
  if (highest === red) {
    sector = ((green - blue) / spread) % HUE_SECTOR_COUNT;
  } else if (highest === green) {
    sector = (blue - red) / spread + GREEN_HUE_OFFSET;
  }
  return wrappedHue(sector * HUE_SECTOR_IN_DEGREES);
}

function hexPair(channel: number): string {
  return Math.round(channel * CHANNEL_MAXIMUM)
    .toString(HEX_RADIX)
    .padStart(HEX_PAIR_LENGTH, '0');
}

function wrappedHue(hue: number): number {
  return ((hue % FULL_CIRCLE_IN_DEGREES) + FULL_CIRCLE_IN_DEGREES) % FULL_CIRCLE_IN_DEGREES;
}

export type HslColor = { hue: number; lightness: number; saturation: number };

type RgbChannels = { blue: number; green: number; red: number };
