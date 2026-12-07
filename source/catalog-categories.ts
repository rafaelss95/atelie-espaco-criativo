import type { ProductId } from "#source/products.ts";
import { copy } from "#source/copy.ts";

export enum CatalogCategoryId {
  ASSEMBLY_KIT = "kit-montagem",
  BAPTISM = "batizado",
  BIRTHDAY = "aniversario",
  GENDER_REVEAL = "cha-revelacao",
  KEEPSAKES = "lembrancinhas",
}

export type CatalogCategoryDefinition = {
  filterId: CatalogCategoryId;
  label: string;
};

export const catalogCategories: readonly CatalogCategoryDefinition[] = [
  { filterId: CatalogCategoryId.BIRTHDAY, label: copy.text.birthdayCategoryFilter },
  { filterId: CatalogCategoryId.BAPTISM, label: copy.text.baptismCategoryFilter },
  { filterId: CatalogCategoryId.GENDER_REVEAL, label: copy.text.genderRevealCategoryFilter },
  { filterId: CatalogCategoryId.ASSEMBLY_KIT, label: copy.text.assemblyKitCategoryFilter },
  { filterId: CatalogCategoryId.KEEPSAKES, label: copy.text.keepsakesCategoryFilter },
];

export const catalogCategoryByProductId: Record<ProductId, CatalogCategoryId> = {
  baptismFavorsKit: CatalogCategoryId.BAPTISM,
  baptismGodparentsBox: CatalogCategoryId.BAPTISM,
  boysAdventureKit: CatalogCategoryId.BIRTHDAY,
  boysTableCombo: CatalogCategoryId.BIRTHDAY,
  bucketKit: CatalogCategoryId.KEEPSAKES,
  coloringKit: CatalogCategoryId.KEEPSAKES,
  easyAssemblyKit: CatalogCategoryId.ASSEMBLY_KIT,
  genderRevealKit: CatalogCategoryId.GENDER_REVEAL,
  girlsBagsKit: CatalogCategoryId.BIRTHDAY,
  girlsLuxuryKit: CatalogCategoryId.BIRTHDAY,
  instagramFilters: CatalogCategoryId.KEEPSAKES,
  magicSlate: CatalogCategoryId.KEEPSAKES,
  miniCinemaKit: CatalogCategoryId.KEEPSAKES,
  partyTube: CatalogCategoryId.KEEPSAKES,
  piggyBank: CatalogCategoryId.KEEPSAKES,
  smallBoxes: CatalogCategoryId.KEEPSAKES,
  superPartyKit: CatalogCategoryId.BIRTHDAY,
  ziplockBag: CatalogCategoryId.KEEPSAKES,
};
