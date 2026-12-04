import type { ProductId } from "#source/products.ts";
import { copy } from "#source/copy.ts";

export enum CatalogCategoryId {
  AssemblyKit = "kit-montagem",
  Baptism = "batizado",
  Birthday = "aniversario",
  GenderReveal = "cha-revelacao",
  Keepsakes = "keepsakes",
}

export type CatalogCategoryDefinition = {
  filterId: CatalogCategoryId;
  label: string;
};

export const catalogCategories: readonly CatalogCategoryDefinition[] = [
  { filterId: CatalogCategoryId.Birthday, label: copy.text.birthdayCategoryFilter },
  { filterId: CatalogCategoryId.Baptism, label: copy.text.baptismCategoryFilter },
  { filterId: CatalogCategoryId.GenderReveal, label: copy.text.genderRevealCategoryFilter },
  { filterId: CatalogCategoryId.AssemblyKit, label: copy.text.assemblyKitCategoryFilter },
  { filterId: CatalogCategoryId.Keepsakes, label: copy.text.keepsakesCategoryFilter },
];

export const catalogCategoryByProductId: Record<ProductId, CatalogCategoryId> = {
  baptismFavorsKit: CatalogCategoryId.Baptism,
  baptismGodparentsBox: CatalogCategoryId.Baptism,
  boysAdventureKit: CatalogCategoryId.Birthday,
  boysTableCombo: CatalogCategoryId.Birthday,
  bucketKit: CatalogCategoryId.Keepsakes,
  coloringKit: CatalogCategoryId.Keepsakes,
  easyAssemblyKit: CatalogCategoryId.AssemblyKit,
  genderRevealKit: CatalogCategoryId.GenderReveal,
  girlsBagsKit: CatalogCategoryId.Birthday,
  girlsLuxuryKit: CatalogCategoryId.Birthday,
  instagramFilters: CatalogCategoryId.Keepsakes,
  magicSlate: CatalogCategoryId.Keepsakes,
  miniCinemaKit: CatalogCategoryId.Keepsakes,
  partyTube: CatalogCategoryId.Keepsakes,
  piggyBank: CatalogCategoryId.Keepsakes,
  smallBoxes: CatalogCategoryId.Keepsakes,
  superPartyKit: CatalogCategoryId.Birthday,
  ziplockBag: CatalogCategoryId.Keepsakes,
};
