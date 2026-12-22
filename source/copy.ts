import { countedText, groupedNumber } from '@rafaelss95/toolkit/counted-text';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { pickupSentence, store } from '#source/store.ts';

export const copy = {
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
      canonical: `https://atelie.espacocriativo.workers.dev/${String(HttpStatusCode.NOT_FOUND)}`,
      description:
        'Não encontramos essa página. Volte para o início ou abra o catálogo do Ateliê Espaço Criativo.',
      image: '',
      robots: 'noindex',
      title: 'Página não encontrada | Ateliê Espaço Criativo',
    },
    schoolLabels: {
      canonical: 'https://atelie.espacocriativo.workers.dev/etiquetas',
      description:
        'Etiquetas escolares personalizadas com nome, turma, escola e tema. Escolha o tema, preencha os dados e peça o orçamento pelo WhatsApp do Ateliê Espaço Criativo.',
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: 'Etiquetas escolares | Ateliê Espaço Criativo',
    },
  },
  text: {
    aboutMileneImageAlt: 'Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores',
    aboutUsHeading: 'Nossa história',
    aboutUsInstagramBody:
      ', você acompanha os bastidores, a montagem cuidadosa de cada kit e as caixas que viajam para famílias em todos os estados do Brasil.\n          ',
    aboutUsInstagramLeadPrefix: '\n            No nosso perfil ',
    aboutUsNavigationLabel: 'Nossa história',
    aboutUsStoryHeading: 'A história por trás do Ateliê',
    aboutUsStoryLeadBody:
      ' nasceu da paixão por celebrar a vida nos detalhes. Acreditamos que uma festa de aniversário, um batizado ou um chá revelação não é apenas um evento no calendário: é um capítulo inesquecível na história de uma família.\n          ',
    aboutUsStoryLeadPrefix: '\n            O ',
    addToCartButton: ' Adicionar ao carrinho',
    ageLabel: 'Idade',
    applyCouponButton: 'Aplicar',
    applyingCouponMessage: 'Verificando cupom',
    backToCatalog: 'Catálogo',
    backToTopAriaLabel: 'Voltar ao topo',
    backToTopLabel: 'Topo',
    bestSellersBadge: 'Mais vendidos',
    bestSellingProductsHeading: 'Produtos mais vendidos',
    calculateShippingButton: 'Calcular frete',
    calculatingShippingMessage: 'Calculando frete',
    cartCheckoutWhatsAppGreeting: 'Olá, Ateliê Espaço Criativo! Quero pedir estes kits:',
    cartDecreasePiecesLabel: 'Diminuir quantidade de peças',
    cartDecreasePiecesTooltip: 'Diminuir',
    cartIncreasePiecesLabel: 'Aumentar quantidade de peças',
    cartIncreasePiecesTooltip: 'Aumentar',
    cartLabel: 'Carrinho',
    cartMessageWithObservations: 'Com observações',
    cartRemoveItemButton: 'Remover',
    cartTotalLabel: 'Total',
    catalogNavigationLabel: 'Catálogo',
    catalogUnavailableMessage:
      'Não foi possível carregar os produtos. Atualize a página ou fale com a gente pelo WhatsApp.',
    chooseKitButton: 'Escolher',
    closeButton: 'Fechar',
    closeCartAriaLabel: 'Fechar carrinho',
    closeMark: '✕',
    closeMenuAriaLabel: 'Fechar menu',
    couponFloatingPlaceholder: ' ',
    couponLabel: 'Cupom',
    differentialLabel: 'Diferencial:',
    emptyCartButton: 'Esvaziar',
    emptyCartHint: 'Adicione um item para começar seu pedido.',
    enterCouponToApplyToast: 'Digite o cupom para aplicar.',
    eventDateDayMonthHint: 'Confira o dia e o mês.',
    eventDateFormatHint: 'Use o formato dd/mm/aaaa.',
    eventDateLabel: 'Data do evento',
    eventDatePlaceholder: 'dd/mm/aaaa',
    faqAnyThemeQuestion: 'Posso escolher qualquer tema?',
    faqArtApprovalQuestion: 'Eu aprovo a arte antes da produção?',
    faqCancellationQuestion: 'E se a festa for cancelada?',
    faqNavigationLabel: 'Dúvidas frequentes',
    faqOrderAnswer:
      'Conta a data da festa e quais itens você quer. A gente manda o orçamento. O pedido só fica confirmado quando chega o comprovante do pagamento: orçamento não reserva a data. Depois desse pagamento, a gente envia um formulário com os dados para criar a arte.',
    faqOrderQuestion: 'Como faço o pedido?',
    faqPaymentQuestion: 'Como funciona o pagamento?',
    faqProductionTimeQuestion: 'Quanto tempo leva para produzir?',
    faqSectionHeading: 'Tudo o que você precisa saber antes de pedir',
    faqShippingBrazilQuestion: 'Vocês enviam para todo o Brasil?',
    faqStudioLocationQuestion: 'Onde fica o ateliê?',
    feedbacksLabel: 'Feedbacks',
    feedbacksNavigationLabel: 'Feedbacks',
    feedbacksSectionHeading: 'O que dizem as famílias que já encomendaram',
    filterProductsByCategoryAriaLabel: 'Filtrar produtos por categoria',
    finishingLabel: 'Acabamento:',
    footerStoreName: 'Ateliê Espaço Criativo',
    forThePartyPill: 'Para a festa',
    genderBoy: 'Menino',
    genderGirl: 'Menina',
    genderLabel: 'Gênero',
    goToHomeLink: 'Ir para o início',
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
    madeToOrder: 'Sob encomenda',
    mainNavigationAriaLabel: 'Navegação principal',
    memorablePartiesTagline: 'Transformamos festas em memórias inesquecíveis',
    menuTooltip: 'Menu',
    nameLabel: 'Nome',
    namePlaceholderExample: 'Ex.: Helena',
    nextProductImageLabel: 'Próxima imagem do produto',
    notFoundDescription: 'O endereço não existe. Volte para o início ou abra o catálogo.',
    notFoundHeading: 'Não encontramos essa página',
    notFoundIllustrationAlt: 'Ilustração de uma folha com lupa',
    nothingInCartToSendToast: 'Não há itens no carrinho para enviar.',
    nothingToEmptyCartToast: 'Não há itens no carrinho para esvaziar.',
    observationsLabel: 'Observações',
    observationsPlaceholder: 'Cores, recados e o que não pode faltar',
    openCartAriaLabel: 'Carrinho',
    openMenuAriaLabel: 'Abrir menu',
    orderOnWhatsAppLabel: 'Pedir no WhatsApp',
    partyFavoritesHeading: 'Os favoritos das festas',
    personalizationPreviewPlaceholderAge: 'Idade',
    personalizationPreviewPlaceholderName: 'Nome',
    pieceQuantityLabel: 'Quantidade de peças',
    postalCodeLabel: 'CEP',
    previousProductImageLabel: 'Imagem anterior do produto',
    priceFromWord: 'de',
    pricePerWord: 'por',
    processIntro: 'Da ideia à entrega, cuidamos de tudo.',
    processNavigationLabel: 'Como funciona',
    processStepChoose: 'Escolha',
    processStepChooseDetailLink: 'WhatsApp.',
    processStepChooseDetailPrefix: 'Você escolhe o kit no site e manda a ideia no ',
    processStepPersonalization: 'Personalização',
    processStepPersonalizationDetail: 'Colocamos o nome, a idade e as cores combinadas da festa.',
    processStepProduction: 'Produção',
    processStepProductionDetail: 'Imprimimos, recortamos e montamos cada peça com cuidado.',
    processStepShipping: 'Envio',
    processStepShippingDetail: 'A caixa sai protegida e com rastreio para todo o Brasil.',
    productImageNavigationLabel: 'Imagens do produto',
    productImagePlaceholderAlt: 'Imagem do produto',
    productNamePlaceholder: 'Produto',
    productTemplateDescription:
      'Peças personalizadas para festas, com diferentes temas e acabamentos. Consulte o catálogo e fale com o Ateliê Espaço Criativo para encontrar uma opção para seu evento.',
    productTemplateTitle: 'Produtos personalizados para festas | Ateliê Espaço Criativo',
    quickOrderWhatsAppGreeting:
      'Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.',
    schoolClassLabel: 'Turma',
    schoolClassPlaceholder: 'Ex.: Jardim',
    schoolLabel: 'Escola',
    schoolLabelBlueHedgehog: 'Ouriço azul',
    schoolLabelBluePuppy: 'Cachorrinho azul',
    schoolLabelBoyWithBackpack: 'Menino de mochila',
    schoolLabelCapybara: 'Capivara',
    schoolLabelDinosaur: 'Dinossauro',
    schoolLabelGirlWithBackpack: 'Menina de mochila',
    schoolLabelGirlWithUniform: 'Menina de uniforme',
    schoolLabelKoala: 'Coala',
    schoolLabelPinkPuppies: 'Cachorrinhas rosa',
    schoolLabelPrincesses: 'Princesas',
    schoolLabelQuoteButton: 'Pedir orçamento no WhatsApp',
    schoolLabelSingers: 'Trio de cantoras',
    schoolLabelSpider: 'Aranha',
    schoolLabelThemeHint: 'Quer outro tema? Conte nas observações.',
    schoolLabelThemeLabel: 'Tema',
    schoolLabelTrainer: 'Treinador',
    schoolLabelUnicorn: 'Unicórnio',
    schoolLabelsDescription:
      'Etiquetas com o nome, a turma, a escola e o tema da criança, em cartelas de tamanhos diferentes, e chaveiro no mesmo tema.',
    schoolLabelsHeading: 'Etiquetas escolares',
    schoolLabelsLink: 'Ver etiquetas',
    schoolLabelsNavigationLabel: 'Etiquetas',
    schoolLabelsPill: 'Volta às aulas',
    schoolPlaceholder: 'Ex.: nome da escola',
    shippingNationwideSuffix: ' • Envio para todo o Brasil',
    shippingUnavailableMessage:
      'Não foi possível calcular o frete. Confira o CEP ou confirme o valor com a gente pelo WhatsApp.',
    shopeeLabel: 'Shopee',
    shortcutsHeading: 'Atalhos',
    skipToMainContent: 'Pular para o conteúdo principal',
    storeName: 'Ateliê Espaço Criativo',
    switchToDarkModeLabel: 'Mudar para modo escuro',
    switchToLightModeLabel: 'Mudar para modo claro',
    viewCatalogLink: 'Ver catálogo completo',
    viewCatalogLinkWithSpace: 'Ver catálogo completo',
    whatsappWord: 'WhatsApp',
  },
} as const satisfies CopySource;

export function aboutUsCraftsmanshipParagraph(appliqueDimension: number): string {
  return `Cada laço amarrado à mão, cada aplique ${String(appliqueDimension)}D em camadas e cada escolha de papel são pensados para encantar os olhos das crianças e emocionar quem você ama.`;
}

export function agePlaceholderExample(ageInYears: number): string {
  return `Ex.: ${countedText(ageInYears, 'ano', 'anos')}`;
}

export function allFilterLabelWithCount(count: number): string {
  return `Todos (${groupedNumber(count)})`;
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

export function faqAnyThemeAnswer(paperWeightInGrams: number): string {
  return `Pode. A arte é exclusiva para o seu tema, em papel offset ${String(paperWeightInGrams)}g. A gente não copia arte pronta. No formulário, você conta o tema, a paleta, os elementos, e manda foto da decoração e das referências.`;
}

export function faqArtApprovalAnswer(artDeliveryInDays: number, depositInPercent: number): string {
  return `Sim. A arte só é feita depois da entrada, e a gente envia ${countedText(artDeliveryInDays, 'dia', 'dias')} após os ${String(depositInPercent)}%. Confere nomes e detalhes antes de aprovar. A produção só começa com o seu ok. Se a resposta atrasar, o prazo de produção também atrasa.`;
}

export function faqCancellationAnswer(noticeInDays: number, refundInPercent: number): string {
  return `Até ${countedText(noticeInDays, 'dia', 'dias')} antes da entrega combinada, dá para cancelar e pedir a devolução. A gente devolve ${String(refundInPercent)}% da entrada. Se a arte já foi feita e aprovada, a entrada não volta.`;
}

export function faqPaymentAnswer(
  depositInPercent: number,
  prepaidOrderLimitInReais: number,
  fullPaymentDiscountInPercent: number,
): string {
  return `A entrada é ${String(depositInPercent)}%, e os outros ${String(depositInPercent)}% ficam para depois da aprovação da arte. Pedido abaixo de R$ ${groupedNumber(prepaidOrderLimitInReais)} é pago inteiro antes. Pagamento total antecipado tem ${String(fullPaymentDiscountInPercent)}% de desconto. Aceitamos Pix e Mercado Pago; no cartão entra a taxa da operadora. A gente só entrega com o pagamento completo.`;
}

export function faqProductionTimeAnswer(
  orderNoticeInDays: number,
  artDeliveryInDays: number,
  depositInPercent: number,
): string {
  return `A encomenda precisa ser feita com no mínimo ${countedText(orderNoticeInDays, 'dia', 'dias')} antes da data de entrega ou envio, e a vaga depende da agenda. O prazo começa no dia em que a entrada é confirmada. A arte sai ${countedText(artDeliveryInDays, 'dia', 'dias')} depois do pagamento dos ${String(depositInPercent)}%. A produção só começa quando você aprova a arte.`;
}

export function faqShippingBrazilAnswer(prepaymentInPercent: number): string {
  return `Sim. Valor e prazo do frete seguem o CEP. Pedido enviado pelos Correios é pago ${String(prepaymentInPercent)}% antes. Depois que a caixa sai, atraso dos Correios não fica com a gente. Algumas caixas vão desmontadas, com fundo de encaixe e fáceis de montar.`;
}

export function faqStudioLocationAnswer(streetNumber: string): string {
  return `No Condomínio Eucaliptos, Avenida Tancredo Neves, ${streetNumber}, Ponto Novo, Aracaju, SE. ${pickupSentence()}`;
}

export function feedbackDetails(product: string, quantity: number, place: string): string {
  return `${product} • ${pieceCount(quantity)} • ${place}`;
}

export function feedbackRatingAriaLabel(rating: number, maximumRating: number): string {
  return `${String(rating)} de ${String(maximumRating)} estrelas`;
}

export function incompletePostalCodeMessage(digitCount: number): string {
  return `Digite o CEP com ${countedText(digitCount, 'número', 'números')}.`;
}

export function incompletePostalCodeTooltip(digitCount: number): string {
  return `Digite o CEP com ${countedText(digitCount, 'número', 'números')} para calcular.`;
}

export function instagramHandleAriaLabel(handle: string, instagramLabel: string): string {
  return `${handle}, ${instagramLabel}`;
}

export function openCartWithCountAriaLabel(count: number): string {
  return `Carrinho, ${countedText(count, 'kit', 'kits')}`;
}

export function perPiecePrice(price: string): string {
  return `${price} por peça`;
}

export function pieceCount(count: number): string {
  return countedText(count, 'peça', 'peças');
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

export function schoolLabelClass(value: string): string {
  return `Turma: ${value}`;
}

export function schoolLabelPictureAlt(theme: string): string {
  return `Cartelas de etiquetas escolares e chaveiro com o tema ${theme}`;
}

export function schoolLabelSchool(value: string): string {
  return `Escola: ${value}`;
}

export function schoolLabelTheme(value: string): string {
  return `Tema: ${value}`;
}

export function shareKitGreeting(url: string): string {
  return `Olá! Olha este kit: ${url}`;
}

export function shippingEstimate(place: string, low: string, high: string): string {
  return `Estimativa para ${place}: entre ${low} e ${high}. É uma faixa por região do CEP, não o valor fechado do frete. Nós confirmamos no WhatsApp.`;
}

export function totalForQuantityLabel(quantity: number): string {
  return `Total para ${pieceCount(quantity)}:`;
}

export function whatsappFormLine(label: string, value: string): string {
  return `• *${label}:* ${value}`;
}

type CopyPage = {
  canonical: string;
  description: string;
  image: string;
  robots: string;
  title: string;
};

type CopySource = { pages: Record<string, CopyPage>; text: Record<string, string> };
