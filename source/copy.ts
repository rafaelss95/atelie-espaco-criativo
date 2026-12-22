import { countedText, groupedNumber } from '@rafaelss95/toolkit/counted-text';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { store } from '#source/store.ts';

export const copy = {
  pages: {
    catalog: {
      canonical: 'https://atelie.espacocriativo.workers.dev/catalogo',
      description:
        'Catálogo do Ateliê Espaço Criativo: kits de festa, sacolinhas, batizado, chá revelação e montagem. Escolha o kit e peça no WhatsApp.',
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: 'Catálogo | Ateliê Espaço Criativo',
    },
    home: {
      canonical: 'https://atelie.espacocriativo.workers.dev/',
      description: `${store.name} (@${store.instagram.handle}): etiquetas escolares personalizadas com nome, sobrenome, turma e tema. Entrega em Aracaju e regiões próximas.`,
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: `${store.name} | Etiquetas Escolares Personalizadas`,
    },
    missing: {
      canonical: `https://atelie.espacocriativo.workers.dev/${String(HttpStatusCode.NOT_FOUND)}`,
      description:
        'Não encontramos essa página. Volte para o início ou veja as etiquetas do Ateliê Espaço Criativo.',
      image: '',
      robots: 'noindex',
      title: 'Página não encontrada | Ateliê Espaço Criativo',
    },
    schoolLabels: {
      canonical: 'https://atelie.espacocriativo.workers.dev/etiquetas',
      description:
        'Kits de etiquetas escolares, cartelas, adesivos de vinil e chaveiros com nome, sobrenome, turma e tema. Escolha, preencha os dados e peça pelo WhatsApp.',
      image: 'https://atelie.espacocriativo.workers.dev/assets/open-graph.png',
      robots: '',
      title: 'Etiquetas escolares | Ateliê Espaço Criativo',
    },
  },
  text: {
    aboutMileneImageAlt: 'Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores',
    aboutUsHeading: 'Nossa história',
    aboutUsInstagramBody: ', você acompanha os bastidores e as novidades do Ateliê.\n          ',
    aboutUsInstagramLeadPrefix: '\n            No nosso perfil ',
    aboutUsNavigationLabel: 'Nossa história',
    aboutUsStoryHeading: 'Quem faz as suas etiquetas',
    aboutUsStoryLeadBody:
      ' nasceu da paixão por celebrar a vida nos detalhes. Esse cuidado também está nas etiquetas escolares: cada uma leva o nome, a turma e o tema da criança.\n          ',
    aboutUsStoryLeadPrefix: '\n            O ',
    addToCartButton: ' Adicionar ao carrinho',
    ageLabel: 'Idade',
    applyCouponButton: 'Aplicar',
    applyingCouponMessage: 'Verificando cupom',
    artApprovalNote: 'Você aprova a arte antes da produção.',
    backToCatalog: 'Catálogo',
    backToTopAriaLabel: 'Voltar ao topo',
    backToTopLabel: 'Topo',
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
    deliverySuffix: ' • Entrega em Aracaju e regiões próximas',
    differentialLabel: 'Diferencial:',
    emptyCartButton: 'Esvaziar',
    emptyCartHint: 'Adicione um item para começar seu pedido.',
    enlargePictureLabel: 'Ver a foto maior',
    enterCouponToApplyToast: 'Digite o cupom para aplicar.',
    eventDateDayMonthHint: 'Confira o dia e o mês.',
    eventDateFormatHint: 'Use o formato dd/mm/aaaa.',
    eventDateLabel: 'Data do evento',
    eventDatePlaceholder: 'dd/mm/aaaa',
    faqAnyThemeAnswer:
      'Pode. Fazemos em todos os temas: basta escrever o seu no campo Tema quando fizer o pedido. Cada kit leva um nome e um tema.',
    faqAnyThemeQuestion: 'Posso escolher qualquer tema?',
    faqArtApprovalAnswer:
      'Vai. Montamos a arte com o nome, a turma e o tema que você pediu e mostramos para você. A produção só começa depois da sua aprovação.',
    faqArtApprovalQuestion: 'Vou ver a arte antes?',
    faqDeliveryAnswer:
      'Realizamos entregas em todos os bairros de Aracaju e regiões próximas, com o motoboy da nossa empresa, mediante uma pequena taxa de entrega.\nCaso a mamãe prefira solicitar a entrega por aplicativo, também é possível! Basta nos enviar o link da corrida e o código de confirmação para liberarmos o pedido.',
    faqDeliveryQuestion: 'Onde vocês entregam?',
    faqMaterialAnswer:
      'Depende do material. O Kit Maternal, a cartela em vinil e o adesivo vinil são laváveis. Os outros kits e a cartela clássica são em papel fotográfico gloss, que tem alta durabilidade e resistência, mas é para itens que não são laváveis.',
    faqMaterialQuestion: 'As etiquetas podem molhar?',
    faqNavigationLabel: 'Dúvidas frequentes',
    faqOrderAnswer:
      'Escolha o kit ou a cartela avulsa, preencha o nome, a turma e o tema da criança e toque em Pedir etiquetas no WhatsApp. A mensagem já vai pronta, com os dados e o preço. O pedido fica confirmado quando chega o comprovante do pagamento.',
    faqOrderQuestion: 'Como faço o pedido?',
    faqPaymentAnswer:
      'O pagamento é do valor total das etiquetas, combinado pelo WhatsApp. O pedido só fica confirmado quando você envia o comprovante.',
    faqPaymentQuestion: 'Como funciona o pagamento?',
    faqPickupQuestion: 'Posso retirar no ateliê?',
    faqProductionTimeAnswer: `O prazo de produção é de ${store.productionTime}.`,
    faqProductionTimeDetail: `O prazo de produção é de ${store.productionTime}. Depois combinamos pelo WhatsApp a entrega ou a retirada.`,
    faqProductionTimeQuestion: 'Qual é o prazo de produção?',
    faqSectionHeading: 'Tudo o que você precisa saber antes de pedir',
    faqStudioLocationQuestion: 'Onde fica o ateliê?',
    feedbacksLabel: 'Feedbacks',
    feedbacksNavigationLabel: 'Feedbacks',
    feedbacksSectionHeading: 'O que dizem as famílias que já encomendaram',
    filterProductsByCategoryAriaLabel: 'Filtrar produtos por categoria',
    finishingLabel: 'Acabamento:',
    footerStoreName: 'Ateliê Espaço Criativo',
    forThePartyPill: 'Para a festa',
    fullNameLabel: 'Nome e sobrenome',
    fullNamePlaceholder: 'Ex.: Helena Souza',
    genderBoy: 'Menino',
    genderGirl: 'Menina',
    genderLabel: 'Gênero',
    goToHomeLink: 'Ir para o início',
    homeBrandAriaLabel: 'Ateliê Espaço Criativo, início',
    homeLinkLabel: 'Início',
    howWeFulfillOrdersHeading: 'Como funciona',
    includesLabel: 'Inclui:',
    instagramHandle: `@${store.instagram.handle}`,
    instagramLabel: 'Instagram',
    invalidCouponMessage: 'Cupom inválido',
    kitPreviewLabel: 'Prévia do kit',
    labelCollectionHeading: 'Um bonequinho da sua criança',
    labelCollectionPill: 'Mascotinho',
    labelFactKeychain:
      'Na compra de um kit, você ganha um chaveiro personalizado, ideal para etiquetar a mochila do seu filho(a).',
    labelFactMaterial:
      'Adesivos em papel fotográfico gloss, ideal para itens que não são laváveis! Alta durabilidade e resistência.',
    labelFactOneName: 'Um nome e um tema por kit.',
    labelFactPersonalized: 'Adesivos personalizados com nome, sobrenome e turma.',
    labelFactThemes: 'Fazemos em todos os temas.',
    labelFactsHeading: 'Como são as etiquetas',
    labelFactsPill: 'Material e temas',
    labelKitsHeading: 'Etiquetas e chaveiro juntos',
    labelKitsPill: 'Kits',
    labelSheetsHeading: 'O tamanho que você precisa',
    labelSheetsPill: 'Cartelas avulsas',
    labelSinglesHeading: 'Para a garrafa e a mochila',
    labelSinglesPill: 'Chaveirinhos e adesivos',
    labelSizeLargeUse: 'Ideal para caderno, livro, pasta plástica.',
    labelSizeMediumUse: 'Ideal para cola, régua, borracha.',
    labelSizeSmallUse: 'Ideal para lápis, canetinhas, tesoura.',
    labelSizesLink: 'Tamanho das etiquetas',
    labelSizesNavigationLabel: 'Tamanhos',
    madeToOrder: 'Sob encomenda',
    mainNavigationAriaLabel: 'Navegação principal',
    menuTooltip: 'Menu',
    nameLabel: 'Nome',
    namePlaceholderExample: 'Ex.: Helena',
    nextProductImageLabel: 'Próxima imagem do produto',
    notFoundDescription: 'O endereço não existe. Volte para o início ou veja as etiquetas.',
    notFoundHeading: 'Não encontramos essa página',
    notFoundIllustrationAlt: 'Ilustração de uma folha com lupa',
    nothingInCartToSendToast: 'Não há itens no carrinho para enviar.',
    nothingToEmptyCartToast: 'Não há itens no carrinho para esvaziar.',
    observationsLabel: 'Observações',
    observationsPlaceholder: 'Cores, recados e o que não pode faltar',
    openCartAriaLabel: 'Carrinho',
    openMenuAriaLabel: 'Abrir menu',
    orderOnWhatsAppLabel: 'Pedir no WhatsApp',
    personalizationPreviewPlaceholderAge: 'Idade',
    personalizationPreviewPlaceholderName: 'Nome',
    pieceQuantityLabel: 'Quantidade de peças',
    previousProductImageLabel: 'Imagem anterior do produto',
    priceFromWord: 'de',
    pricePerWord: 'por',
    processIntro: 'Da ideia à entrega, cuidamos de tudo.',
    processNavigationLabel: 'Como funciona',
    processStepChoose: 'Escolha',
    processStepChooseDetailLink: 'WhatsApp.',
    processStepChooseDetailPrefix: 'Escolha o kit e mande os dados pelo ',
    processStepDelivery: 'Entrega',
    processStepDeliveryDetail: 'Entregamos em Aracaju e regiões próximas.',
    processStepPersonalization: 'Personalização',
    processStepPersonalizationDetail: 'Criamos a arte com nome e tema, e você aprova.',
    processStepProduction: 'Produção',
    processStepProductionDetail: `Produzimos tudo com cuidado em ${store.productionTime}.`,
    productImageNavigationLabel: 'Imagens do produto',
    productImagePlaceholderAlt: 'Imagem do produto',
    productNamePlaceholder: 'Produto',
    productTemplateDescription:
      'Peças personalizadas para festas, com diferentes temas e acabamentos. Consulte o catálogo e fale com o Ateliê Espaço Criativo para encontrar uma opção para seu evento.',
    productTemplateTitle: 'Produtos personalizados para festas | Ateliê Espaço Criativo',
    quickOrderWhatsAppGreeting:
      'Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.',
    sampleLabelImageAlt: 'Exemplo de etiqueta com o nome Helena, 3ª série A, e desenho de capivara',
    schoolClassLabel: 'Turma',
    schoolClassPlaceholder: 'Ex.: Jardim',
    schoolLabelMaterialLabel: 'Material',
    schoolLabelQuantityLabel: 'Quantidade',
    schoolLabelQuoteButton: 'Pedir etiquetas no WhatsApp',
    schoolLabelSizeLabel: 'Tamanho',
    schoolLabelThemeHint: 'Fazemos em todos os temas. Conte o seu.',
    schoolLabelThemeLabel: 'Tema',
    schoolLabelThemePlaceholder: 'Ex.: capivara',
    schoolLabelsDescription:
      'Adesivos personalizados com nome, sobrenome e turma. Fazemos em todos os temas, e todo kit vem com chaveiro personalizado.',
    schoolLabelsHeading: 'Etiquetas escolares',
    schoolLabelsLink: 'Ver etiquetas',
    schoolLabelsNavigationLabel: 'Etiquetas',
    schoolLabelsPill: 'Volta às aulas',
    sheetNotice:
      'Atenção, mamãe!\nA cartela de adesivos já possui uma quantidade e disposição de etiquetas predefinidas. Não realizamos alterações no layout, na quantidade ou no tamanho das etiquetas.\nOu seja, não é possível retirar etiquetas de um tamanho para acrescentar em outro. A cartela será enviada exatamente como apresentada na imagem, respeitando a quantidade e a distribuição de cada modelo.\nPedimos que confira todos os detalhes antes de finalizar seu pedido.',
    shortcutsHeading: 'Atalhos',
    skipToMainContent: 'Pular para o conteúdo principal',
    storeName: 'Ateliê Espaço Criativo',
    storeTagline: 'Etiquetas escolares personalizadas',
    switchToDarkModeLabel: 'Mudar para modo escuro',
    switchToLightModeLabel: 'Mudar para modo claro',
    whatsappWord: 'WhatsApp',
  },
} as const satisfies CopySource;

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

export function faqStudioLocationAnswer(streetNumber: string): string {
  return `No Condomínio Eucaliptos, Avenida Tancredo Neves, ${streetNumber}, Ponto Novo, Aracaju, SE. Para retirar o pedido, marque a hora pelo WhatsApp.`;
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

export function schoolLabelMaterial(value: string): string {
  return `Material: ${value}`;
}

export function schoolLabelPageTitle(name: string): string {
  return `${name} | Etiquetas escolares do Ateliê Espaço Criativo`;
}

export function schoolLabelPrice(value: string): string {
  return `Valor: ${value}`;
}

export function schoolLabelQuantity(value: string): string {
  return `Quantidade: ${value}`;
}

export function schoolLabelSize(value: string): string {
  return `Tamanho: ${value}`;
}

export function schoolLabelStickerCount(count: number): string {
  return countedText(count, 'etiqueta', 'etiquetas');
}

export function schoolLabelTotal(count: number): string {
  return `${schoolLabelStickerCount(count)} no total`;
}

export function schoolLabelTheme(value: string): string {
  return `Tema: ${value}`;
}

export function shareKitGreeting(url: string): string {
  return `Olá! Olha este kit: ${url}`;
}

export function startingPrice(price: string): string {
  return `A partir de ${price}`;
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
