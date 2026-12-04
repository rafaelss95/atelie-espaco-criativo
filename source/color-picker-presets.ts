export enum CatalogSwatchKey {
  Eight = "8",
  Five = "5",
  Four = "4",
  Seven = "7",
  Six = "6",
}

export enum ColorPickerPreset {
  CatalogPreview = "catalog-preview",
  ComposerBackground = "composer-background",
  ComposerPrimary = "composer-primary",
  ProductPrimary = "product-primary",
}

export enum ColorPickerSwatchLabelKey {
  BackgroundBlueLabel = "backgroundBlueLabel",
  BackgroundGoldLabel = "backgroundGoldLabel",
  BackgroundLilacLabel = "backgroundLilacLabel",
  BackgroundPinkLabel = "backgroundPinkLabel",
  ColorBlue = "colorBlue",
  ColorGold = "colorGold",
  ColorGreen = "colorGreen",
  ColorLilac = "colorLilac",
  ColorPink = "colorPink",
}

export enum ComposerBackgroundKey {
  Azul = "azul",
  Dourado = "dourado",
  Lilas = "lilas",
  Rosa = "rosa",
}

export type ColorPickerSwatch = {
  ariaLabelKey: ColorPickerSwatchLabelKey;
  backgroundKey?: ComposerBackgroundKey;
  catalogSwatchKey?: CatalogSwatchKey;
  hex: string;
};

export const catalogPreviewSwatches: readonly ColorPickerSwatch[] = [
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorPink,
    catalogSwatchKey: CatalogSwatchKey.Four,
    hex: "#e2588a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorBlue,
    catalogSwatchKey: CatalogSwatchKey.Five,
    hex: "#24729e",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorGreen,
    catalogSwatchKey: CatalogSwatchKey.Six,
    hex: "#2f9d6a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorLilac,
    catalogSwatchKey: CatalogSwatchKey.Seven,
    hex: "#7a5ea7",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorGold,
    catalogSwatchKey: CatalogSwatchKey.Eight,
    hex: "#d2992f",
  },
];

export const composerBackgroundSwatches: readonly ColorPickerSwatch[] = [
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundPinkLabel,
    backgroundKey: ComposerBackgroundKey.Rosa,
    hex: "#e2588a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundBlueLabel,
    backgroundKey: ComposerBackgroundKey.Azul,
    hex: "#24729e",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundGoldLabel,
    backgroundKey: ComposerBackgroundKey.Dourado,
    hex: "#d2992f",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundLilacLabel,
    backgroundKey: ComposerBackgroundKey.Lilas,
    hex: "#7a5ea7",
  },
];

export const composerPrimarySwatches: readonly ColorPickerSwatch[] = [
  { ariaLabelKey: ColorPickerSwatchLabelKey.ColorPink, hex: "#e2588a" },
  { ariaLabelKey: ColorPickerSwatchLabelKey.ColorBlue, hex: "#24729e" },
  { ariaLabelKey: ColorPickerSwatchLabelKey.ColorGold, hex: "#d2992f" },
  { ariaLabelKey: ColorPickerSwatchLabelKey.ColorLilac, hex: "#7a5ea7" },
];
