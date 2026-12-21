import { pickupSentence, store } from '#source/store.ts';

type CopyPage = {
  canonical: string;
  description: string;
  image: string;
  robots: string;
  title: string;
};

type CopySource = { pages: Record<string, CopyPage>; text: Record<string, string> };

const copySource = {
  pages: {
    catalog: {
      canonical: 'https://atelie.espacocriativo.workers.dev/catalogo',
      description:
        'Catálogo do Ateliê Espaço Criativo: kits de festa, sacolinhas, batizado, chá revelação e montagem. Escolha o kit e peça no WhatsApp. Envio para todo o Brasil.',
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: 'Catálogo | Ateliê Espaço Criativo',
    },
    home: {
      canonical: 'https://atelie.espacocriativo.workers.dev/',
      description: `${store.name} (@${store.instagram.handle}): Lembrancinhas personalizadas, kits festa, batizado, chá revelação e kit montagem. Transformamos festas em memórias inesquecíveis. Envio para todo o Brasil.`,
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: `${store.name} | Lembrancinhas Personalizadas • Envio para todo o Brasil`,
    },
    missing: {
      canonical: 'https://atelie.espacocriativo.workers.dev/404',
      description:
        'Não encontramos essa página. Volte para o início ou abra o catálogo do Ateliê Espaço Criativo.',
      image: '',
      robots: 'noindex',
      title: 'Página não encontrada | Ateliê Espaço Criativo',
    },
  },
  text: {
    aboutMileneImageAlt: 'Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores',
    aboutUsCraftsmanshipParagraph:
      '\n            Cada laço amarrado à mão, cada aplique 3D em camadas e cada escolha de papel são pensados para encantar os olhos das crianças e emocionar quem você ama.\n          ',
    aboutUsHeading: 'Nossa história',
    aboutUsInstagramBody:
      ', você acompanha os bastidores, a montagem cuidadosa de cada kit e as caixas que viajam para famílias em todos os estados do Brasil.\n          ',
    aboutUsInstagramLeadPrefix: '\n            No nosso perfil ',
    aboutUsNavLabel: 'Nossa história',
    aboutUsStoryHeading: 'A história por trás do Ateliê',
    aboutUsStoryLeadBody:
      ' nasceu da paixão por celebrar a vida nos detalhes. Acreditamos que uma festa de aniversário, um batizado ou um chá revelação não é apenas um evento no calendário: é um capítulo inesquecível na história de uma família.\n          ',
    aboutUsStoryLeadPrefix: '\n            O ',
    addToCartButton: ' Adicionar ao carrinho',
    addressComplementFieldLabel: 'Complemento',
    addressNumberFieldLabel: 'Número',
    addressReferenceFieldLabel: 'Ponto de referência',
    ageLabel: 'Idade',
    agePlaceholderExample: 'Ex.: 5 anos',
    applyCouponButton: 'Aplicar',
    applyingCouponMessage: 'Verificando cupom',
    backToCatalog: 'Catálogo',
    backToTopAriaLabel: 'Voltar ao topo',
    backToTopLabel: 'Topo',
    bestSellersBadge: 'Mais vendidos',
    bestSellingProductsHeading: 'Produtos mais vendidos',
    buttonLinkEaseBezier: 'button, a',
    calculateShippingButton: 'Calcular frete',
    calculatingShippingMessage: 'Calculando frete',
    cartCheckoutWhatsAppGreeting: 'Olá, Ateliê Espaço Criativo! Quero pedir estes kits:',
    cartDecreaseQuantityButtonHtml:
      '<button type="button" data-action="dec" aria-label="Diminuir quantidade de peças" data-tip="Diminuir">−</button>',
    cartIncreaseQuantityButtonHtml:
      '<button type="button" data-action="inc" aria-label="Aumentar quantidade de peças" data-tip="Aumentar">+</button>',
    cartItemThumbnailHtml:
      '<img class="cart-thumb" data-part="cart-thumbnail" alt="" src="/assets/favicon.svg">',
    cartKitPlural: 'kits',
    cartKitSingular: 'kit',
    cartLabel: 'Carrinho',
    cartMessageWithObservations: 'Com observações',
    cartRemoveItemButtonHtml:
      '<button type="button" class="cart-remove" data-action="remove">Remover</button>',
    cartScopeFirstSpanSelector: ':scope > span:first-child',
    cartTotalLabel: 'Total',
    catalogNavLabel: 'Catálogo',
    childNameFieldLabel: 'Nome da criança',
    chooseKitButton: 'Escolher',
    cityFieldLabel: 'Cidade',
    clipboardInsetShadow: '0px 0px -8% 0px',
    closeButton: 'Fechar',
    closeCartAriaLabel: 'Fechar carrinho',
    closeMark: '✕',
    closeMenuAriaLabel: 'Fechar menu',
    contactUsOnWhatsAppAriaLabel: 'Falar conosco no WhatsApp',
    couponDoesNotMatchToast: 'O cupom digitado não confere.',
    couponFloatingPlaceholder: ' ',
    couponLabel: 'Cupom',
    cssSummarySelector: 'summary ~ *',
    detailsTransitionCss:
      'height 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease, transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), padding 0.32s ease, margin 0.32s ease',
    differentialLabel: 'Diferencial:',
    easeOutSoftBezier: 'cubic-bezier(0.16, 1, 0.3, 1)',
    emptyCartButton: 'Esvaziar',
    emptyCartHint: 'Adicione um item para começar seu pedido.',
    enterCouponToApplyToast: 'Digite o cupom para aplicar.',
    enterEightDigitPostalCodeMessage: 'Digite o CEP com 8 números.',
    enterPostalCodeToCalculateToast: 'Digite o CEP com 8 números para calcular.',
    eventDateDayMonthHint: 'Confira o dia e o mês.',
    eventDateFieldLabel: 'Data do evento',
    eventDateFormatHint: 'Use o formato dd/mm/aaaa.',
    eventDateLabel: 'Data do evento',
    eventDatePlaceholder: 'dd/mm/aaaa',
    faqAnyThemeAnswer:
      'Pode. A arte é exclusiva para o seu tema, em papel offset 180g. A gente não copia arte pronta. No formulário, você conta o tema, a paleta, os elementos, e manda foto da decoração e das referências.',
    faqAnyThemeQuestion: 'Posso escolher qualquer tema?',
    faqArtApprovalAnswer:
      'Sim. A arte só é feita depois da entrada, e a gente envia 5 dias após os 50%. Confere nomes e detalhes antes de aprovar. A produção só começa com o seu ok. Se a resposta atrasar, o prazo de produção também atrasa.',
    faqArtApprovalQuestion: 'Eu aprovo a arte antes da produção?',
    faqCancellationAnswer:
      'Até 10 dias antes da entrega combinada, dá para cancelar e pedir a devolução. A gente devolve 30% da entrada. Se a arte já foi feita e aprovada, a entrada não volta.',
    faqCancellationQuestion: 'E se a festa for cancelada?',
    faqNavLabel: 'Dúvidas frequentes',
    faqOrderAnswer:
      'Conta a data da festa e quais itens você quer. A gente manda o orçamento. O pedido só fica confirmado quando chega o comprovante do pagamento: orçamento não reserva a data. Depois desse pagamento, a gente envia um formulário com os dados para criar a arte.',
    faqOrderQuestion: 'Como faço o pedido?',
    faqPaymentAnswer:
      'A entrada é 50%, e os outros 50% ficam para depois da aprovação da arte. Pedido abaixo de R$ 150 é pago inteiro antes. Pagamento total antecipado tem 4% de desconto. Aceitamos Pix e Mercado Pago; no cartão entra a taxa da operadora. A gente só entrega com o pagamento completo.',
    faqPaymentQuestion: 'Como funciona o pagamento?',
    faqProductionTimeAnswer:
      'A encomenda precisa ser feita com no mínimo 20 dias antes da data de entrega ou envio, e a vaga depende da agenda. O prazo começa no dia em que a entrada é confirmada. A arte sai 5 dias depois do pagamento dos 50%. A produção só começa quando você aprova a arte.',
    faqProductionTimeQuestion: 'Quanto tempo leva para produzir?',
    faqSectionHeading: 'Tudo o que você precisa saber antes de pedir',
    faqShippingBrazilAnswer:
      'Sim. Valor e prazo do frete seguem o CEP. Pedido enviado pelos Correios é pago 100% antes. Depois que a caixa sai, atraso dos Correios não fica com a gente. Algumas caixas vão desmontadas, com fundo de encaixe e fáceis de montar.',
    faqShippingBrazilQuestion: 'Vocês enviam para todo o Brasil?',
    faqStudioLocationAnswer: `No Condomínio Eucaliptos, Avenida Tancredo Neves, 131, Ponto Novo, Aracaju, SE. ${pickupSentence()}`,
    faqStudioLocationQuestion: 'Onde fica o ateliê?',
    feedbacksLabel: 'Feedbacks',
    feedbacksNavLabel: 'Feedbacks',
    feedbacksSectionHeading: 'O que dizem as famílias que já encomendaram',
    filterProductsByCategoryAriaLabel: 'Filtrar produtos por categoria',
    finishingLabel: 'Acabamento:',
    footerStoreName: 'Ateliê Espaço Criativo',
    forThePartyPill: 'Para a festa',
    genderBoy: 'Menino',
    genderGirl: 'Menina',
    genderLabel: 'Gênero',
    goToHomeLink: 'Ir para o início',
    headingSelectorsForAnimation: 'h1, h3',
    homeBrandAriaLabel: 'Ateliê Espaço Criativo, início',
    homeHeroDescription:
      'Peças personalizadas com nome e tema da festa. Você aprova a arte antes da produção, e enviamos com cuidado para todo o Brasil.',
    homeHeroEyebrow: 'Lembrancinhas personalizadas',
    homeHeroLeadPrefix: 'Transformamos festas em ',
    homeHeroMemorableMemories: 'memórias inesquecíveis',
    homeLinkLabel: 'Início',
    howWeFulfillOrdersHeading: 'Como funciona',
    includesLabel: 'Inclui:',
    instagramHandle: `@${store.instagram.handle}`,
    instagramLabel: 'Instagram',
    invalidCouponMessage: 'Cupom inválido',
    kitPreviewLabel: 'Prévia do kit',
    kitsInMotionSectionLabel: 'Kits em movimento',
    listJoinerAnd: ' e ',
    listJoinerComma: ', ',
    madeToOrder: 'Sob encomenda',
    mainNavigationAriaLabel: 'Navegação principal',
    memorablePartiesTagline: 'Transformamos festas em memórias inesquecíveis',
    menuTooltip: 'Menu',
    nameLabel: 'Nome',
    namePlaceholderExample: 'Ex.: Helena',
    neighborhoodFieldLabel: 'Bairro',
    nextProductImageLabel: 'Próxima imagem do produto',
    notFoundDescription: 'O endereço não existe. Volte para o início ou abra o catálogo.',
    notFoundHeading: 'Não encontramos essa página',
    notFoundIllustrationAlt: 'Ilustração de uma folha com lupa',
    notProvidedLabel: 'Não informado',
    nothingInCartToSendToast: 'Não há itens no carrinho para enviar.',
    nothingToEmptyCartToast: 'Não há itens no carrinho para esvaziar.',
    observationsLabel: 'Observações',
    observationsPlaceholder: 'Cores, recados e o que não pode faltar',
    openCartAriaLabel: 'Abrir carrinho',
    openMenuAriaLabel: 'Abrir menu',
    orderOnWhatsAppLabel: 'Pedir no WhatsApp',
    orderOnWhatsAppNavButton: 'Pedir no WhatsApp',
    partyFavoritesHeading: 'Os favoritos das festas',
    personalizationPreviewPlaceholderAge: 'Idade',
    personalizationPreviewPlaceholderName: 'Nome',
    piecePluralSuffix: ' peças',
    pieceQuantityLabel: 'Quantidade de peças',
    pieceSingularSuffix: ' peça',
    postalCodeInputPlaceholder: '00000-000',
    postalCodeLabel: 'CEP',
    postalCodeNotRecognizedToast: 'Esse CEP não foi reconhecido.',
    previousProductImageLabel: 'Imagem anterior do produto',
    priceFromWord: 'de',
    pricePerWord: 'por',
    primaryColorLabel: 'Cor principal',
    processIntro: 'Da ideia à entrega, cuidamos de tudo.',
    processNavLabel: 'Como funciona',
    processStepChoose: 'Escolha',
    processStepChooseDetailPrefix: 'Você escolhe o kit no site e manda a ideia no ',
    processStepPersonalization: 'Personalização',
    processStepPersonalizationDetail: 'Colocamos o nome, a idade e as cores combinadas da festa.',
    processStepProduction: 'Produção',
    processStepProductionDetail: 'Imprimimos, recortamos e montamos cada peça com cuidado.',
    processStepShipping: 'Envio',
    processStepShippingDetail: 'A caixa sai protegida e com rastreio para todo o Brasil.',
    productFieldLabel: 'Produto',
    productImageNavigationLabel: 'Imagens do produto',
    productImagePlaceholderAlt: 'Imagem do produto',
    productNamePlaceholder: 'Produto',
    productTemplateDescription:
      'Peças personalizadas para festas, com diferentes temas e acabamentos. Consulte o catálogo e fale com o Ateliê Espaço Criativo para encontrar uma opção para seu evento.',
    productTemplateTitle: 'Produtos personalizados para festas | Ateliê Espaço Criativo',
    quickOrderWhatsAppGreeting:
      'Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.',
    shareButton: 'Compartilhar',
    shippingNationwideSuffix: ' • Envio para todo o Brasil',
    shippingStillCalculatingToast: 'O frete está sendo calculado.',
    shopeeLabel: 'Shopee',
    shortcutsHeading: 'Atalhos',
    siteOrderWhatsAppGreeting:
      'Olá, Ateliê Espaço Criativo! Vim pelo site e gostaria de fazer um pedido/orçamento:',
    skipToMainContent: 'Pular para o conteúdo principal',
    stateFieldLabel: 'Estado',
    storeName: 'Ateliê Espaço Criativo',
    streetAddressFieldLabel: 'Logradouro',
    svgGradientTagNames: 'radialGradient, linearGradient',
    switchToDarkModeLabel: 'Mudar para modo escuro',
    switchToLightModeLabel: 'Mudar para modo claro',
    themeExitScaleRotate: 'scale(0.1) rotate(4deg)',
    themeIdleScaleRotate: 'scale(0.55) rotate(-6deg)',
    themeIntroScaleRotate: 'scale(1) rotate(0deg)',
    themeLabel: 'Tema',
    themeRevealEaseBezier: 'cubic-bezier(0.33, 0.04, 0.18, 1)',
    unrecognizedPostalCodeMessage: 'Não reconheci esse CEP.',
    viewCatalogFooter: 'Ver catálogo completo',
    viewCatalogLink: 'Ver catálogo completo',
    viewCatalogLinkWithSpace: 'Ver catálogo completo',
    whatsappWord: 'WhatsApp',
    writeOnBoardPrompt: 'Texto',
  },
} as const satisfies CopySource;

export const copy = copySource;

export function allFilterLabelWithCount(count: number): string {
  return `Todos (${String(count)})`;
}

export function cartMessageCoupon(code: string): string {
  return `Cupom: ${code}`;
}

export function cartMessageEventDate(value: string): string {
  return `Data do evento: ${value}`;
}

export function cartMessageGender(value: string): string {
  return `Gênero: ${value}`;
}

export function cartMessageItem(index: number, name: string): string {
  return `${String(index)}. ${name}`;
}

export function cartMessageProductQuantity(value: string): string {
  return `Quantidade do produto: ${value}`;
}

export function cartSummaryAge(value: string): string {
  return `Idade: ${value}`;
}

export function cartSummaryName(value: string): string {
  return `Nome: ${value}`;
}

export function cartSummaryPieceCount(value: string): string {
  return `Quantidade de peças: ${value}`;
}

export function cartSummaryPostalCode(value: string): string {
  return `CEP: ${value}`;
}

export function couponAppliedMessage(discount: string): string {
  return `Cupom aplicado · ${discount} de desconto`;
}

export function couponDiscountOffer(discount: string): string {
  return `${discount} de desconto`;
}

export function couponDiscountPercentage(percentage: number): string {
  return `${String(percentage)}%`;
}

export function currencyAmount(amount: string): string {
  return `R$ ${amount}`;
}

export function feedbackDetails(product: string, quantity: number, place: string): string {
  return `${product} • ${pieceCount(quantity)} • ${place}`;
}

export function feedbackRatingAriaLabel(rating: number, maximumRating: number): string {
  return `${String(rating)} de ${String(maximumRating)} estrelas`;
}

export function instagramHandleAriaLabel(handle: string, instagramLabel: string): string {
  return `${handle}, ${instagramLabel}`;
}

export function openCartWithCountAriaLabel(count: number): string {
  const kitWord = count === 1 ? copy.text.cartKitSingular : copy.text.cartKitPlural;
  return `Abrir carrinho, ${String(count)} ${kitWord}`;
}

export function perPiecePrice(price: string): string {
  return `${price} por peça`;
}

export function pieceCount(count: number): string {
  const suffix = count === 1 ? copy.text.pieceSingularSuffix : copy.text.piecePluralSuffix;
  return `${String(count)}${suffix}`;
}

export function productOrderLink(url: string): string {
  return `Página do produto: ${url}`;
}

export function productOrderNotes(value: string): string {
  return `Observações: ${value}`;
}

export function productOrderWhatsApp(product: string): string {
  return `Olá! Tenho interesse em ${product} e gostaria de fazer um pedido.`;
}

export function shareKitGreeting(url: string): string {
  return `Olá! Olha este kit: ${url}`;
}

export function shippingEstimate(place: string, low: string, high: string): string {
  return `Estimativa para ${place}: entre ${low} e ${high}. É uma faixa por região do CEP, não o valor fechado do frete. Nós confirmamos no WhatsApp.`;
}

export function totalForQuantityLabel(pieces: number): string {
  return `Total para ${pieceCount(pieces)}:`;
}

export function totalPriceForQuantity(pieces: number): string {
  return `Total: para ${pieceCount(pieces)}`;
}

export function whatsappFormLine(label: string, value: string): string {
  return `• *${label}:* ${value}`;
}
export type CopyTextKey = keyof typeof copySource.text;
