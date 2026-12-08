import { applyStoreCopyTokens } from "#source/store.ts";

type CopyPage = {
  canonical: string;
  description: string;
  image: string;
  robots: string;
  title: string;
};

type CopySource = {
  pages: Record<string, CopyPage>;
  text: Record<string, string>;
};

type CopyWithTokensResult<T extends CopySource> = {
  pages: T["pages"];
  text: { readonly [Key in keyof T["text"]]: T["text"][Key] };
};

function copyWithTokens<T extends CopySource>(source: T): CopyWithTokensResult<T> {
  const pages = Object.fromEntries(
    Object.entries(source.pages).map(([key, page]) => [
      key,
      Object.fromEntries(
        Object.entries(page).map(([field, text]) => [field, applyStoreCopyTokens(text)]),
      ),
    ]),
  ) as T["pages"];
  const text = Object.fromEntries(
    Object.entries(source.text).map(([key, value]) => [key, applyStoreCopyTokens(value)]),
  ) as CopyWithTokensResult<T>["text"];
  return { pages, text };
}

const copySource = {
  pages: {
    "caixa-padrinhos-batizado": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/caixa-padrinhos-batizado",
      description:
        "Caixa Especial Convite / Lembrança Padrinhos: Caixa estruturada com mensagem interna na tampa, divisórias personalizadas e brasão dourado para convidar ou homenagear padrinhos.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Caixa Especial Convite / Lembrança Padrinhos | Ateliê Espaço Criativo",
    },
    caixinhas: {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/caixinhas",
      description: "Caixinhas: Caixinhas em formatos diferentes, no tema que você escolher.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Caixinhas | Ateliê Espaço Criativo",
    },
    catalog: {
      canonical: "https://atelie.espacocriativo.workers.dev/catalogo",
      description:
        "Catálogo do Ateliê Espaço Criativo: kits de festa, sacolinhas, batizado, chá revelação e montagem. Escolha o kit e peça no WhatsApp. Envio para todo o Brasil.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Catálogo | Ateliê Espaço Criativo",
    },
    cofrinho: {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/cofrinho",
      description:
        "Cofrinho: Cofrinho com etiqueta no tema da festa, para a criança guardar as moedinhas.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Cofrinho | Ateliê Espaço Criativo",
    },
    "combo-mesa-meninos": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/combo-mesa-meninos",
      description:
        "Combo Mesa Completa: Pensado para preencher e decorar toda a mesa do bolo com variedade de alturas, formatos e personagens em 3D.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Combo Mesa Completa | Ateliê Espaço Criativo",
    },
    "filtros-instagram": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/filtros-instagram",
      description:
        "Filtros do Instagram: Um filtro com o tema da festa para as fotos dos convidados.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Filtros do Instagram | Ateliê Espaço Criativo",
    },
    home: {
      canonical: "https://atelie.espacocriativo.workers.dev/",
      description:
        "{storeName} (@{instagram}): Lembrancinhas personalizadas, kits festa, batizado, chá revelação e kit montagem. Transformamos festas em memórias inesquecíveis. Envio para todo o Brasil.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "{storeName} | Lembrancinhas Personalizadas • Envio para todo o Brasil",
    },
    "kit-cha-revelacao": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-cha-revelacao",
      description:
        "Kit Chá Revelação Ursinhos Pastel: Combinação delicada em rosa e azul pastel (ou verde-menta e dourado) com ursinhos 3D para decorar a mesa da revelação.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Chá Revelação Ursinhos Pastel | Ateliê Espaço Criativo",
    },
    "kit-cineminha": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-cineminha",
      description:
        "Kit Cineminha: Caixa de pipoca, ticket e copo para a sessão em casa, no tema da festa.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Cineminha | Ateliê Espaço Criativo",
    },
    "kit-de-colorir": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-de-colorir",
      description: "Kit de Colorir: desenhos no tema da festa e giz para a criança colorir.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit de Colorir | Ateliê Espaço Criativo",
    },
    "kit-diversao-balde": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-diversao-balde",
      description: "Kit Diversão no Balde: Balde com brincadeiras para a criança levar para casa.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Diversão no Balde | Ateliê Espaço Criativo",
    },
    "kit-festa-aventura-meninos": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-festa-aventura-meninos",
      description:
        "Kit Festa Aventura 3D: Safari, Fundo do Mar, Dinossauros, Heróis, Carros ou Futebol com recortes especiais em camadas 3D e cores vibrantes.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Festa Aventura 3D | Ateliê Espaço Criativo",
    },
    "kit-festa-luxo-meninas": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-festa-luxo-meninas",
      description:
        "Kit Festa Luxo 3D: Jardim Encantado, Princesas, Bailarina ou Borboletas com apliques em camadas 3D, laço de cetim e detalhes em dourado lamicote.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Festa Luxo 3D | Ateliê Espaço Criativo",
    },
    "kit-lembrancinhas-batizado": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-lembrancinhas-batizado",
      description:
        "Kit Lembrancinhas Batizado &amp; Anjinho: Delicadeza em branco, off-white e dourado lamicote com aplique 3D do Espírito Santo, asas em relevo, tercinho decorativo e laço nobre.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Lembrancinhas Batizado &amp; Anjinho | Ateliê Espaço Criativo",
    },
    "kit-montagem-facil": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-montagem-facil",
      description:
        "Kit Montagem Fácil: Monte em Casa: Como no destaque “Montando kit” do nosso Instagram: as peças vão impressas, recortadas e vincadas para você dobrar e colar com praticidade!",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Montagem Fácil: Monte em Casa | Ateliê Espaço Criativo",
    },
    "kit-sacolinhas-meninas": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/kit-sacolinhas-meninas",
      description:
        "Kit Sacolinhas Personalizadas: Sacolinhas estruturadas ideais para lembrancinha de saída com guloseimas, brinquedos ou kit de colorir no tema da festa.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Kit Sacolinhas Personalizadas | Ateliê Espaço Criativo",
    },
    "lousa-magica": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/lousa-magica",
      description: "Lousa Mágica: Lousa para desenhar e apagar, com moldura no tema da criança.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Lousa Mágica | Ateliê Espaço Criativo",
    },
    missing: {
      canonical: "https://atelie.espacocriativo.workers.dev/nao-encontrado",
      description:
        "Não encontramos essa página. Volte para o início ou abra o catálogo do Ateliê Espaço Criativo.",
      image: "",
      robots: "noindex",
      title: "Página não encontrada | Ateliê Espaço Criativo",
    },
    "saquinho-ziplock": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/saquinho-ziplock",
      description:
        "Saquinho Ziplock: Saquinho com fecho para guloseimas, com etiqueta no tema da festa.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Saquinho Ziplock | Ateliê Espaço Criativo",
    },
    "super-kit-festa": {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/super-kit-festa",
      description:
        "Super Kit Festa Personalizada: Para festas completas! Escolha entre receber pronto para uso ou na versão Kit Montagem para economizar no envio.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Super Kit Festa Personalizada | Ateliê Espaço Criativo",
    },
    tubete: {
      canonical: "https://atelie.espacocriativo.workers.dev/produtos/tubete",
      description: "Tubete: Tubete com tampa e rótulo no tema da festa, pronto para rechear.",
      image: "https://atelie.espacocriativo.workers.dev/assets/open-graph.png",
      robots: "",
      title: "Tubete | Ateliê Espaço Criativo",
    },
  },
  text: {
    aboutMileneImageAlt: "Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores",
    aboutUsCraftsmanshipParagraph:
      "\n            Cada laço amarrado à mão, cada aplique 3D em camadas e cada escolha de papel são pensados para encantar os olhos das crianças e emocionar quem você ama.\n          ",
    aboutUsHeading: "Nossa história",
    aboutUsInstagramBody:
      ", você acompanha os bastidores, a montagem cuidadosa de cada kit e as caixas que viajam para famílias em todos os estados do Brasil.\n          ",
    aboutUsInstagramLeadPrefix: "\n            No nosso perfil ",
    aboutUsNavLabel: "Nossa história",
    aboutUsStoryHeading: "A história por trás do Ateliê",
    aboutUsStoryLeadBody:
      " nasceu da paixão por celebrar a vida nos detalhes. Acreditamos que uma festa de aniversário, um batizado ou um chá revelação não é apenas um evento no calendário: é um capítulo inesquecível na história de uma família.\n          ",
    aboutUsStoryLeadPrefix: "\n            O ",
    addToCartButton: " Adicionar ao carrinho",
    addressComplementFieldLabel: "Complemento",
    addressNumberFieldLabel: "Número",
    addressReferenceFieldLabel: "Ponto de referência",
    adventureKitCarouselThemes: "Safari, Heróis, Dinossauros",
    adventureKitCarouselTitle: "Aventura 3D",
    adventurePartyKitDifferentialDetail: " Nome, idade e o personagem favorito",
    adventurePartyKitIncludesDetail: " Papel Offset 180g/240g com apliques em relevo",
    adventurePartyKitTitle: "Kit Festa Aventura 3D",
    ageLabel: "Idade",
    agePlaceholderExample: "Ex.: 5 anos",
    allFilterLabelWithCount: "Todos ({count})",
    applyCouponButton: "Aplicar",
    applyingCouponMessage: "Verificando cupom",
    artTextLabel: "Texto na arte",
    assemblyKitCategoryFilter: "Kit Montagem",
    backToCatalog: "Catálogo",
    backToTopAriaLabel: "Voltar ao topo",
    backToTopLabel: "Topo",
    baptismCategoryFilter: "Batizado",
    baptismKeepsakesDifferentialDetail: " Nome do bebê, a data e a mensagem",
    baptismKeepsakesFinishingDetail: " Papel dourado espelhado lamicote, pérolas e fita de cetim",
    baptismKeepsakesTitle: "Kit Lembrancinhas Batizado & Anjinho",
    baptismKitCarouselImageAlt: "Kit Lembrancinhas Batizado e Anjinho em marfim e dourado",
    baptismKitCarouselSubtitle: "Capela, anjinho e padrinhos",
    baptismKitCarouselTitle: "Batizado & Anjinho",
    bestSellersBadge: "Mais vendidos",
    bestSellingProductsHeading: "Produtos mais vendidos",
    birthdayCategoryFilter: "Aniversário",
    bucketFunKitDescription: "Balde com brincadeiras para a criança levar para casa.",
    bucketFunKitDifferentialDetail: " Uma lembrança que já sai pronta para brincar",
    bucketFunKitFinishingDetail: " Etiqueta firme e alça resistente",
    bucketFunKitImageAlt: "Kit diversão no balde com brinquedos e etiqueta",
    bucketFunKitIncludesDetail: " Balde, etiqueta e itens de diversão",
    bucketFunKitTitle: "Kit Diversão no Balde",
    buttonLinkEaseBezier: "button, a",
    cakeTableComboDifferentialDetail: " Qualquer tema sob medida",
    cakeTableComboFinishingDetail: " Fitas coordenadas + tags em camadas 3D",
    cakeTableComboTitle: "Combo Mesa Completa",
    calculateShippingButton: "Calcular frete",
    calculatingShippingMessage: "Calculando frete",
    cartCheckoutWhatsAppGreeting: "Olá, Ateliê Espaço Criativo! Quero pedir estes kits:",
    cartClearedToast: "Carrinho limpo",
    cartDecreaseQuantityButtonHtml:
      '<button type="button" data-action="dec" aria-label="Diminuir quantidade de peças" data-tip="Diminuir">−</button>',
    cartIncreaseQuantityButtonHtml:
      '<button type="button" data-action="inc" aria-label="Aumentar quantidade de peças" data-tip="Aumentar">+</button>',
    cartItemThumbnailHtml: '<img class="cart-thumb" alt="" src="/assets/favicon.svg">',
    cartKitPlural: "kits",
    cartKitSingular: "kit",
    cartLabel: "Carrinho",
    cartMessageCartTotalTemplate: "Total dos kits: {value}",
    cartMessageCouponTemplate: "Cupom {code} ({discount})",
    cartMessageEventDateTemplate: "Data do evento: {value}",
    cartMessageGenderTemplate: "Gênero: {value}",
    cartMessageItemTemplate: "{index}. {name}",
    cartMessageKitsInCartTemplate: "Kits no carrinho: {value}",
    cartMessageLineTotalTemplate: "Valor da linha: {value}",
    cartMessagePrimaryColorTemplate: "Cor principal: {value}",
    cartMessageUnitPriceTemplate: "Valor por peça: {value}",
    cartMessageWithObservations: "Com observações",
    cartRemoveItemButtonHtml:
      '<button type="button" class="cart-remove" data-action="remove">Remover</button>',
    cartScopeFirstSpanSelector: ":scope > span:first-child",
    cartSummaryAgeTemplate: "Idade: {value}",
    cartSummaryNameTemplate: "Nome: {value}",
    cartSummaryPieceCountTemplate: "Quantidade de peças: {value}",
    cartSummaryPostalCodeTemplate: "CEP: {value}",
    cartTotalLabel: "Total",
    catalogNavLabel: "Catálogo",
    childNameFieldLabel: "Nome da criança",
    chooseKitButton: "Escolher",
    cityFieldLabel: "Cidade",
    clipboardInsetShadow: "0px 0px -8% 0px",
    closeButton: "Fechar",
    closeCartAriaLabel: "Fechar carrinho",
    closeMark: "✕",
    closeMenuAriaLabel: "Fechar menu",
    coloringKitFinishingDetail: "Impressão em alta definição",
    coloringKitHeading: "Kit de Colorir",
    coloringKitImageAlt: "Kit de colorir personalizado no tema da festa, com giz",
    coloringKitIncludesDetail: "Desenhos para colorir no tema da festa e giz",
    coloringKitPartyBagFillDetail: "Também combina como recheio da Sacolinha",
    contactUsOnWhatsAppAriaLabel: "Falar conosco no WhatsApp",
    couponAppliedMessageTemplate: "Cupom aplicado · {discount} de desconto",
    couponDiscountOfferTemplate: "{discount} de desconto",
    couponDiscountPercentageTemplate: "{percentage}%",
    couponDoesNotMatchToast: "O cupom digitado não confere.",
    couponFloatingPlaceholder: " ",
    couponLabel: "Cupom",
    cssSummarySelector: "summary ~ *",
    currencyAmountTemplate: "R$ {amount}",
    designOption2ShowcaseIllustrationAlt: "Vitrine ilustrada do Ateliê",
    detailsTransitionCss:
      "height 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease, transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), padding 0.32s ease, margin 0.32s ease",
    differentialLabel: "Diferencial:",
    easeOutSoftBezier: "cubic-bezier(0.16, 1, 0.3, 1)",
    easyAssemblyKitDifferentialDetail: " Disponível em qualquer tema infantil ou batizado",
    easyAssemblyKitIncludesDetail: " Peças impressas, recortadas e vincadas",
    easyAssemblyKitTitle: "Kit Montagem Fácil: Monte em Casa",
    emptyCartButton: "Esvaziar",
    emptyCartHint: "Escolha um kit e adicione por aqui.",
    enterCouponToApplyToast: "Digite o cupom para aplicar.",
    enterEightDigitPostalCodeMessage: "Digite o CEP com 8 números.",
    enterPostalCodeToCalculateToast: "Digite o CEP com 8 números para calcular.",
    eventDateDayMonthHint: "Confira o dia e o mês.",
    eventDateFieldLabel: "Data do evento",
    eventDateFormatHint: "Use o formato dd/mm/aaaa.",
    eventDateLabel: "Data do evento",
    eventDatePlaceholder: "dd/mm/aaaa",
    faqAnyThemeAnswer:
      "Pode. A arte é exclusiva para o seu tema, em papel offset 180g. A gente não copia arte pronta. No formulário, você conta o tema, a paleta, os elementos, e manda foto da decoração e das referências.",
    faqAnyThemeQuestion: "Posso escolher qualquer tema?",
    faqArtApprovalAnswer:
      "Sim. A arte só é feita depois da entrada, e a gente envia 5 dias após os 50%. Confere nomes e detalhes antes de aprovar. A produção só começa com o seu ok. Se a resposta atrasar, o prazo de produção também atrasa.",
    faqArtApprovalQuestion: "Eu aprovo a arte antes da produção?",
    faqCancellationAnswer:
      "Até 10 dias antes da entrega combinada, dá para cancelar e pedir a devolução. A gente devolve 30% da entrada. Se a arte já foi feita e aprovada, a entrada não volta.",
    faqCancellationQuestion: "E se a festa for cancelada?",
    faqNavLabel: "Dúvidas frequentes",
    faqOrderAnswer:
      "Conta a data da festa e quais itens você quer. A gente manda o orçamento. O pedido só fica confirmado quando chega o comprovante do pagamento: orçamento não reserva a data. Depois desse pagamento, a gente envia um formulário com os dados para criar a arte.",
    faqOrderQuestion: "Como faço o pedido?",
    faqPaymentAnswer:
      "A entrada é 50%, e os outros 50% ficam para depois da aprovação da arte. Pedido abaixo de R$ 150 é pago inteiro antes. Pagamento total antecipado tem 4% de desconto. Aceitamos Pix e Mercado Pago; no cartão entra a taxa da operadora. A gente só entrega com o pagamento completo.",
    faqPaymentQuestion: "Como funciona o pagamento?",
    faqProductionTimeAnswer:
      "A encomenda precisa ser feita com no mínimo 20 dias antes da data de entrega ou envio, e a vaga depende da agenda. O prazo começa no dia em que a entrada é confirmada. A arte sai 5 dias depois do pagamento dos 50%. A produção só começa quando você aprova a arte.",
    faqProductionTimeQuestion: "Quanto tempo leva para produzir?",
    faqSectionHeading: "Tudo o que você precisa saber antes de pedir",
    faqShippingBrazilAnswer:
      "Sim. Valor e prazo do frete seguem o CEP. Pedido enviado pelos Correios é pago 100% antes. Depois que a caixa sai, atraso dos Correios não fica com a gente. Algumas caixas vão desmontadas, com fundo de encaixe e fáceis de montar.",
    faqShippingBrazilQuestion: "Vocês enviam para todo o Brasil?",
    faqStudioLocationAnswer:
      "No Condomínio Eucaliptos, Avenida Tancredo Neves, 131, Ponto Novo, Aracaju, SE. {pickupSentence}",
    faqStudioLocationQuestion: "Onde fica o ateliê?",
    featuredBadge: "Destaque",
    feedbackRatingAriaLabel: "{rating} de 5 estrelas",
    feedbacksLabel: "Feedbacks",
    feedbacksNavLabel: "Feedbacks",
    feedbacksSectionHeading: "O que dizem as famílias que já encomendaram",
    filterProductsByCategoryAriaLabel: "Filtrar produtos por categoria",
    finishingLabel: "Acabamento:",
    footerStoreName: "Ateliê Espaço Criativo",
    forThePartyPill: "Para a festa",
    genderBoy: "Menino",
    genderGirl: "Menina",
    genderLabel: "Gênero",
    genderRevealBearsDifferentialDetail: " Nomes do bebê e o par de cores da revelação",
    genderRevealBearsFinishingDetail: " Papel colorido e apliques em camadas",
    genderRevealBearsKitTitle: "Kit Chá Revelação Ursinhos Pastel",
    genderRevealCategoryFilter: "Chá Revelação",
    goToHomeLink: "Ir para o início",
    godparentBoxDifferentialDetail: " Nome dos padrinhos, do bebê e o convite",
    godparentBoxFinishingDetail: " Moldura em dourado lamicote e impressão na tampa",
    godparentBoxIncludesDetail: " Caixa estruturada + berço interno + laço de cetim + brasão 3D",
    godparentInvitationBoxTitle: "Caixa Especial Convite / Lembrança Padrinhos",
    headingSelectorsForAnimation: "h1, h3",
    homeBrandAriaLabel: "Ateliê Espaço Criativo, início",
    homeHeroArtApprovalHighlight: "sua arte aprovada antes da produção",
    homeHeroEyebrow: "Lembrancinhas personalizadas",
    homeHeroLeadClosing: "",
    homeHeroLeadMiddle:
      "\n          Kits personalizados para aniversários, batizados e chá revelação, com a ",
    homeHeroLeadPrefix: "Transformamos festas em ",
    homeHeroLeadSuffix: ", acabamento 3D e envio protegido para todo o Brasil.",
    homeHeroMemorableMemories: "memórias inesquecíveis",
    homeLinkLabel: "Início",
    howWeFulfillOrdersHeading: "Como funciona",
    includesLabel: "Inclui:",
    instagramFilterDifferentialDetail: " As fotos da festa saem com a cara do aniversariante",
    instagramFilterFinishingDetail: " Arte aprovada com você antes de publicar",
    instagramFilterIncludesDetail: " Filtro personalizado com nome e tema",
    instagramFilterProductTitle: "Filtro personalizado para o Instagram",
    instagramFiltersTitle: "Filtros do Instagram",
    instagramHandleAriaLabelTemplate: "{handle}, {instagramLabel}",
    instagramHandleTemplate: "@{instagram}",
    instagramLabel: "Instagram",
    interactiveElementsSelector: "button, input, a, textarea",
    invalidCouponMessage: "Cupom inválido",
    itemRemovedToast: "Item removido",
    keepsakesCategoryFilter: "Lembrancinhas",
    kitPreviewLabel: "Prévia do kit",
    kitsInMotionSectionLabel: "Kits em movimento",
    listJoinerAnd: " e ",
    listJoinerComma: ", ",
    littleBoxesDescription: "Caixinhas em formatos diferentes, no tema que você escolher.",
    littleBoxesDifferentialDetail: " Vários formatos para compor a mesa",
    littleBoxesFinishingDetail: " Papel encorpado e fechamento caprichado",
    littleBoxesImageAlt: "Conjunto de caixinhas personalizadas",
    littleBoxesIncludesDetail: " Caixinhas coordenadas para a mesa",
    littleBoxesProductName: "Caixinhas",
    luxuryBoxIllustrationAlt: "Caixa de luxo com laço dourado e tags personalizadas",
    luxuryPartyKitFinishingDetail: " Nome, idade e tema entram na arte",
    luxuryPartyKitIncludesDetail: " Papel Offset 180g/240g + laço acetinado + meia‑pérola",
    luxuryPartyKitTitle: "Kit Festa Luxo 3D",
    madeToOrder: "Sob encomenda",
    magicSlateDescription: "Lousa para desenhar e apagar, com moldura no tema da criança.",
    magicSlateDifferentialDetail: " A lembrança continua brincando depois da festa",
    magicSlateFinishingDetail: " Moldura impressa e superfície que apaga",
    magicSlateImageAlt: "Lousa mágica com moldura personalizada",
    magicSlateIncludesDetail: " Lousa com moldura e caneta",
    magicSlateTitle: "Lousa Mágica",
    mainNavigationAriaLabel: "Navegação principal",
    memorablePartiesTagline: "Transformamos festas em memórias inesquecíveis",
    menuTooltip: "Menu",
    mostOrderedBadge: "Mais pedido",
    movieNightKitDifferentialDetail: " A criança monta a sessão com o tema que você escolher",
    movieNightKitFinishingDetail: " Papel firme e impressão nítida",
    movieNightKitImageAlt: "Kit cineminha com caixa de pipoca, ticket e copo",
    movieNightKitIncludesDetail: " Caixa de pipoca, ticket e copo personalizados",
    movieNightKitTitle: "Kit Cineminha",
    nameLabel: "Nome",
    namePlaceholderExample: "Ex.: Helena",
    neighborhoodFieldLabel: "Bairro",
    notFoundDescription: "O endereço não existe. Volte para o início ou abra o catálogo.",
    notFoundHeading: "Não encontramos essa página",
    notFoundIllustrationAlt: "Ilustração de uma folha com lupa",
    notProvidedLabel: "Não informado",
    nothingInCartToSendToast: "Não há itens no carrinho para enviar.",
    nothingToEmptyCartToast: "Não há itens no carrinho para esvaziar.",
    observationsLabel: "Observações",
    observationsPlaceholder: "Cores, recados e o que não pode faltar",
    openCartAriaLabel: "Abrir carrinho",
    openCartWithCountAriaLabelTemplate: "Abrir carrinho, {count} {kitWord}",
    openMenuAriaLabel: "Abrir menu",
    orderOnWhatsAppLabel: "Pedir no WhatsApp",
    orderOnWhatsAppNavButton: "Pedir no WhatsApp",
    partyBagsDifferentialDetail: " Qualquer tema da festa",
    partyBagsFinishingDetail: " Impressão alta definição + laço duplo e ilhós",
    partyBagsIncludesDetail: " Sacolinha personalizada com alça de cetim e tag 3D",
    partyBagsKitTitle: "Kit Sacolinhas Personalizadas",
    partyFavoritesHeading: "Os favoritos das festas",
    perPiecePriceTemplate: "{price} por peça",
    personalizationPreviewPlaceholderAge: "1 ano",
    personalizationPreviewPlaceholderName: "Nome aqui",
    piecePluralSuffix: " peças",
    pieceQuantityLabel: "Quantidade de peças",
    pieceQuantityOptionLabelTemplate: "{quantity} peças",
    pieceSingularSuffix: " peça",
    piggyBankDifferentialDetail: "Uma lembrança que continua sendo usada depois da festa",
    piggyBankFinishingDetail: "Etiqueta impressa em alta definição",
    piggyBankHeading: "Cofrinho",
    piggyBankImageAlt: "Cofrinho personalizado com etiqueta no tema da festa",
    piggyBankIncludesDetail: "Cofrinho com etiqueta personalizada",
    postalCodeInputPlaceholder: "00000-000",
    postalCodeLabel: "CEP",
    postalCodeNotRecognizedToast: "Esse CEP não foi reconhecido.",
    priceFromWord: "de",
    pricePerWord: "por",
    primaryColorLabel: "Cor principal",
    processIntro: "Da ideia à entrega, cuidamos de tudo.",
    processNavLabel: "Como funciona",
    processStepChoose: "Escolha",
    processStepChooseDetailPrefix: "Você escolhe o kit no site e manda a ideia no ",
    processStepPersonalization: "Personalização",
    processStepPersonalizationDetail: "Colocamos o nome, a idade e as cores combinadas da festa.",
    processStepProduction: "Produção",
    processStepProductionDetail: "Imprimimos, recortamos e montamos cada peça com cuidado.",
    processStepShipping: "Envio",
    processStepShippingDetail: "A caixa sai protegida e com rastreio para todo o Brasil.",
    productFieldLabel: "Produto",
    quickOrderWhatsAppGreeting:
      "Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.",
    shareButton: "Compartilhar",
    shareKitGreetingTemplate: "Olá! Olha este kit: {url}",
    shippingEstimateTemplate:
      "Estimativa para {place}: entre {low} e {high}. É uma faixa por região do CEP, não o valor fechado do frete. Nós confirmamos no WhatsApp.",
    shippingNationwideSuffix: " • Envio para todo o Brasil",
    shippingRegionBahia: "Bahia",
    shippingRegionCenterWest: "Centro-Oeste",
    shippingRegionMinasGerais: "Minas Gerais",
    shippingRegionNordesteCoastal: "Pernambuco, Alagoas, Paraíba e Rio Grande do Norte",
    shippingRegionNorthNortheast: "Norte e Nordeste",
    shippingRegionParanaSantaCatarina: "Paraná e Santa Catarina",
    shippingRegionRioEspiritoSanto: "Rio de Janeiro e Espírito Santo",
    shippingRegionRioGrandeDoSul: "Rio Grande do Sul",
    shippingRegionSaoPaulo: "São Paulo",
    shippingRegionSergipe: "Sergipe",
    shippingStillCalculatingToast: "O frete está sendo calculado.",
    shopeeLabel: "Shopee",
    shortcutsHeading: "Atalhos",
    siteOrderWhatsAppGreeting:
      "Olá, Ateliê Espaço Criativo! Vim pelo site e gostaria de fazer um pedido/orçamento:",
    skipToMainContent: "Pular para o conteúdo principal",
    stateFieldLabel: "Estado",
    storeName: "Ateliê Espaço Criativo",
    streetAddressFieldLabel: "Logradouro",
    superPartyKitDescription:
      "Para festas completas! Escolha entre receber pronto para uso ou na versão Kit Montagem para economizar no envio.",
    superPartyKitDifferentialPrefix: " Arte exclusiva aprovada com você no ",
    superPartyKitFinishingDetail: " Papel firme, laços e apliques em camadas",
    superPartyKitImageAlt:
      "Super kit com cinco modelos de caixas 3D coordenadas sobre bandeja dourada",
    superPartyKitPiecesAverage:
      " A cada 5 peças: 1 Milk, 1 Pirâmide, 1 Sushi, 1 Sacolinha e 1 Porta‑Bis",
    superPartyKitTitle: "Super Kit Festa Personalizada",
    svgGradientTagNames: "radialGradient, linearGradient",
    switchToDarkModeLabel: "Mudar para modo escuro",
    switchToLightModeLabel: "Mudar para modo claro",
    themeExitScaleRotate: "scale(0.1) rotate(4deg)",
    themeIdleScaleRotate: "scale(0.55) rotate(-6deg)",
    themeIntroScaleRotate: "scale(1) rotate(0deg)",
    themeLabel: "Tema",
    themeRevealEaseBezier: "cubic-bezier(0.33, 0.04, 0.18, 1)",
    totalForQuantityLabelTemplate: "Total para {pieces} peças: {total}",
    totalPriceForQuantityTemplate: "Total: {total} para {pieces}{pieceWord}",
    tubeDescription: "Tubete com tampa e rótulo no tema da festa, pronto para rechear.",
    tubeDifferentialDetail: " Cabe doce, confete ou um recadinho",
    tubeFinishingDetail: " Rótulo impresso em alta definição",
    tubeImageAlt: "Tubete personalizado para guloseimas",
    tubeIncludesDetail: " Tubete com rótulo e tampa",
    tubeProductName: "Tubete",
    undoActionLabel: "Desfazer",
    unrecognizedPostalCodeMessage: "Não reconheci esse CEP.",
    viewCatalogFooter: "Ver catálogo completo",
    viewCatalogLink: "Ver catálogo completo",
    viewCatalogLinkWithSpace: "Ver catálogo completo",
    whatsappFormLineTemplate: "• *{label}:* {value}",
    whatsappWord: "WhatsApp",
    writeOnArtLabel: "Escrever na arte",
    writeOnBoardPrompt: "Texto",
    ziplockBagDescription: "Saquinho com fecho para guloseimas, com etiqueta no tema da festa.",
    ziplockBagDifferentialDetail: " Fecha e abre de novo, fácil de entregar na saída",
    ziplockBagFinishingDetail: " Plástico resistente e etiqueta impressa",
    ziplockBagImageAlt: "Saquinho ziplock com fecho e etiqueta personalizada",
    ziplockBagIncludesDetail: " Saquinhos com fecho e etiqueta",
    ziplockBagLabel: "Saquinho",
    ziplockBagTitle: "Saquinho Ziplock",
  },
} satisfies CopySource;

export const copy = copyWithTokens(copySource);
export type CopyTextKey = keyof typeof copySource.text;

type CopyParameter = number | string;
type CopyParameterNames<Template extends string> =
  Template extends `${string}{${infer Name}}${infer Remaining}`
    ? Name | CopyParameterNames<Remaining>
    : never;
type CopyParameters<Template extends string> = Readonly<
  Record<CopyParameterNames<Template>, CopyParameter>
>;
type ExactCopyParameters<
  Template extends string,
  Parameters extends CopyParameters<Template>,
> = Parameters & Readonly<Record<Exclude<keyof Parameters, CopyParameterNames<Template>>, never>>;

export function formatCopyText<
  const Template extends string,
  const Parameters extends CopyParameters<Template>,
>(template: Template, parameters: ExactCopyParameters<Template, Parameters>): string {
  const parameterValues = parameters as Readonly<Record<string, CopyParameter>>;
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/gu, (placeholder, key: string) => {
    if (!Object.hasOwn(parameterValues, key)) {
      return placeholder;
    }
    return String(parameterValues[key]);
  });
}
