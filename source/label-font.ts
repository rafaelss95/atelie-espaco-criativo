export enum LabelFont {
  ASAP_CONDENSED = 'asap-condensed',
  BREE_SERIF = 'bree-serif',
  COINY = 'coiny',
  COMIC_RELIEF = 'comic-relief',
  COOKIE = 'cookie',
  DELICIOUS_HANDRAWN = 'delicious-handrawn',
  GRAND_HOTEL = 'grand-hotel',
  KAUSHAN_SCRIPT = 'kaushan-script',
  LILITA_ONE = 'lilita-one',
  LOBSTER = 'lobster',
  MONTSERRAT = 'montserrat',
  PLAYPEN_SANS = 'playpen-sans',
  SOUR_GUMMY = 'sour-gummy',
}

export const labelFontFiles = {
  [LabelFont.ASAP_CONDENSED]: 'src/assets/fonts/asap-condensed.woff2',
  [LabelFont.BREE_SERIF]: 'src/assets/fonts/bree-serif.woff2',
  [LabelFont.COINY]: 'src/assets/fonts/coiny.woff2',
  [LabelFont.COMIC_RELIEF]: 'src/assets/fonts/comic-relief.woff2',
  [LabelFont.COOKIE]: 'src/assets/fonts/cookie.woff2',
  [LabelFont.DELICIOUS_HANDRAWN]: 'src/assets/fonts/delicious-handrawn.woff2',
  [LabelFont.GRAND_HOTEL]: 'src/assets/fonts/grand-hotel.woff2',
  [LabelFont.KAUSHAN_SCRIPT]: 'src/assets/fonts/kaushan-script.woff2',
  [LabelFont.LILITA_ONE]: 'src/assets/fonts/lilita-one.woff2',
  [LabelFont.LOBSTER]: 'src/assets/fonts/lobster.woff2',
  [LabelFont.MONTSERRAT]: 'src/assets/fonts/montserrat.woff2',
  [LabelFont.PLAYPEN_SANS]: 'src/assets/fonts/playpen-sans.woff2',
  [LabelFont.SOUR_GUMMY]: 'src/assets/fonts/sour-gummy.woff2',
} as const satisfies Record<LabelFont, string>;

export function labelFontVariable(font: LabelFont): `--font-label-${LabelFont}` {
  return `--font-label-${font}`;
}
