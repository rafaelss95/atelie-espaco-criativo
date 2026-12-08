import type { CopyTextKey } from "#source/copy.ts";
import type { ProductId, ProductRouteSlug } from "#source/products.ts";

export type ProductPageImage = {
  alt: string;
  src: string;
};

export type ProductPageContent = {
  differentialDetailKey: CopyTextKey;
  finishingDetailKey: CopyTextKey;
  imageAltKey: CopyTextKey;
  images: readonly ProductPageImage[];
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
    images: [
      { alt: "Kit de lembrancinhas para batizado", src: "/assets/products/05-baptism-kit.svg" },
    ],
    includesDetailKey: "baptismKeepsakesFinishingDetail",
    titleKey: "baptismKeepsakesTitle",
  },
  baptismGodparentsBox: {
    differentialDetailKey: "godparentBoxDifferentialDetail",
    finishingDetailKey: "godparentBoxFinishingDetail",
    imageAltKey: "luxuryBoxIllustrationAlt",
    images: [
      {
        alt: "Caixa personalizada para padrinhos",
        src: "/assets/products/06-baptism-godparents.svg",
      },
    ],
    includesDetailKey: "godparentBoxIncludesDetail",
    titleKey: "godparentInvitationBoxTitle",
  },
  boysAdventureKit: {
    differentialDetailKey: "adventurePartyKitDifferentialDetail",
    finishingDetailKey: "adventurePartyKitIncludesDetail",
    imageAltKey: "superPartyKitImageAlt",
    images: [{ alt: "Kit de festa Aventura 3D", src: "/assets/products/03-boys-adventure.svg" }],
    includesDetailKey: "adventurePartyKitIncludesDetail",
    titleKey: "adventurePartyKitTitle",
  },
  boysTableCombo: {
    differentialDetailKey: "cakeTableComboDifferentialDetail",
    finishingDetailKey: "cakeTableComboFinishingDetail",
    imageAltKey: "designOption2ShowcaseIllustrationAlt",
    images: [{ alt: "Combo de mesa para festa", src: "/assets/products/04-boys-combo.svg" }],
    includesDetailKey: "cakeTableComboFinishingDetail",
    titleKey: "cakeTableComboTitle",
  },
  bucketKit: {
    differentialDetailKey: "bucketFunKitDifferentialDetail",
    finishingDetailKey: "bucketFunKitFinishingDetail",
    imageAltKey: "bucketFunKitImageAlt",
    images: [{ alt: "Kit de diversão com balde", src: "/assets/products/14-bucket.svg" }],
    includesDetailKey: "bucketFunKitIncludesDetail",
    titleKey: "bucketFunKitTitle",
  },
  coloringKit: {
    differentialDetailKey: "coloringKitPartyBagFillDetail",
    finishingDetailKey: "coloringKitFinishingDetail",
    imageAltKey: "coloringKitImageAlt",
    images: [{ alt: "Kit de colorir personalizado", src: "/assets/products/18-coloring-kit.svg" }],
    includesDetailKey: "coloringKitIncludesDetail",
    titleKey: "coloringKitHeading",
  },
  easyAssemblyKit: {
    differentialDetailKey: "easyAssemblyKitDifferentialDetail",
    finishingDetailKey: "easyAssemblyKitIncludesDetail",
    imageAltKey: "designOption2ShowcaseIllustrationAlt",
    images: [{ alt: "Kit de montagem personalizado", src: "/assets/products/08-assembly-kit.svg" }],
    includesDetailKey: "easyAssemblyKitIncludesDetail",
    titleKey: "easyAssemblyKitTitle",
  },
  genderRevealKit: {
    differentialDetailKey: "genderRevealBearsDifferentialDetail",
    finishingDetailKey: "genderRevealBearsFinishingDetail",
    imageAltKey: "baptismKitCarouselImageAlt",
    images: [{ alt: "Kit para chá revelação", src: "/assets/products/07-gender-reveal.svg" }],
    includesDetailKey: "genderRevealBearsFinishingDetail",
    titleKey: "genderRevealBearsKitTitle",
  },
  girlsBagsKit: {
    differentialDetailKey: "partyBagsDifferentialDetail",
    finishingDetailKey: "partyBagsFinishingDetail",
    imageAltKey: "littleBoxesImageAlt",
    images: [
      { alt: "Kit de sacolinhas personalizadas", src: "/assets/products/02-girls-bags.svg" },
    ],
    includesDetailKey: "partyBagsIncludesDetail",
    titleKey: "partyBagsKitTitle",
  },
  girlsLuxuryKit: {
    differentialDetailKey: "luxuryPartyKitFinishingDetail",
    finishingDetailKey: "luxuryPartyKitIncludesDetail",
    imageAltKey: "luxuryBoxIllustrationAlt",
    images: [{ alt: "Kit de festa luxo", src: "/assets/products/01-girls-luxury-kit.svg" }],
    includesDetailKey: "luxuryPartyKitIncludesDetail",
    titleKey: "luxuryPartyKitTitle",
  },
  instagramFilters: {
    differentialDetailKey: "instagramFilterDifferentialDetail",
    finishingDetailKey: "instagramFilterFinishingDetail",
    imageAltKey: "instagramFilterProductTitle",
    images: [{ alt: "Filtros personalizados para festa", src: "/assets/products/16-filters.svg" }],
    includesDetailKey: "instagramFilterIncludesDetail",
    titleKey: "instagramFiltersTitle",
  },
  magicSlate: {
    differentialDetailKey: "magicSlateDifferentialDetail",
    finishingDetailKey: "magicSlateFinishingDetail",
    imageAltKey: "magicSlateImageAlt",
    images: [{ alt: "Lousa mágica personalizada", src: "/assets/products/12-magic-slate.svg" }],
    includesDetailKey: "magicSlateIncludesDetail",
    titleKey: "magicSlateTitle",
  },
  miniCinemaKit: {
    differentialDetailKey: "movieNightKitDifferentialDetail",
    finishingDetailKey: "movieNightKitFinishingDetail",
    imageAltKey: "movieNightKitImageAlt",
    images: [{ alt: "Kit cineminha personalizado", src: "/assets/products/10-mini-cinema.svg" }],
    includesDetailKey: "movieNightKitIncludesDetail",
    titleKey: "movieNightKitTitle",
  },
  partyTube: {
    differentialDetailKey: "tubeDifferentialDetail",
    finishingDetailKey: "tubeFinishingDetail",
    imageAltKey: "tubeImageAlt",
    images: [{ alt: "Tubete personalizado para festa", src: "/assets/products/13-party-tube.svg" }],
    includesDetailKey: "tubeIncludesDetail",
    titleKey: "tubeProductName",
  },
  piggyBank: {
    differentialDetailKey: "piggyBankDifferentialDetail",
    finishingDetailKey: "piggyBankFinishingDetail",
    imageAltKey: "piggyBankImageAlt",
    images: [{ alt: "Cofrinho personalizado", src: "/assets/products/17-piggy-bank.svg" }],
    includesDetailKey: "piggyBankIncludesDetail",
    titleKey: "piggyBankHeading",
  },
  smallBoxes: {
    differentialDetailKey: "littleBoxesDifferentialDetail",
    finishingDetailKey: "littleBoxesFinishingDetail",
    imageAltKey: "littleBoxesImageAlt",
    images: [{ alt: "Caixinhas personalizadas", src: "/assets/products/15-small-boxes.svg" }],
    includesDetailKey: "littleBoxesIncludesDetail",
    titleKey: "littleBoxesProductName",
  },
  superPartyKit: {
    differentialDetailKey: "superPartyKitDifferentialPrefix",
    finishingDetailKey: "superPartyKitFinishingDetail",
    imageAltKey: "superPartyKitImageAlt",
    images: [{ alt: "Super kit de festa personalizado", src: "/assets/products/09-super-kit.svg" }],
    includesDetailKey: "superPartyKitPiecesAverage",
    titleKey: "superPartyKitTitle",
  },
  ziplockBag: {
    differentialDetailKey: "ziplockBagDifferentialDetail",
    finishingDetailKey: "ziplockBagFinishingDetail",
    imageAltKey: "ziplockBagImageAlt",
    images: [{ alt: "Saquinho ziplock personalizado", src: "/assets/products/11-ziplock.svg" }],
    includesDetailKey: "ziplockBagIncludesDetail",
    titleKey: "ziplockBagLabel",
  },
} satisfies Record<ProductId, ProductPageContent>;
