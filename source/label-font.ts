export enum LabelFont {
  AKAYA_KANADAKA = 'akaya-kanadaka',
  BOOGALOO = 'boogaloo',
  CHEWY = 'chewy',
  COURGETTE = 'courgette',
  FREDOKA = 'fredoka',
  GRAND_HOTEL = 'grand-hotel',
  ITIM = 'itim',
  KAUSHAN_SCRIPT = 'kaushan-script',
  LILITA_ONE = 'lilita-one',
  LOBSTER = 'lobster',
  MONTSERRAT = 'montserrat',
  PODKOVA = 'podkova',
  SOFIA_SANS_CONDENSED = 'sofia-sans-condensed',
  SRIRACHA = 'sriracha',
}

export const labelFontFiles = {
  [LabelFont.AKAYA_KANADAKA]: 'src/assets/fonts/akaya-kanadaka.woff2',
  [LabelFont.BOOGALOO]: 'src/assets/fonts/boogaloo.woff2',
  [LabelFont.CHEWY]: 'src/assets/fonts/chewy.woff2',
  [LabelFont.COURGETTE]: 'src/assets/fonts/courgette.woff2',
  [LabelFont.FREDOKA]: 'src/assets/fonts/fredoka.woff2',
  [LabelFont.GRAND_HOTEL]: 'src/assets/fonts/grand-hotel.woff2',
  [LabelFont.ITIM]: 'src/assets/fonts/itim.woff2',
  [LabelFont.KAUSHAN_SCRIPT]: 'src/assets/fonts/kaushan-script.woff2',
  [LabelFont.LILITA_ONE]: 'src/assets/fonts/lilita-one.woff2',
  [LabelFont.LOBSTER]: 'src/assets/fonts/lobster.woff2',
  [LabelFont.MONTSERRAT]: 'src/assets/fonts/montserrat.woff2',
  [LabelFont.PODKOVA]: 'src/assets/fonts/podkova.woff2',
  [LabelFont.SOFIA_SANS_CONDENSED]: 'src/assets/fonts/sofia-sans-condensed.woff2',
  [LabelFont.SRIRACHA]: 'src/assets/fonts/sriracha.woff2',
} as const satisfies Record<LabelFont, string>;

export function labelFontVariable(font: LabelFont): `--font-label-${LabelFont}` {
  return `--font-label-${font}`;
}
