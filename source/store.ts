export type StoreAddress = {
  city: string;
  condominium: string;
  neighborhood: string;
  number: string;
  postalCode: string;
  state: string;
  street: string;
};

export type StorePickup = {
  closes: string;
  days: string;
  opens: string;
};

export const store = {
  address: {
    city: "Aracaju",
    condominium: "Condomínio Eucaliptos",
    neighborhood: "Ponto Novo",
    number: "131",
    postalCode: "49025-620",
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
    closes: "18:30",
    days: "segunda a sexta",
    opens: "09:00",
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
  if (text == null || text.length === 0) {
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
      postalCode: store.address.postalCode,
      streetAddress,
    },
    email: store.email,
    name: store.name,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        closes: store.pickup.closes,
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: store.pickup.opens,
      },
    ],
    sameAs: [store.instagram.url, store.shopee.url],
    telephone: `+${store.whatsapp.number}`,
  };
}

export function formatPickupClock(value: string): string {
  const [hours = "", minutes = ""] = value.split(":");
  const hour = String(Number(hours));
  if (minutes === "00" || minutes.length === 0) {
    return `${hour}h`;
  }
  return `${hour}h${minutes}`;
}

export function pickupNote(): string {
  const { closes, days, opens } = store.pickup;
  return `Retirada: ${days}, ${formatPickupClock(opens)}–${formatPickupClock(closes)}, com hora marcada.`;
}

export function pickupSentence(): string {
  const { closes, days, opens } = store.pickup;
  return `A retirada é de ${days}, das ${formatPickupClock(opens)} às ${formatPickupClock(closes)}, com hora marcada, combinada na confirmação do pedido.`;
}

export function applyStoreCopyTokens(value: string): string {
  return value
    .replaceAll("{pickupNote}", pickupNote())
    .replaceAll("{pickupSentence}", pickupSentence())
    .replaceAll("{storeName}", store.name)
    .replaceAll("{whatsapp}", store.whatsapp.display)
    .replaceAll("{instagram}", store.instagram.handle);
}
