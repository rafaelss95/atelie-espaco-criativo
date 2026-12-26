import { countedText } from '@rafaelss95/toolkit/counted-text';
import { businessHoursText, shop } from '#source/shop';
import { siteUrl } from '#source/site-url';

const CAPITAL_LETTER_EXTRA_ROOM = 0.5;
const THEME_ROOM_IN_NOTE = 16;
const CAPITAL_LETTERS = /\p{Lu}/gu;
export const copy = {
  pages: {
    home: {
      canonical: siteUrl('/'),
      description: `${shop.name} (@${shop.instagram}): etiquetas escolares personalizadas com nome, sobrenome, turma e tema. Entrega em Aracaju e regiões próximas.`,
      title: `${shop.name} | Etiquetas Escolares Personalizadas`,
    },
    privacy: {
      canonical: siteUrl('/privacidade'),
      description: `Como o ${shop.name} cuida dos seus dados: o que o site mede, o que fica no seu dispositivo e como recusar.`,
      title: `Política de privacidade | ${shop.name}`,
    },
  },
  text: {
    aboutMileneImageAlt: 'Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores',
    aboutUsHeading: 'Nossa história',
    aboutUsNavigationLabel: 'Nossa história',
    aboutUsStoryGreeting: 'Deixe eu me apresentar. Muito prazer, eu me chamo Milene, tenho',
    aboutUsStoryGreetingAfterAge:
      'anos e sou natural de Aracaju/SE. Cidade que cresci e escolhi trilhar minha carreira de artesã e empreendedora. Criei o Ateliê Espaço Criativo com um propósito especial: transformar sonhos em papel e eternizar momentos únicos.',
    aboutUsStoryHeading: 'Por trás das etiquetas',
    aboutUsStorySignature: 'Com amor, Milene',
    aboutUsStoryWelcome:
      'Sou designer de personalizados e apaixonada por criar detalhes que encantam, emocionam e deixam a volta às aulas ainda mais especial. Sejam muito bem-vindos ao meu mundo encantado de etiquetas personalizadas!',
    artApprovalNote: 'Você aprova a arte antes da produção.',
    backToTopAriaLabel: 'Voltar ao topo',
    backToTopLabel: 'Topo',
    childNameLabel: 'Nome',
    childNamePlaceholder: 'Ex.: Helena Souza',
    closeButton: 'Fechar',
    closeMark: '✕',
    closeMenuAriaLabel: 'Fechar menu',
    cookieAcceptLabel: 'Aceitar',
    cookieNoticeReassurance: 'Se recusar, o site funciona igual.',
    cookieNoticeText: 'Tudo bem medirmos como você usa o site?',
    cookieNoticeTitle: 'Aviso de cookies',
    cookiePreviewLabel: 'Cookies',
    cookiePrivacyLinkLabel: 'Saiba mais',
    cookieRefuseLabel: 'Recusar',
    deliveryArea: 'Entrega em Aracaju e regiões próximas',
    enlargePictureLabel: 'Veja de pertinho',
    faqAnyThemeAnswer:
      'Pode. Fazemos em todos os temas: basta escrever o seu no campo Tema quando fizer o pedido. Cada kit leva um nome e um tema.',
    faqAnyThemeQuestion: 'Posso escolher qualquer tema?',
    faqArtApprovalAnswer:
      'Sim. Montamos a arte com o nome, a turma e o tema que você pediu e mostramos para você. A produção só começa depois da sua aprovação. Antes da produção, você pode pedir quantas mudanças quiser, sem custo.',
    faqArtApprovalQuestion: 'Posso ver a arte antes?',
    faqAskLabel: 'Perguntar no WhatsApp',
    faqBoyBubble: 'Chama no\nWhatsApp!',
    faqDeliveryAnswer: `Realizamos entregas em todos os bairros de Aracaju e regiões próximas, com o motoboy da nossa empresa, mediante uma pequena taxa de entrega.\nCaso a mamãe prefira solicitar a entrega por aplicativo, também é possível! Basta nos enviar o link da corrida e o código de confirmação para liberarmos o pedido.\nAs entregas são feitas ${businessHoursText()}.`,
    faqDeliveryHeading: 'Entrega',
    faqDeliveryQuestion: 'Como funciona a entrega e a retirada?',
    faqGirlBubble: 'Ficou com\ndúvida?',
    faqMaterialAnswer:
      'Depende do material. O Kit Maternal, o adesivo e as cartelas em vinil são laváveis. Os outros kits e as cartelas em papel não devem molhar.',
    faqMaterialQuestion: 'As etiquetas podem molhar?',
    faqNamesPerKitAnswer:
      'Cada kit é para uma criança, com um nome e um tema. Para irmãos, peça um kit para cada um.',
    faqNamesPerKitQuestion: 'Posso pôr dois nomes no mesmo kit?',
    faqNavigationLabel: 'Dúvidas',
    faqOrderAnswer:
      'Escolha o kit ou a cartela avulsa, preencha o nome, a turma e o tema da criança e toque em Fazer pedido. O WhatsApp abre com a mensagem pronta, com os dados e o preço.',
    faqOrderQuestion: 'Como faço o pedido?',
    faqPaymentAnswer:
      'Aceitamos Pix e cartão. No cartão, são somadas as taxas da maquininha. O pagamento é do valor total das etiquetas, combinado pelo WhatsApp, e o pedido só fica confirmado quando você envia o comprovante.',
    faqPaymentQuestion: 'Como funciona o pagamento?',
    faqPickupHeading: 'Retirada no ateliê',
    faqProductionTimeAnswer: `O prazo de produção é de ${shop.productionBusinessDays} dias úteis, contados a partir do dia seguinte ao pagamento.`,
    faqProductionTimeDetail: `São ${shop.productionBusinessDays} dias úteis, contados a partir do dia seguinte ao pagamento. Depois combinamos pelo WhatsApp a entrega ou a retirada.`,
    faqProductionTimeQuestion: 'Qual é o prazo de produção?',
    faqSectionHeading: 'Antes de pedir',
    feedbacksLabel: 'Feedbacks',
    feedbacksNavigationLabel: 'Feedbacks',
    feedbacksSectionHeading: 'Quem já etiquetou',
    finalCallToActionHeading: 'Falta só o nome',
    finalCallToActionText:
      'Escolha as etiquetas e mande o nome, a turma e o tema da criança.\nO resto é com a gente.',
    footerShopName: 'Ateliê Espaço Criativo',
    heroPromiseArt: 'Você aprova a arte antes',
    heroPromiseDelivery: 'Entrega em Aracaju e regiões próximas',
    heroPromiseTime: `Produção em ${shop.productionBusinessDays} dias úteis`,
    homeBrandAriaLabel: 'Ateliê Espaço Criativo, início',
    homeLinkLabel: 'Início',
    howWeFulfillOrdersHeading: 'Como funciona',
    illustrativePictureLabel: 'Foto ilustrativa',
    instagramLabel: 'Instagram',
    labelCardPaper: 'Papel, não molhar',
    labelCardVinyl: 'Vinil, pode molhar',
    labelDeskBackpacks: 'Mochilas',
    labelDeskBackpacksPlace: 'Preso no bolso',
    labelDeskBottles: 'Garrafas',
    labelDeskBottlesPlace: 'Colado na frente',
    labelDeskContainers: 'Vasilhas',
    labelDeskContainersPlace: 'Colado na tampa',
    labelDeskCups: 'Copos',
    labelDeskCupsPlace: 'Colado na frente',
    labelDeskKeychainPicture:
      'Mesa com mochila, estojo e lancheira, cada um com um chaveiro com nome, ao lado de lápis, canetinha, régua e borracha',
    labelDeskLunchBags: 'Lancheiras',
    labelDeskLunchBagsPlace: 'Preso na alça',
    labelDeskNameHint: 'Preencha o nome no pedido para ver aqui no lugar de "Nome".',
    labelDeskPencilCases: 'Estojos',
    labelDeskPencilCasesPlace: 'Preso no zíper',
    labelDeskPicture:
      'Mesa com material escolar etiquetado: lápis, canetinha, tesoura, cola, régua, borracha, caderno, livro e pasta',
    labelDeskStickerPicture:
      'Mesa com garrafa, copo, marmita e pote de lanche, cada um com um adesivo redondo com nome',
    labelDeskTouchHint: 'Toque ou use dois dedos para ampliar.',
    labelDeskViews: 'O que ver na mesa',
    labelDeskWhole: 'Tudo',
    labelDeskWholeThings: 'A mesa inteira',
    labelDeskWholeThingsInSizes: 'A mesa inteira,\ncom P, M e G',
    labelDeskZoomHint: 'Toque em um item para ampliar.',
    labelExtraAdd: 'Adicionar aluninho',
    labelExtraBoyWords: 'Sou eu, ué!\nOlha o topete!',
    labelExtraDetail: 'A própria criança em desenho, com penteado e fardinha, ao lado do nome.',
    labelExtraEverywhere: 'em qualquer item',
    labelExtraGirlWords: 'Essa sou eu!\nE esse aí?',
    labelExtraHeading: 'Do seu jeitinho',
    labelExtraIntro: 'O aluninho é a própria criança em desenho, com o penteado e a fardinha dela.',
    labelExtraPill: 'Aluninhos',
    labelFactGift:
      'Na compra de um kit, você ganha um chaveirinho personalizado, ideal para etiquetar a mochila ou estojo da criança.',
    labelFactMaterial: 'Vinil pode molhar.\nPapel fotográfico, não.',
    labelFactOneName: 'Cada kit leva um nome\ne um tema.',
    labelFactPersonalized: 'Adesivos com nome,\nsobrenome e turma.',
    labelFactThemes: 'Fazemos em todos os temas.\nÉ só escolher o seu.',
    labelFactsHeading: 'Nome, turma e tema',
    labelFactsPill: 'Personalização',
    labelKeychainsHeading: 'Para pendurar na mochila',
    labelKeychainsPill: 'Chaveiros',
    labelKitsPill: 'Kits',
    labelSheetsHeading: 'Papel ou vinil',
    labelSheetsPill: 'Cartelas avulsas',
    labelSizeLargeCardUse: 'Ideal para\ncadernos,\nlivros,\npastas.',
    labelSizeLargeThings: 'Cadernos, livros,\npastas plásticas',
    labelSizeLargeUse: 'Ideal para cadernos, livros, pastas plásticas.',
    labelSizeMediumCardUse: 'Ideal para\ncolas,\nréguas,\nborrachas.',
    labelSizeMediumThings: 'Colas, réguas,\nborrachas',
    labelSizeMediumUse: 'Ideal para colas, réguas, borrachas.',
    labelSizeSmallCardUse: 'Ideal para\nlápis,\ncanetinhas,\ntesouras.',
    labelSizeSmallThings: 'Lápis, canetinhas,\ntesouras',
    labelSizeSmallUse: 'Ideal para lápis, canetinhas, tesouras.',
    labelSizesHeading: 'Cada etiqueta no seu lugar',
    labelSizesPill: 'Tamanhos',
    labelStickersHeading: "À prova d'água",
    labelStickersPill: 'Adesivos de vinil',
    labelUsesLink: 'Veja onde usar',
    mainNavigationAriaLabel: 'Navegação principal',
    menuTooltip: 'Menu',
    observationsLabel: 'Observações',
    observationsPlaceholder: 'Cores, recados e o que não pode faltar',
    openMenuAriaLabel: 'Abrir menu',
    orderLabel: 'Fazer pedido',
    orderLabelChannel: 'no WhatsApp',
    orderTotalLabel: 'Total',
    orderTotalNote: 'Entrega a combinar',
    pictureLoading: 'Carregando a foto',
    priceForOnlyWords: 'por apenas',
    priceFromTitle: 'De',
    privacyDeviceText:
      'O navegador guarda o tema que você escolheu, claro ou escuro, a sua resposta ao aviso de cookies e o ponto da página em que você parou. Essas informações não saem do seu dispositivo.',
    privacyDeviceTitle: 'O que fica no seu dispositivo',
    privacyIntro: `Esta página explica quais dados o site do ${shop.name} usa e por quê. O site não tem cadastro, e o formulário do pedido só monta a mensagem do WhatsApp.`,
    privacyLinkLabel: 'Privacidade',
    privacyOrderText:
      'O nome, a turma, o tema e as observações da criança vão só na mensagem do WhatsApp, e é você quem envia. O site não guarda esses dados. O ateliê usa a mensagem para fazer a arte e combinar o pagamento e a entrega. Para recusar, não envie o pedido.',
    privacyOrderTitle: 'Pedido pelo WhatsApp',
    privacyRecorderText:
      'Registra as páginas, os cliques, a rolagem e o tamanho da tela, para entendermos onde a pessoa se confunde. O que você escreve no pedido não aparece na gravação. Para recusar, clique em Recusar no aviso de cookies.',
    privacyRecorderTitle: 'Análise e gravação de navegação',
    privacyRightsText:
      'Pela Lei Geral de Proteção de Dados, artigo 18, você pode pedir confirmação, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre o compartilhamento, revogação do consentimento e oposição. Fale com a gente pelo',
    privacyRightsTitle: 'Seus direitos',
    privacyTitle: 'Política de privacidade',
    privacyUpdatedLabel: 'Atualizada em',
    privacyVisitsText:
      'Mostra quantas pessoas visitam a loja e quais páginas abrem. Os números vêm somados, sem identificar ninguém e sem cookie. Para recusar, não é preciso fazer nada.',
    privacyVisitsTitle: 'Medição de visitas',
    processDraftClass: '3ª série A',
    processDraftName: 'Helena',
    processIntro: 'Da ideia até a entrega',
    processNavigationLabel: 'Como funciona',
    processStepChoose: 'Escolha',
    processStepChooseDetailLink: 'WhatsApp.',
    processStepChooseDetailPrefix: 'Escolha o kit e mande os dados pelo ',
    processStepDelivery: 'Entrega',
    processStepDeliveryDetail: 'Entregamos em Aracaju e regiões próximas.',
    processStepPersonalization: 'Personalização',
    processStepPersonalizationDetail: 'Criamos a arte com nome e tema, e você aprova.',
    processStepProduction: 'Produção',
    processStepProductionDetail: `Produzimos tudo com cuidado em ${shop.productionBusinessDays} dias úteis.`,
    schoolClassLabel: 'Turma',
    schoolClassPlaceholder: 'Ex.: Jardim',
    schoolLabelMaterialLabel: 'Material',
    schoolLabelQuantityLabel: 'Quantidade',
    schoolLabelSizeLabel: 'Tamanho',
    schoolLabelThemeHint: 'Fazemos em todos os temas. Conte o seu.',
    schoolLabelThemeLabel: 'Tema',
    schoolLabelThemePlaceholder: 'Ex.: capivara',
    schoolLabelsHeading: 'Etiquetas escolares',
    schoolLabelsNavigationLabel: 'Etiquetas',
    schoolLabelsPill: 'Volta às aulas',
    sheetNotice:
      'Cada cartela já vem com quantidade, tamanhos e disposição das etiquetas definidos.\nO formato é fixo e igual para todos os pedidos, com a arte feita no tema escolhido.\nPedimos que confira todos os detalhes antes de finalizar seu pedido.',
    shopTagline: 'Etiquetas escolares personalizadas',
    skipToMainContent: 'Pular para o conteúdo principal',
    startingPriceLabel: 'A partir de',
    switchToDarkModeLabel: 'Mudar para modo escuro',
    switchToLightModeLabel: 'Mudar para modo claro',
    whatsappWord: 'WhatsApp',
  },
} as const satisfies CopySource;

export function labelOrderName(value: string): string {
  return `Nome: ${value}`;
}

export function currencyAmount(amount: string): string {
  return `R$ ${amount}`;
}

export function feedbackDetails(product: string, place: string): string {
  return `${product} • ${place}`;
}

export function feedbackRatingAriaLabel(rating: number, maximumRating: number): string {
  return `${String(rating)} de ${String(maximumRating)} estrelas`;
}

export function labelDeskNote(theme: string): string {
  const capitals = theme.match(CAPITAL_LETTERS) ?? [];
  const room = theme.length + capitals.length * CAPITAL_LETTER_EXTRA_ROOM;
  const isShown = room > 0 && room <= THEME_ROOM_IN_NOTE;
  const chosenTheme = isShown ? `o tema "${theme}"` : 'o tema escolhido';
  return `Esta imagem é ilustrativa. A arte do pedido segue ${chosenTheme} e só é produzida depois de sua aprovação.`;
}

export function labelExtraPrice(price: string): string {
  return `+ ${price}`;
}

export function labelOrderExtra(value: string): string {
  return `Adicional: ${value}`;
}

export function labelOrderLink(url: string): string {
  return `Página do produto: ${url}`;
}

export function labelOrderNotes(value: string): string {
  return `Observações: ${value}`;
}

export function labelOrderTotal(value: string): string {
  return `Total: ${value}`;
}

export function labelOrderGreeting(product: string): string {
  return `Olá! Tenho interesse em ${product} e gostaria de fazer um pedido.`;
}

export function labelSizeTitle(mark: string, measure: string): string {
  return `Etiqueta ${mark}, ${measure}`;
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

export function schoolLabelSizedUnits(units: string, mark: string): string {
  return `${units}, tamanho ${mark}`;
}

export function schoolLabelStickerCount(count: number): string {
  return countedText(count, 'etiqueta', 'etiquetas');
}

export function schoolLabelStickerRange(fewest: number, most: number): string {
  return `De ${String(fewest)} a ${schoolLabelStickerCount(most)}`;
}

export function schoolLabelTotal(count: number): string {
  return `${schoolLabelStickerCount(count)} no total`;
}

export function schoolLabelTheme(value: string): string {
  return `Tema: ${value}`;
}

type CopyPage = { canonical: string; description: string; title: string };

type CopySource = { pages: Record<string, CopyPage>; text: Record<string, string> };
