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
  ProductBackground = "product-background",
  ProductPrimary = "product-primary",
}

export enum ColorPickerSwatchLabelKey {
  BackgroundBlueLabel = "backgroundBlueLabel",
  BackgroundGoldLabel = "backgroundGoldLabel",
  BackgroundGreenLabel = "backgroundGreenLabel",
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
  Verde = "verde",
}

export type ColorPickerSwatch = {
  ariaLabelKey: ColorPickerSwatchLabelKey;
  backgroundKey?: ComposerBackgroundKey;
  catalogSwatchKey?: CatalogSwatchKey;
  hex: string;
};

export const colorPickerSwatches: readonly ColorPickerSwatch[] = [
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorPink,
    backgroundKey: ComposerBackgroundKey.Rosa,
    catalogSwatchKey: CatalogSwatchKey.Four,
    hex: "#e2588a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorBlue,
    backgroundKey: ComposerBackgroundKey.Azul,
    catalogSwatchKey: CatalogSwatchKey.Five,
    hex: "#24729e",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorGreen,
    backgroundKey: ComposerBackgroundKey.Verde,
    catalogSwatchKey: CatalogSwatchKey.Six,
    hex: "#2f9d6a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorLilac,
    backgroundKey: ComposerBackgroundKey.Lilas,
    catalogSwatchKey: CatalogSwatchKey.Seven,
    hex: "#7a5ea7",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.ColorGold,
    backgroundKey: ComposerBackgroundKey.Dourado,
    catalogSwatchKey: CatalogSwatchKey.Eight,
    hex: "#d2992f",
  },
];

export const colorPickerBackgroundSwatches: readonly ColorPickerSwatch[] = [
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
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundGreenLabel,
    backgroundKey: ComposerBackgroundKey.Verde,
    hex: "#2f9d6a",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundLilacLabel,
    backgroundKey: ComposerBackgroundKey.Lilas,
    hex: "#7a5ea7",
  },
  {
    ariaLabelKey: ColorPickerSwatchLabelKey.BackgroundGoldLabel,
    backgroundKey: ComposerBackgroundKey.Dourado,
    hex: "#d2992f",
  },
];
