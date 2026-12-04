import type { CopyTextKey } from "#source/copy.ts";
import type { ProductId, ProductRouteSlug } from "#source/products.ts";

export type ProductPageContent = {
  differentialDetailKey: CopyTextKey;
  finishingDetailKey: CopyTextKey;
  imageAltKey: CopyTextKey;
  imageSrc: string;
  includesDetailKey: CopyTextKey;
  titleKey: CopyTextKey;
};

export const productPageRouteSlugById = {
  baptismFavorsKit: "kit-lembrancinhas-batizado",
  baptismGodparentsBox: "caixa-padrinhos-batizado",
  boysAdventureKit: "kit-festa-aventura-meninos",
  boysTableCombo: "combo-mesa-meninos",
  bucketKit: "kit-diversao-balde",
  coloringKit: "kit-de-colorir",
  easyAssemblyKit: "kit-montagem-facil",
  genderRevealKit: "kit-cha-revelacao",
  girlsBagsKit: "kit-sacolinhas-meninas",
  girlsLuxuryKit: "kit-festa-luxo-meninas",
  instagramFilters: "filtros-instagram",
  magicSlate: "lousa-magica",
  miniCinemaKit: "kit-cineminha",
  partyTube: "tubete",
  piggyBank: "cofrinho",
  smallBoxes: "caixinhas",
  superPartyKit: "super-kit-festa",
  ziplockBag: "saquinho-ziplock",
} as const satisfies Record<ProductId, ProductRouteSlug>;

export const productPageContentById = {
  baptismFavorsKit: {
    differentialDetailKey: "baptismKeepsakesDifferentialDetail",
    finishingDetailKey: "baptismKeepsakesFinishingDetail",
    imageAltKey: "baptismKitCarouselImageAlt",
    imageSrc: "/assets/products/05-baptism-kit.svg",
    includesDetailKey: "baptismKeepsakesFinishingDetail",
    titleKey: "baptismKeepsakesTitle",
  },
  baptismGodparentsBox: {
    differentialDetailKey: "godparentBoxDifferentialDetail",
    finishingDetailKey: "godparentBoxFinishingDetail",
    imageAltKey: "luxuryBoxIllustrationAlt",
    imageSrc: "/assets/products/06-baptism-godparents.svg",
    includesDetailKey: "godparentBoxIncludesDetail",
    titleKey: "godparentInvitationBoxTitle",
  },
  boysAdventureKit: {
    differentialDetailKey: "adventurePartyKitDifferentialDetail",
    finishingDetailKey: "adventurePartyKitIncludesDetail",
    imageAltKey: "superPartyKitImageAlt",
    imageSrc: "/assets/products/03-boys-adventure.svg",
    includesDetailKey: "adventurePartyKitIncludesDetail",
    titleKey: "adventurePartyKitTitle",
  },
  boysTableCombo: {
    differentialDetailKey: "cakeTableComboDifferentialDetail",
    finishingDetailKey: "cakeTableComboFinishingDetail",
    imageAltKey: "designOption2ShowcaseIllustrationAlt",
    imageSrc: "/assets/products/04-boys-combo.svg",
    includesDetailKey: "cakeTableComboFinishingDetail",
    titleKey: "cakeTableComboTitle",
  },
  bucketKit: {
    differentialDetailKey: "bucketFunKitDifferentialDetail",
    finishingDetailKey: "bucketFunKitFinishingDetail",
    imageAltKey: "bucketFunKitImageAlt",
    imageSrc: "/assets/products/14-bucket.svg",
    includesDetailKey: "bucketFunKitIncludesDetail",
    titleKey: "bucketFunKitTitle",
  },
  coloringKit: {
    differentialDetailKey: "coloringKitPartyBagFillDetail",
    finishingDetailKey: "coloringKitFinishingDetail",
    imageAltKey: "coloringKitImageAlt",
    imageSrc: "/assets/products/18-coloring-kit.svg",
    includesDetailKey: "coloringKitIncludesDetail",
    titleKey: "coloringKitHeading",
  },
  easyAssemblyKit: {
    differentialDetailKey: "easyAssemblyKitDifferentialDetail",
    finishingDetailKey: "easyAssemblyKitIncludesDetail",
    imageAltKey: "designOption2ShowcaseIllustrationAlt",
    imageSrc: "/assets/products/08-assembly-kit.svg",
    includesDetailKey: "easyAssemblyKitIncludesDetail",
    titleKey: "easyAssemblyKitTitle",
  },
  genderRevealKit: {
    differentialDetailKey: "genderRevealBearsDifferentialDetail",
    finishingDetailKey: "genderRevealBearsFinishingDetail",
    imageAltKey: "baptismKitCarouselImageAlt",
    imageSrc: "/assets/products/07-gender-reveal.svg",
    includesDetailKey: "genderRevealBearsFinishingDetail",
    titleKey: "genderRevealBearsKitTitle",
  },
  girlsBagsKit: {
    differentialDetailKey: "partyBagsDifferentialDetail",
    finishingDetailKey: "partyBagsFinishingDetail",
    imageAltKey: "littleBoxesImageAlt",
    imageSrc: "/assets/products/02-girls-bags.svg",
    includesDetailKey: "partyBagsIncludesDetail",
    titleKey: "partyBagsKitTitle",
  },
  girlsLuxuryKit: {
    differentialDetailKey: "luxuryPartyKitFinishingDetail",
    finishingDetailKey: "luxuryPartyKitIncludesDetail",
    imageAltKey: "luxuryBoxIllustrationAlt",
    imageSrc: "/assets/products/01-girls-luxury-kit.svg",
    includesDetailKey: "luxuryPartyKitIncludesDetail",
    titleKey: "luxuryPartyKitTitle",
  },
  instagramFilters: {
    differentialDetailKey: "instagramFilterDifferentialDetail",
    finishingDetailKey: "instagramFilterFinishingDetail",
    imageAltKey: "instagramFilterProductTitle",
    imageSrc: "/assets/products/16-filters.svg",
    includesDetailKey: "instagramFilterIncludesDetail",
    titleKey: "instagramFiltersTitle",
  },
  magicSlate: {
    differentialDetailKey: "magicSlateDifferentialDetail",
    finishingDetailKey: "magicSlateFinishingDetail",
    imageAltKey: "magicSlateImageAlt",
    imageSrc: "/assets/products/12-magic-slate.svg",
    includesDetailKey: "magicSlateIncludesDetail",
    titleKey: "magicSlateTitle",
  },
  miniCinemaKit: {
    differentialDetailKey: "movieNightKitDifferentialDetail",
    finishingDetailKey: "movieNightKitFinishingDetail",
    imageAltKey: "movieNightKitImageAlt",
    imageSrc: "/assets/products/10-mini-cinema.svg",
    includesDetailKey: "movieNightKitIncludesDetail",
    titleKey: "movieNightKitTitle",
  },
  partyTube: {
    differentialDetailKey: "tubeDifferentialDetail",
    finishingDetailKey: "tubeFinishingDetail",
    imageAltKey: "tubeImageAlt",
    imageSrc: "/assets/products/13-party-tube.svg",
    includesDetailKey: "tubeIncludesDetail",
    titleKey: "tubeProductName",
  },
  piggyBank: {
    differentialDetailKey: "piggyBankDifferentialDetail",
    finishingDetailKey: "piggyBankFinishingDetail",
    imageAltKey: "piggyBankImageAlt",
    imageSrc: "/assets/products/17-piggy-bank.svg",
    includesDetailKey: "piggyBankIncludesDetail",
    titleKey: "piggyBankHeading",
  },
  smallBoxes: {
    differentialDetailKey: "littleBoxesDifferentialDetail",
    finishingDetailKey: "littleBoxesFinishingDetail",
    imageAltKey: "littleBoxesImageAlt",
    imageSrc: "/assets/products/15-small-boxes.svg",
    includesDetailKey: "littleBoxesIncludesDetail",
    titleKey: "littleBoxesProductName",
  },
  superPartyKit: {
    differentialDetailKey: "superPartyKitDifferentialPrefix",
    finishingDetailKey: "superPartyKitFinishingDetail",
    imageAltKey: "superPartyKitImageAlt",
    imageSrc: "/assets/products/09-super-kit.svg",
    includesDetailKey: "superPartyKitPiecesAverage",
    titleKey: "superPartyKitTitle",
  },
  ziplockBag: {
    differentialDetailKey: "ziplockBagDifferentialDetail",
    finishingDetailKey: "ziplockBagFinishingDetail",
    imageAltKey: "ziplockBagImageAlt",
    imageSrc: "/assets/products/11-ziplock.svg",
    includesDetailKey: "ziplockBagIncludesDetail",
    titleKey: "ziplockBagEmoji",
  },
} satisfies Record<ProductId, ProductPageContent>;
