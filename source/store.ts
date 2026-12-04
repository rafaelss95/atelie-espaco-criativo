export type StoreAddress = {
  cep: string;
  city: string;
  condominium: string;
  neighborhood: string;
  number: string;
  state: string;
  street: string;
};

export type StorePickup = {
  note: string;
};

export const store = {
  address: {
    cep: "49025-620",
    city: "Aracaju",
    condominium: "Condomínio Eucaliptos",
    neighborhood: "Ponto Novo",
    number: "131",
    state: "SE",
    street: "Av. Tancredo Neves",
  },
  email: "milenefontes2001@icloud.com",
  instagram: {
    handle: "atelieespacocriativo__",
    url: "https://instagram.com/atelieespacocriativo__",
  },
  name: "Ateliê Espaço Criativo",
  pickup: {
    note: "Retirada: segunda a sexta, 9h–18h, com hora marcada.",
  },
  shopee: {
    url: "https://shopee.com.br/atelieespacocriativo",
  },
  whatsapp: {
    display: "+55 79 99992-1250",
    number: "5579999211250",
  },
} as const;

const SITE_ORDER_TEXT = "Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.";

export function whatsappMeHref(text?: string): string {
  const base = `https://wa.me/${store.whatsapp.number}`;
  if (text === undefined || text.length === 0) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref(SITE_ORDER_TEXT);
}

export function storeJsonLd(): Record<string, unknown> {
  const streetAddress = `${store.address.street}, ${store.address.number}, ${store.address.condominium}`;
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    address: {
      "@type": "PostalAddress",
      addressCountry: "BR",
      addressLocality: store.address.city,
      addressRegion: store.address.state,
      postalCode: store.address.cep,
      streetAddress,
    },
    email: store.email,
    name: store.name,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        closes: "18:00",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
      },
    ],
    sameAs: [store.instagram.url, store.shopee.url],
    telephone: `+${store.whatsapp.number}`,
  };
}

export function applyStoreCopyTokens(value: string): string {
  return value
    .replaceAll("{storeName}", store.name)
    .replaceAll("{whatsapp}", store.whatsapp.display)
    .replaceAll("{instagram}", store.instagram.handle);
}
