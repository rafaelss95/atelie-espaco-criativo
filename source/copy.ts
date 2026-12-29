import { countedText, countForm } from '@rafaelss95/toolkit/counted-text';
import type { ProductionTimeRange } from '#source/production-time';
import { businessHoursText, shop } from '#source/shop';
import { siteUrl } from '#source/site-url';

const CAPITAL_LETTER_EXTRA_ROOM = 0.5;
const THEME_ROOM_IN_NOTE = 16;
const CAPITAL_LETTERS = /\p{Lu}/gu;

export enum WhatsappOrigin {
  INSTAGRAM = 'Instagram',
  SITE = 'site',
}

export enum WhatsappReason {
  ORDER = 'quero fazer um pedido',
  QUESTION = 'tenho uma dúvida',
  QUOTE = 'quero fazer um orçamento',
}

export const copy = {
  pages: {
    home: {
      canonical: siteUrl('/'),
      description: `${shop.name} (@${shop.instagram}): etiquetas escolares personalizadas com nome, sobrenome, turma e tema. Entrega em ${shop.deliveryArea}.`,
      title: `${shop.name} | Etiquetas Escolares Personalizadas`,
    },
    privacy: {
      canonical: siteUrl('/privacidade'),
      description: `Como o ${shop.name} cuida dos seus dados: o que o site mede, o que fica no seu dispositivo e como recusar.`,
      title: `Política de privacidade | ${shop.name}`,
    },
  },
  text: {
    aboutMileneImageAlt: `Milene, do ${shop.name}, segurando uma lembrança com flores`,
    aboutUsHeading: 'Nossa história',
    aboutUsNavigationLabel: 'Nossa história',
    aboutUsStoryGreeting: 'Deixe eu me apresentar. Muito prazer, eu me chamo Milene, tenho',
    aboutUsStoryGreetingAfterAge: `anos e sou natural de Aracaju/SE. Cidade que cresci e escolhi trilhar minha carreira de artesã e empreendedora. Criei o ${shop.name} com um propósito especial: transformar sonhos em papel e eternizar momentos únicos.`,
    aboutUsStoryHeading: 'Por trás das etiquetas',
    aboutUsStorySignature: 'Com amor, Milene',
    aboutUsStoryWelcome:
      'Sou designer de personalizados e apaixonada por criar detalhes que encantam, emocionam e deixam a volta às aulas ainda mais especial. Sejam muito bem-vindos ao meu mundo encantado de etiquetas personalizadas!',
    artApprovalNote: 'Fazemos em todos os temas, e você aprova a arte antes da produção.',
    backToTopAriaLabel: 'Voltar ao topo',
    backToTopLabel: 'Topo',
    childNameLabel: 'Nome',
    childNamePlaceholder: 'Ex.: Helena Souza',
    closeButton: 'Fechar',
    closeMark: '✕',
    closeMenuAriaLabel: 'Fechar menu',
    cookieAcceptLabel: 'Aceitar',
    cookieBannerReassurance: 'Se recusar, o site funciona igual.',
    cookieBannerText: 'Podemos guardar um identificador neste navegador e gravar sua navegação?',
    cookieBannerTitle: 'Aviso de cookies',
    cookiePrivacyLinkLabel: 'Saiba mais',
    cookieRefuseLabel: 'Recusar',
    cookieSettingsLabel: 'Cookies',
    deliveryArea: `Entrega em ${shop.deliveryArea}`,
    enlargePhoto: 'Ampliar foto',
    enlargePictureLabel: 'Veja de pertinho',
    exampleChildName: 'Helena',
    exampleSchoolClass: '3ª série A',
    faqAnyThemeAnswer:
      'Pode. Fazemos em todos os temas: basta escrever o seu no campo Tema quando fizer o pedido. Cada kit leva um nome e um tema.',
    faqAnyThemeQuestion: 'Posso escolher qualquer tema?',
    faqArtApprovalAnswer:
      'Sim. Montamos a arte com o nome, a turma e o tema que você pediu e mostramos para você. A produção só começa depois da sua aprovação. Antes da produção, você pode pedir quantas mudanças quiser, sem custo.',
    faqArtApprovalQuestion: 'Posso ver a arte antes?',
    faqAskLabel: 'Perguntar no WhatsApp',
    faqBoyBubble: 'Chama no\nWhatsApp!',
    faqDeliveryAnswer: `Realizamos entregas em todos os bairros de ${shop.deliveryArea}, com o motoboy da nossa empresa, mediante uma pequena taxa de entrega.\nCaso a mamãe prefira solicitar a entrega por aplicativo, também é possível! Basta nos enviar o link da corrida e o código de confirmação para liberarmos o pedido.\nAs entregas são feitas ${businessHoursText()}.`,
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
      'Escolha o kit ou a cartela avulsa, preencha o nome, a escola, a turma e o tema da criança e toque em Fazer pedido. O WhatsApp abre com a mensagem pronta, com os dados e o preço.',
    faqOrderQuestion: 'Como faço o pedido?',
    faqPaymentAnswer:
      'Aceitamos Pix e cartão. No cartão, são somadas as taxas da maquininha. O pagamento é do valor total das etiquetas, combinado pelo WhatsApp, e o pedido só fica confirmado quando você envia o comprovante.',
    faqPaymentQuestion: 'Como funciona o pagamento?',
    faqPickupHeading: 'Retirada no ateliê',
    faqProductionTimeQuestion: 'Qual é o prazo de produção?',
    faqSectionHeading: 'Antes de pedir',
    feedbacksLabel: 'Feedbacks',
    feedbacksNavigationLabel: 'Feedbacks',
    feedbacksSectionHeading: 'Quem já etiquetou',
    finalCallToActionHeading: 'Falta só o nome',
    finalCallToActionText:
      'Escolha as etiquetas e mande o nome, a turma e o tema da criança.\nO resto é com a gente.',
    footerShopName: shop.name,
    heroPromiseArt: 'Você aprova a arte antes',
    heroPromiseDelivery: `Entrega em ${shop.deliveryArea}`,
    homeBrandAriaLabel: `${shop.name}, início`,
    homeLinkLabel: 'Início',
    howWeFulfillOrdersHeading: 'Como funciona',
    illustrativePictureLabel: 'Foto ilustrativa',
    instagramLabel: 'Instagram',
    labelCardPaper: 'Papel, não molhar',
    labelCardVinyl: 'Vinil, pode molhar',
    labelFactGift:
      'Na compra de um kit, você ganha um chaveiro personalizado, ideal para etiquetar a mochila ou estojo da criança.',
    labelFactMaterial: 'Vinil pode molhar.\nPapel fotográfico, não.',
    labelFactOneName: 'Cada kit leva um nome\ne um tema.',
    labelFactPersonalized: 'Adesivos com nome,\nsobrenome e turma.',
    labelFactThemes: 'Fazemos em todos os temas.\nÉ só escolher o seu.',
    labelFactsChip: 'Personalização',
    labelFactsHeading: 'Nome, turma e tema',
    labelKeychainsChip: 'Chaveiros',
    labelKeychainsHeading: 'Para pendurar na mochila',
    labelKitsChip: 'Kits',
    labelPhotoDesk: 'Onde usar',
    labelPhotoHintMouse: 'Passe o mouse e veja de pertinho.',
    labelPhotoNamesAbove:
      'O nome, a escola e a turma aparecem nas fotos acima, de forma ilustrativa.',
    labelPhotoNamesBeside:
      'O nome, a escola e a turma aparecem nas fotos ao lado, de forma ilustrativa.',
    labelPhotoNext: 'Próxima foto',
    labelPhotoNextTooltip: 'Próxima',
    labelPhotoPrevious: 'Foto anterior',
    labelPhotoPreviousTooltip: 'Anterior',
    labelPhotosLabel: 'Fotos',
    labelSheetsChip: 'Cartelas avulsas',
    labelSheetsHeading: 'Papel ou vinil',
    labelSizeLargeCardUse: 'Ideal para\ncadernos,\nlivros,\npastas.',
    labelSizeLargeThings: 'Cadernos, livros, pastas plásticas',
    labelSizeLargeUse: 'Ideal para cadernos, livros, pastas plásticas.',
    labelSizeMediumCardUse: 'Ideal para\ncolas,\nréguas,\nborrachas.',
    labelSizeMediumThings: 'Colas, réguas, borrachas',
    labelSizeMediumUse: 'Ideal para colas, réguas, borrachas.',
    labelSizeSmallCardUse: 'Ideal para\nlápis,\ncanetinhas,\ntesouras.',
    labelSizeSmallThings: 'Lápis, canetinhas, tesouras',
    labelSizeSmallUse: 'Ideal para lápis, canetinhas, tesouras.',
    labelSizesChip: 'Tamanhos',
    labelSizesHeading: 'Cada etiqueta no seu lugar',
    labelStickersChip: 'Adesivos de vinil',
    labelStickersHeading: "À prova d'água",
    labelUsesBackpackPicture: 'Mochila com um chaveiro com nome, preso no bolso',
    labelUsesBackpacks: 'Mochilas',
    labelUsesBackpacksPlace: 'Preso no bolso',
    labelUsesBottlePicture: 'Garrafa com um adesivo redondo com nome, colado na frente',
    labelUsesBottles: 'Garrafas',
    labelUsesBottlesPlace: 'Colado na frente',
    labelUsesContainerPicture:
      'Pote de lanche e marmita, cada um com um adesivo redondo com nome, colado na tampa',
    labelUsesContainers: 'Vasilhas',
    labelUsesContainersPlace: 'Colado na tampa',
    labelUsesCupPicture: 'Copo com um adesivo redondo com nome, colado no meio',
    labelUsesCups: 'Copos',
    labelUsesCupsPlace: 'Colado no meio',
    labelUsesKeychainPicture:
      'Mesa com estojo, lancheira e mochila, cada um com um chaveiro com nome, ao lado de borracha, canetinha e lápis',
    labelUsesLargePicture: 'Pasta, caderno e livro, cada um com uma etiqueta grande com nome',
    labelUsesLink: 'Veja onde usar',
    labelUsesLunchBagPicture: 'Lancheira com um chaveiro com nome, preso na alça',
    labelUsesLunchBags: 'Lancheiras',
    labelUsesLunchBagsPlace: 'Preso na alça',
    labelUsesMediumPicture: 'Régua, cola e borracha, cada uma com uma etiqueta média com nome',
    labelUsesNameHint: 'Preencha o nome no pedido para ver aqui no lugar do exemplo.',
    labelUsesPencilCasePicture:
      'Estojo com um chaveiro com nome, preso no zíper, ao lado de borracha, canetinha e lápis',
    labelUsesPencilCases: 'Estojos',
    labelUsesPencilCasesPlace: 'Preso no zíper',
    labelUsesPicture:
      'Mesa com material escolar etiquetado: lápis, canetinha, tesoura, cola, régua, borracha, caderno, livro e pasta',
    labelUsesSmallPicture: 'Lápis, canetinha e tesoura, cada um com uma etiqueta pequena com nome',
    labelUsesStickerPicture:
      'Mesa com copo, garrafa, marmita e pote de lanche, cada um com um adesivo redondo com nome',
    labelUsesWhole: 'Tudo',
    labelUsesWholeThings: 'A mesa inteira',
    labelUsesWholeThingsInSizes: 'A mesa inteira, com P, M e G',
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
      'O navegador guarda o tema que você escolheu, claro ou escuro, a sua resposta ao aviso de cookies, se você quer o aluninho e o ponto da página em que você parou. Essas informações não saem do seu dispositivo.',
    privacyDeviceTitle: 'O que fica no seu dispositivo',
    privacyIntro: `Esta página explica quais dados o site do ${shop.name} usa e por quê. O site não tem cadastro, e o formulário do pedido monta a mensagem do WhatsApp.`,
    privacyLinkLabel: 'Privacidade',
    privacyOrderText:
      'O nome, a escola, a turma, o tema e as observações da criança vão só na mensagem do WhatsApp, e é você quem envia. O site não guarda esses dados. O ateliê usa a mensagem para fazer a arte e combinar o pagamento e a entrega. Para recusar, não envie o pedido.',
    privacyOrderTitle: 'Pedido pelo WhatsApp',
    privacyRecorderText:
      'Registra as páginas, os cliques, a rolagem, o tamanho da tela e o que você escolhe no pedido, como material e quantidade, para entendermos o que as pessoas preferem e onde se confundem. O que você escreve no pedido não aparece na gravação. Só depois do seu aceite, o site guarda um identificador no armazenamento local do navegador e o envia ao PostHog para reconhecer suas próximas visitas. Para parar a gravação e apagar esse identificador do navegador, clique em Cookies no rodapé e depois em Recusar.',
    privacyRecorderTitle: 'Análise e gravação de navegação',
    privacyRightsText:
      'Pela Lei Geral de Proteção de Dados, artigo 18, você pode pedir confirmação, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre o compartilhamento, revogação do consentimento e oposição. Fale com a gente pelo',
    privacyRightsTitle: 'Seus direitos',
    privacyTitle: 'Política de privacidade',
    privacyUpdatedLabel: 'Atualizada em',
    privacyVisitsText:
      'Mostra quantas pessoas visitam a loja e quais páginas abrem. Os números vêm somados, sem identificar ninguém e sem cookie. Para recusar, não é preciso fazer nada.',
    privacyVisitsTitle: 'Medição de visitas',
    processIntro: 'Da ideia até a entrega',
    processNavigationLabel: 'Como funciona',
    processStepChoose: 'Escolha',
    processStepChooseDetailLink: 'WhatsApp.',
    processStepChooseDetailPrefix: 'Escolha o kit e mande os dados pelo ',
    processStepDelivery: 'Entrega',
    processStepDeliveryDetail: `Entregamos em ${shop.deliveryArea}.`,
    processStepPersonalization: 'Personalização',
    processStepPersonalizationDetail: 'Criamos a arte com nome e tema, e você aprova.',
    processStepProduction: 'Produção',
    restorePhoto: 'Restaurar zoom',
    schoolClassLabel: 'Turma',
    schoolClassPlaceholder: 'Ex.: 1º ano A',
    schoolLabelMaterialLabel: 'Material',
    schoolLabelQuantityLabel: 'Quantidade',
    schoolLabelSizeLabel: 'Tamanho',
    schoolLabelThemeLabel: 'Tema',
    schoolLabelThemePlaceholder: 'Ex.: Dinossauros',
    schoolLabelsChip: 'Volta às aulas',
    schoolLabelsHeading: 'Etiquetas escolares',
    schoolLabelsNavigationLabel: 'Etiquetas',
    schoolNameLabel: 'Escola',
    schoolNamePlaceholder: 'Ex.: Girassol',
    sheetNotice:
      'A quantidade, os tamanhos e a disposição das etiquetas são fixos, e a arte segue o tema escolhido. Confira tudo antes de finalizar.',
    shopTagline: 'Etiquetas escolares personalizadas',
    skipToMainContent: 'Pular para o conteúdo principal',
    startingPriceLabel: 'A partir de',
    studentAdd: 'Adicionar aluninho',
    studentBoyWords: 'Sou eu, ué!\nOlha o topete!',
    studentChip: 'Aluninhos',
    studentChoose: 'Escolher minhas etiquetas',
    studentDetail: 'A própria criança em desenho, com penteado e fardinha, ao lado do nome.',
    studentEverywhere: 'em qualquer item',
    studentGirlWords: 'Essa sou eu!\nE esse aí?',
    studentHeading: 'Do seu jeitinho',
    studentIntro: 'O aluninho é a própria criança em desenho, com o penteado e a fardinha dela.',
    switchToDarkModeLabel: 'Mudar para modo escuro',
    switchToLightModeLabel: 'Mudar para modo claro',
    whatsappWord: 'WhatsApp',
  },
} as const satisfies CopySource;

export function currencyAmount(amount: string): string {
  return `R$ ${amount}`;
}

export function feedbackDetails(product: string | null, place: string | null): string {
  return [product, place].filter((detail) => detail != null).join(' • ');
}

export function feedbackPlace(city: string | null, countryDivision: string | null): string | null {
  return city == null || countryDivision == null ? null : `${city}/${countryDivision}`;
}

export function feedbackRatingAriaLabel(rating: number, maximumRating: number): string {
  return `${String(rating)} de ${String(maximumRating)} estrelas`;
}

export function labelOrderGreeting(product: string): string {
  return `Olá! Tenho interesse em ${product} e gostaria de fazer um pedido.`;
}

export function labelOrderLink(url: string): string {
  return `Página do produto: ${url}`;
}

export function labelOrderName(value: string): string {
  return `Nome: ${value}`;
}

export function labelOrderNotes(value: string): string {
  return `Observações: ${value}`;
}

export function labelOrderStudent(value: string): string {
  return `Adicional: ${value}`;
}

export function labelOrderTotal(value: string): string {
  return `Total: ${value}`;
}

export function labelPhotoCount(index: number, total: number): string {
  return `${String(index + 1)}/${String(total)}`;
}

export function labelPhotoTitle(mark: string, measure: string): string {
  return `${mark}, ${measure}`;
}

export function labelSizeTitle(mark: string, measure: string): string {
  return `Etiqueta ${mark}, ${measure}`;
}

export function labelUsesNote(theme: string): string {
  const capitals = theme.match(CAPITAL_LETTERS) ?? [];
  const room = theme.length + capitals.length * CAPITAL_LETTER_EXTRA_ROOM;
  const isShown = room > 0 && room <= THEME_ROOM_IN_NOTE;
  const chosenTheme = isShown ? `o tema "${theme}"` : 'o tema escolhido';
  return `Esta imagem é ilustrativa. A arte do pedido segue ${chosenTheme} e só é produzida depois de sua aprovação.`;
}

export function productionTimeAnswer(range: ProductionTimeRange): string {
  const { longest, shortest } = range;
  const verb = countForm(longest, 'É', 'São');
  const variation = shortest === longest ? '' : ' conforme o item,';
  return `${verb} ${productionTimeText(range)},${variation} ${productionTimeStart(longest)} Depois combinamos pelo WhatsApp a entrega ou a retirada.`;
}

export function productionTimeDetail(range: ProductionTimeRange): string {
  return `Produzimos tudo com cuidado em ${productionTimeText(range)}.`;
}

export function productionTimeNote(businessDays: number): string {
  return `O prazo de produção é de ${businessDaysText(businessDays)}, ${productionTimeStart(businessDays)}`;
}

export function productionTimePromise(range: ProductionTimeRange): string {
  return `Produção em ${productionTimeText(range)}`;
}

export function schoolLabelClass(value: string): string {
  return `Turma: ${value}`;
}

export function schoolLabelMaterial(value: string): string {
  return `Material: ${value}`;
}

export function schoolLabelPageTitle(name: string): string {
  return `${name} | Etiquetas escolares do ${shop.name}`;
}

export function schoolLabelPrice(value: string): string {
  return `Valor: ${value}`;
}

export function schoolLabelQuantity(value: string): string {
  return `Quantidade: ${value}`;
}

export function schoolLabelSchool(value: string): string {
  return `Escola: ${value}`;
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

export function schoolLabelTheme(value: string): string {
  return `Tema: ${value}`;
}

export function schoolLabelTotal(count: number): string {
  return `${schoolLabelStickerCount(count)} no total`;
}

export function studentPrice(price: string): string {
  return `+ ${price}`;
}

export function whatsappMessage(reason: WhatsappReason, origin = WhatsappOrigin.SITE): string {
  return `Olá, ${shop.name}! Vim pelo ${origin} e ${reason}.`;
}

function businessDaysText(businessDays: number): string {
  return countedText(businessDays, 'dia útil', 'dias úteis');
}

function productionTimeStart(businessDays: number): string {
  const counted = countForm(businessDays, 'contado', 'contados');
  return `${counted} a partir do dia seguinte ao pagamento.`;
}

function productionTimeText({ longest, shortest }: ProductionTimeRange): string {
  const text = businessDaysText(longest);
  return shortest === longest ? text : `${String(shortest)} a ${text}`;
}

type CopyPage = { canonical: string; description: string; title: string };

type CopySource = { pages: Record<string, CopyPage>; text: Record<string, string> };
