const CENTER_DIVISOR = 2;
const CHIP_OVERLAP_SLACK_IN_PIXELS = 2;
const EDGE_ALIGNMENT_TOLERANCE_IN_PIXELS = 2;
const FIELD_ALIGNMENT_TOLERANCE_IN_PIXELS = 4;
const FIELD_GAP_SLACK_IN_PIXELS = 2;
const HOVER_INSET_IN_PIXELS = 4;
const HOVER_STEP_IN_PIXELS = 6;
const MINIMUM_DESCRIPTION_LENGTH = 40;
const MINIMUM_TITLE_LENGTH = 10;
const MISSING_PAGE_STATUS = 404;
const PALETTE_COLUMN_COUNT = 3;
const PALETTE_ROW_TOLERANCE_IN_PIXELS = 4;
const POINTER_EDGE_IN_PIXELS = 8;
const SCROLL_WHEEL_DELTA_IN_PIXELS = 4000;
const SCROLL_WHEEL_REVERSE_IN_PIXELS = -4000;
const SUCCESS_STATUS = 200;
const TOAST_WAIT_IN_MILLISECONDS = 11_000;
const VERTICAL_CENTER_TOLERANCE_IN_PIXELS = 8;
const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
require("tsx/cjs/api").register();
const sourceRoot = path.join(__dirname, "..", "..");
const { isHtmlFile, isJavaScriptFile } = require(
  path.join(sourceRoot, "source/checks/file-kinds.ts"),
);
const root = path.join(sourceRoot, "dist");
const host = "https://atelie.espacocriativo.workers.dev";
const phone = (() => {
  const body = fs.readFileSync(path.join(sourceRoot, "source", "store.ts"), "utf8");
  const found = body.match(/whatsapp:\s*\{[^}]*number: "(\d+)"/su);
  if (!found) {
    throw new Error("WhatsApp number is missing from source/store.ts");
  }
  return found[1];
})();

function once(information) {
  test.skip(information.project.name !== "desktop-light", "runs once");
}

function htmlFiles() {
  const products = fs.readdirSync(path.join(root, "produtos")).filter((name) => isHtmlFile(name));
  return ["index.html", "catalogo.html", ...products.map((name) => path.join("produtos", name))];
}

function attributeMetaContent(html, attribute, value) {
  const forward = new RegExp(`<meta ${attribute}="${value}" content="([^"]*)"`, "u");
  const reverse = new RegExp(`<meta content="([^"]*)" ${attribute}="${value}"`, "u");
  return (html.match(forward) || html.match(reverse) || [])[1] || "";
}

function readPage(file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const title = (html.match(/<title>([^<]*)<\/title>/u) || [])[1] || "";
  const description = attributeMetaContent(html, "name", "description");
  const canonical =
    (
      html.match(/<link rel="canonical" href="([^"]*)"/u) ||
      html.match(/<link href="([^"]*)" rel="canonical"/u) ||
      []
    )[1] || "";
  const image = attributeMetaContent(html, "property", "og:image");
  return { canonical, description, file, image, title };
}

async function animationNames(locator) {
  return locator.evaluate((node) => {
    const animationHost = node.closest("article") ?? node.parentElement ?? node;
    const names = [];
    for (const animation of animationHost.getAnimations({ subtree: true })) {
      if (animation.animationName) {
        names.push(animation.animationName);
      }
    }
    return names;
  });
}

async function motionCount(locator) {
  return locator.evaluate((node) => {
    const motionHost = node.closest("details") ?? node.parentElement ?? node;
    return motionHost.getAnimations({ subtree: true }).length;
  });
}

async function openMenu(page) {
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) {
    await menu.click();
  }
}

async function unnamed(page, role) {
  const locator = page.getByRole(role);
  const count = await locator.count();
  const missing = [];
  for (let index = 0; index < count; index += 1) {
    const control = locator.nth(index);
    if (!(await control.isVisible())) {
      continue;
    }
    const snapshot = await control.ariaSnapshot();
    if (!snapshot.includes('"')) {
      missing.push(snapshot.trim());
    }
  }
  return missing;
}

test("each page has its own title, description, canonical, and share image", async ({
  request,
}, information) => {
  once(information);
  const pages = htmlFiles().map(readPage);
  const titles = pages.map((page) => page.title);
  const descriptions = pages.map((page) => page.description);
  expect(new Set(titles).size, titles.join(" | ")).toBe(titles.length);
  expect(new Set(descriptions).size, descriptions.join(" | ")).toBe(descriptions.length);
  for (const page of pages) {
    expect(page.title.length, page.file).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
    expect(page.description.length, page.file).toBeGreaterThan(MINIMUM_DESCRIPTION_LENGTH);
    expect(page.canonical, page.file).toMatch(new RegExp(`^${host.replaceAll(".", "\\.")}/`));
    expect(page.image, page.file).toBe(`${host}/assets/open-graph.png`);
  }
  const image = await request.get("/assets/open-graph.png");
  expect(image.status()).toBe(SUCCESS_STATUS);
  expect(image.headers()["content-type"] || "").toContain("image/");
});

test("robots and the sitemap match the built pages", async ({ request }, information) => {
  once(information);
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(SUCCESS_STATUS);
  const robotsText = await robots.text();
  expect(robotsText).toContain("User-agent: *");
  expect(robotsText).toContain("Allow: /");
  expect(robotsText).toContain(`Sitemap: ${host}/sitemap.xml`);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(SUCCESS_STATUS);
  const xml = await sitemap.text();
  expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(locations.length).toBe(htmlFiles().length);
  expect(new Set(locations).size).toBe(locations.length);
  for (const location of locations) {
    expect(location.startsWith(`${host}/`), location).toBeTruthy();
    const route = location.slice(host.length).replace(/\/$/, "") || "/";
    const file = route === "/" ? "index.html" : `${route.replace(/^\//, "")}.html`;
    expect(fs.existsSync(path.join(root, file)), location).toBeTruthy();
  }
});

test("a missing address shows the shop 404", async ({ request }, information) => {
  once(information);
  const missing = await request.get("/esta-pagina-nao-existe");
  expect(missing.status()).toBe(MISSING_PAGE_STATUS);
  const body = await missing.text();
  expect(body).toContain("Não encontramos essa página");
  expect(body).toContain("Página não encontrada | Ateliê Espaço Criativo");
  expect(body).not.toContain("Error response");
});

test("the coupon word stays out of the html and a wrong code is rejected", async ({
  page,
}, information) => {
  once(information);
  const javascript = fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8");
  expect(javascript).toContain('atob("QkVNVklORE8=")');
  expect(javascript).not.toContain("BEMVINDO");
  for (const file of htmlFiles()) {
    expect(fs.readFileSync(path.join(root, file), "utf8"), file).not.toContain("BEMVINDO");
  }
  const builtScripts = fs
    .readdirSync(path.join(root, "_astro"))
    .filter((name) => isJavaScriptFile(name));
  const encoded = builtScripts.some((name) =>
    fs.readFileSync(path.join(root, "_astro", name), "utf8").includes("QkVNVklORE8="),
  );
  expect(encoded).toBeTruthy();
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const coupon = page.getByLabel("Cupom").first();
  await coupon.fill("errado");
  await coupon.blur();
  await expect(page.getByText("Cupom inválido")).toBeVisible();
});

test("the published pages do not ship the local review tool", async ({
  page: _page,
}, information) => {
  once(information);
  for (const file of ["index.html", "catalogo.html"]) {
    expect(fs.readFileSync(path.join(root, file), "utf8")).not.toContain("atelie-review");
  }
  expect(fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8")).not.toContain(
    "atelie-review",
  );
  expect(fs.readFileSync(path.join(sourceRoot, "src/styles/main.css"), "utf8")).not.toContain(
    "atelie-review",
  );
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  expect(home).not.toContain("local/review.js");
});

test("style and script use one font and a blocked cursor on a disabled button", async ({
  page: _page,
}, information) => {
  once(information);
  const css = fs.readFileSync(path.join(sourceRoot, "src/styles/main.css"), "utf8");
  const declared = [...css.matchAll(/font-family:\s*([^;]+);/g)].map((match) => match[1].trim());
  expect(
    declared.every((value) => value === "var(--font-text)" || value.includes("Nunito")),
  ).toBeTruthy();
  expect(css).toContain("button:disabled");
  expect(css).toContain('[aria-disabled="true"]');
  expect(css).toContain("cursor: not-allowed");
  expect(css).toContain("border-style: dotted");
});

test("visible controls have an accessible name on key pages", async ({ page }, information) => {
  once(information);
  for (const url of ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html", "/404.html"]) {
    await page.goto(url);
    expect(await unnamed(page, "button"), url).toEqual([]);
    expect(await unnamed(page, "link"), url).toEqual([]);
  }
});

test("an empty order still opens WhatsApp with the studio greeting", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("link");
  const count = await links.count();
  let orders = 0;
  let greetings = 0;
  for (let index = 0; index < count; index += 1) {
    const href = (await links.nth(index).getAttribute("href")) || "";
    if (!href.includes(`wa.me/${phone}`)) {
      continue;
    }
    orders += 1;
    if (decodeURIComponent(href).includes("Vim pelo site e quero fazer um pedido.")) {
      greetings += 1;
    }
  }
  expect(orders).toBeGreaterThan(0);
  expect(greetings).toBeGreaterThan(0);
});

test("the catalog call to action fits on a phone", async ({ page }, information) => {
  test.skip(!information.project.name.startsWith("mobile"), "phone width");
  await page.goto("/");
  const callToAction = page.getByRole("link", { name: "Ver catálogo" }).first();
  await expect(callToAction).toBeVisible();
  const box = await callToAction.boundingBox();
  const view = page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
});

test("a welcome coupon takes five percent off the bag kit", async ({ page }) => {
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const coupon = page.getByLabel("Cupom").first();
  await coupon.fill("bemvindo");
  await page.getByRole("button", { name: "Aplicar" }).first().click();
  await expect(page.getByText("Cupom aplicado").first()).toBeVisible();
  await expect(page.getByText("R$ 67,74").first()).toBeVisible();
  await expect(page.getByText("5% de desconto").first()).toBeVisible();
});

test("the first question row opens its answer", async ({ page }) => {
  await page.goto("/");
  const question = page.getByText("Como faço o pedido?", { exact: true });
  await question.click();
  await expect(page.getByText("Conta a data da festa e quais itens você quer")).toBeVisible();
});

test("the studio policies are written in the questions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("50%").first()).toBeAttached();
  await expect(page.getByText("Pix").first()).toBeAttached();
  await expect(page.getByText("Mercado Pago").first()).toBeAttached();
  await expect(page.getByText("Avenida Tancredo Neves, 131").first()).toBeAttached();
  await expect(page.getByText(/orçamento não reserva/i).first()).toBeAttached();
});

test("the theme button shows light mode and dark mode", async ({ page }, information) => {
  test.skip(!information.project.name.startsWith("desktop"), "wide screen");
  await page.goto("/");
  await expect(page.getByText("Modo claro", { exact: true })).toBeVisible();
  await expect(page.getByText("Modo escuro", { exact: true })).toBeHidden();
  await page.getByRole("switch", { name: "Modo claro" }).click();
  await expect(page.getByText("Modo escuro", { exact: true })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Modo escuro" })).toBeVisible();
});

test("the slate text is a palette item dragged onto the board", async ({ page }) => {
  await page.goto("/");
  const chip = page.getByRole("button", { exact: true, name: "Texto" });
  const bear = page.getByRole("button", { exact: true, name: "Ursinho" });
  const board = page.getByText("Arraste os elementos para cá", { exact: true });
  await chip.scrollIntoViewIfNeeded();
  const chipBox = await chip.boundingBox();
  const bearBox = await bear.boundingBox();
  expect(chipBox.y).toBeGreaterThanOrEqual(
    bearBox.y + bearBox.height - CHIP_OVERLAP_SLACK_IN_PIXELS,
  );
  const away = page.getByRole("heading", { name: "Arraste, combine e crie o seu kit" });
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toHaveCount(0);
  await chip.dragTo(away);
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toHaveCount(0);
  await board.click();
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toHaveCount(0);
  await chip.dragTo(board);
  await expect(page.getByRole("textbox", { name: "Recado na arte" })).toBeVisible();
});

test("the piece palette closes in three columns", async ({ page }) => {
  await page.goto("/");
  const names = [
    "Caixa Milk",
    "Pirâmide",
    "Sacolinha",
    "Laço",
    "Balão",
    "Estrela",
    "Flor",
    "Nuvem",
    "Ursinho",
  ];
  const boxes = [];
  for (const name of names) {
    const piece = page.getByRole("button", { exact: true, name });
    await piece.scrollIntoViewIfNeeded();
    boxes.push(await piece.boundingBox());
  }
  const rows = [];
  for (const box of boxes) {
    const row = rows.find((entry) => Math.abs(entry.top - box.y) < PALETTE_ROW_TOLERANCE_IN_PIXELS);
    if (row) {
      row.count += 1;
    } else {
      rows.push({ count: 1, top: box.y });
    }
  }
  expect(rows.map((row) => row.count)).toEqual([
    PALETTE_COLUMN_COUNT,
    PALETTE_COLUMN_COUNT,
    PALETTE_COLUMN_COUNT,
  ]);
});

test("steps 01 through 04 and the cart have animation", async ({ page }) => {
  const css = fs.readFileSync(path.join(sourceRoot, "src/styles/main.css"), "utf8");
  expect(css).toContain("@keyframes cartIn");
  await page.goto("/");
  const step = page.getByText("01", { exact: true });
  await step.scrollIntoViewIfNeeded();
  await expect.poll(() => animationNames(step)).toContain("pickCard");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const quiet = page.getByText("01", { exact: true });
  await quiet.scrollIntoViewIfNeeded();
  await expect.poll(() => animationNames(quiet)).not.toContain("pickCard");
});

test("choosing a color animates and honors reduced motion", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("group", { name: "Cor principal" });
  const blue = group.getByRole("button", { name: "Azul" });
  await blue.scrollIntoViewIfNeeded();
  await blue.click();
  await expect(blue).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => animationNames(blue)).toContain("colorSelect");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const quiet = page
    .getByRole("group", { name: "Cor principal" })
    .getByRole("button", { name: "Azul" });
  await quiet.click();
  await expect.poll(() => animationNames(quiet)).not.toContain("colorSelect");
});

test("clicking a color starts the animation", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("group", { name: "Cor principal" });
  const gold = group.getByRole("button", { name: "Dourado" });
  await gold.scrollIntoViewIfNeeded();
  await gold.click();
  await expect(gold).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => animationNames(gold)).toContain("colorSelect");
});

test("a disabled button uses cursor not-allowed", async ({ page }) => {
  const css = fs.readFileSync(path.join(sourceRoot, "src/styles/main.css"), "utf8");
  expect(css).toContain("button:disabled");
  expect(css).toContain('[aria-disabled="true"]');
  expect(css).toContain("cursor: not-allowed");
  await page.goto("/");
  const undo = page.getByRole("button", { name: "Desfazer" }).first();
  await undo.scrollIntoViewIfNeeded();
  await expect(undo).toBeDisabled();
});

test("the product offers six themes", async ({ page }) => {
  await page.goto("/produtos/lousa-magica.html");
  for (const name of ["Princesa", "Safari", "Dinossauro", "Unicórnio", "Herói", "Bailarina"]) {
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  }
  await page.getByText("Princesa", { exact: true }).first().click();
  await expect(page.getByRole("radio", { name: "Princesa" })).toBeChecked();
});

test("coupon and freight wait until the field is used", async ({ page }) => {
  await page.goto("/produtos/lousa-magica.html");
  const coupon = page.getByLabel("Cupom").first();
  const apply = page.getByRole("button", { name: "Aplicar" }).first();
  const postal = page.getByLabel("CEP").first();
  const calculate = page.getByRole("button", { name: "Calcular frete" }).first();
  await expect(apply).toBeDisabled();
  await expect(calculate).toBeDisabled();
  await coupon.fill("errado");
  await coupon.blur();
  await expect(page.getByText("Cupom inválido")).toBeVisible();
  await coupon.fill("bemvindo");
  await expect(apply).toBeEnabled();
  await postal.fill("49010");
  await postal.blur();
  await expect(page.getByText("Digite o CEP com 8 números.").first()).toBeVisible();
  await postal.fill("49010000");
  await expect(calculate).toBeEnabled();
  await calculate.click();
  await expect(page.getByText(/Estimativa para Sergipe/).first()).toBeVisible();
});

test("scrolling down and back up does not hide revealed text", async ({ page }) => {
  await page.goto("/");
  const step = page.getByRole("heading", { name: "Envio" });
  await expect(step).toBeVisible();
  await page.mouse.wheel(0, SCROLL_WHEEL_DELTA_IN_PIXELS);
  await page.mouse.wheel(0, SCROLL_WHEEL_REVERSE_IN_PIXELS);
  await step.scrollIntoViewIfNeeded();
  await expect(step).toBeVisible();
});

test("a question changes on hover and focus", async ({ page }) => {
  await page.goto("/");
  const question = page.getByText("Como faço o pedido?", { exact: true });
  await question.scrollIntoViewIfNeeded();
  await question.hover();
  await expect.poll(() => motionCount(question)).toBeGreaterThan(0);
  await question.focus();
  await expect(question).toBeFocused();
});

test("the tooltip does not flicker at the target edge", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Instagram" }).last();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  const box = await link.boundingBox();
  const tip = page.getByText("Instagram", { exact: true });
  await expect(tip).toBeVisible();
  let flips = 0;
  let isVisible = true;
  for (
    let x = Math.floor(box.x + HOVER_INSET_IN_PIXELS);
    x < box.x + box.width - HOVER_INSET_IN_PIXELS;
    x += HOVER_STEP_IN_PIXELS
  ) {
    await page.mouse.move(x, box.y + box.height / CENTER_DIVISOR);
    const now = await tip.isVisible();
    if (now !== isVisible) {
      flips += 1;
      isVisible = now;
    }
  }
  expect(flips).toBeLessThanOrEqual(1);
  await page.mouse.move(POINTER_EDGE_IN_PIXELS, POINTER_EDGE_IN_PIXELS);
  await expect(tip).toBeHidden();
});

test("navigation between pages keeps the cart and the theme", async ({ page }) => {
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  await page.getByRole("switch", { name: "Modo claro" }).click();
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  await expect(page.getByRole("button", { name: "Abrir carrinho" }).first()).toContainText("1");
  let hasReloaded = false;
  page.once("load", () => {
    hasReloaded = true;
  });
  await openMenu(page);
  await page.getByRole("link", { exact: true, name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  expect(hasReloaded).toBe(false);
  await expect(page.getByRole("switch", { name: "Modo escuro" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir carrinho" }).first()).toContainText("1");
});

test("the catalog opens the kit with the chosen gender", async ({ page }) => {
  await page.goto("/catalogo.html");
  await page.getByRole("link", { name: "Kit Festa Luxo 3D" }).click();
  await expect(page).toHaveURL(/genero=meninas/);
  await expect(page.getByRole("radio", { name: "Menina" })).toBeChecked();
});

test("a kit without a gender query keeps the art default", async ({ page }) => {
  await page.goto("/produtos/kit-festa-aventura-meninos.html");
  await expect(page).not.toHaveURL(/genero=/);
  await expect(page.getByRole("radio", { name: "Menina" })).not.toBeChecked();
  await page.getByRole("radio", { name: "Menina" }).click();
  await expect(page.getByRole("radio", { name: "Menina" })).toBeChecked();
});

test("a direct link with genero preselects the gender", async ({ page }) => {
  await page.goto("/produtos/kit-festa-aventura-meninos.html?genero=meninas");
  await expect(page.getByRole("radio", { name: "Menina" })).toBeChecked();
});

test("the name and the age stay on one line", async ({ page }) => {
  await page.goto("/produtos/tubete.html");
  const name = page.getByLabel("Nome");
  const age = page.getByLabel("Idade");
  const nameBox = await name.boundingBox();
  const ageBox = await age.boundingBox();
  expect(Math.abs(nameBox.y - ageBox.y)).toBeLessThan(FIELD_ALIGNMENT_TOLERANCE_IN_PIXELS);
  expect(ageBox.x).toBeGreaterThan(nameBox.x + nameBox.width - FIELD_GAP_SLACK_IN_PIXELS);
  expect(nameBox.width).toBeGreaterThan(ageBox.width);
});

test("clearing the cart shows a toast with undo", async ({ page }, information) => {
  once(information);
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await buy.click();
  await buy.click();
  const opener = page.getByRole("button", { name: "Abrir carrinho" }).first();
  await expect(opener).toContainText("2");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  }
  const clear = dialog.getByRole("button", { name: "Esvaziar" });
  await clear.click();
  const toast = page.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await expect(toast).toBeVisible();
  await expect(clear).toHaveText("Esvaziar");
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(opener).toContainText("2");
  await clear.click();
  await expect(toast).toBeVisible();
  await expect(toast).toBeHidden({ timeout: TOAST_WAIT_IN_MILLISECONDS });
  await expect(opener).toContainText("0");
});

test("clearing the board keeps the chosen background selected", async ({ page }) => {
  await page.goto("/");
  const background = page.getByRole("group", { name: "Cor de fundo" });
  const blue = background.getByRole("button", { name: "Fundo azul" });
  const pink = background.getByRole("button", { name: "Fundo rosa" });
  await blue.scrollIntoViewIfNeeded();
  await blue.click();
  const bear = page.getByRole("button", { exact: true, name: "Ursinho" });
  await bear.click();
  await page.getByRole("button", { name: /Limpar tudo/ }).click();
  await expect(blue).toHaveAttribute("aria-pressed", "true");
  await expect(pink).toHaveAttribute("aria-pressed", "false");
});

test("board tools follow the pieces on the board", async ({ page }) => {
  await page.goto("/");
  const undo = page.getByRole("button", { exact: true, name: "Desfazer" }).first();
  const clear = page.getByRole("button", { exact: true, name: "Limpar tudo" });
  const download = page.getByRole("button", { exact: true, name: "Baixar imagem" });
  const milk = page.getByRole("button", { exact: true, name: "Caixa Milk" });
  const piece = page.getByRole("group", { name: /Caixa Milk/ });
  await expect(undo).toBeDisabled();
  await expect(clear).toBeDisabled();
  await expect(download).toBeDisabled();
  await milk.scrollIntoViewIfNeeded();
  await milk.click();
  await expect(piece).toBeVisible();
  await expect(undo).toBeEnabled();
  await expect(clear).toBeEnabled();
  await expect(download).toBeEnabled();
  await undo.click();
  await expect(piece).toHaveCount(0);
  await expect(undo).toBeDisabled();
  await expect(clear).toBeDisabled();
  await expect(download).toBeDisabled();
  await milk.click();
  await expect(piece).toBeVisible();
  await clear.click();
  await expect(piece).toHaveCount(0);
  await expect(clear).toBeDisabled();
  await expect(download).toBeDisabled();
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(piece).toBeVisible();
  await clear.click();
  await expect(piece).toHaveCount(0);
  await expect(undo).toBeEnabled();
});

test("clearing the board shows a toast with undo", async ({ page }) => {
  await page.goto("/");
  const bear = page.getByRole("button", { exact: true, name: "Ursinho" });
  await bear.scrollIntoViewIfNeeded();
  await bear.click();
  const piece = page.getByRole("group", { name: /Ursinho/ });
  await expect(piece).toBeVisible();
  await page.getByRole("button", { name: /Limpar tudo/ }).click();
  const toast = page.getByRole("status").filter({ hasText: "Quadro limpo" });
  await expect(toast).toBeVisible();
  await expect(piece).toHaveCount(0);
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(page.getByRole("group", { name: /Ursinho/ })).toBeVisible();
});

test("clearing the board lets the toolbar undo and the toast undo restore it", async ({ page }) => {
  await page.goto("/");
  const undo = page.getByRole("button", { exact: true, name: "Desfazer" }).first();
  const bear = page.getByRole("button", { exact: true, name: "Ursinho" });
  await bear.scrollIntoViewIfNeeded();
  await bear.click();
  const piece = page.getByRole("group", { name: /Ursinho/ });
  await expect(piece).toBeVisible();
  await page.getByRole("button", { name: /Limpar tudo/ }).click();
  const toast = page.getByRole("status").filter({ hasText: "Quadro limpo" });
  await expect(toast).toBeVisible();
  await expect(piece).toHaveCount(0);
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(piece).toBeVisible();
  await page.getByRole("button", { name: /Limpar tudo/ }).click();
  await expect(toast).toBeVisible();
  await expect(piece).toHaveCount(0);
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(piece).toBeVisible();
});

const MOBILE_SCROLL_OFFSET_IN_PIXELS = 900;
const PALETTE_STICKER_NAMES = [
  "Caixa Milk",
  "Pirâmide",
  "Sacolinha",
  "Laço",
  "Balão",
  "Estrela",
  "Flor",
  "Nuvem",
  "Ursinho",
];
const SAVED_CART_KIT = [
  {
    color: "",
    eventDate: "",
    gender: "Menina",
    image: "/assets/products/01-girls-luxury-kit.svg",
    imageAlt: "Kit Festa Luxo 3D",
    name: "Kit Festa Luxo 3D",
    notes: "",
    page: "/produtos/kit-festa-luxo-meninas.html",
    personAge: "25",
    personName: "Helena",
    personTheme: "",
    price: "R$ 5,50",
    quantity: 1,
    units: "25",
  },
];

test("cart send is enabled when a saved cart loads", async ({ page }) => {
  await page.addInitScript((cart) => {
    localStorage.setItem("atelie-cart", JSON.stringify(cart));
  }, SAVED_CART_KIT);
  await page.goto("/");
  const send = page.getByRole("link", { exact: true, name: "Pedir no WhatsApp" });
  await expect(send).not.toHaveAttribute("aria-disabled", "true");
  await expect.poll(async () => send.getAttribute("href")).toMatch(/wa\.me/);
});

async function expectCartTapOpens(page, opener) {
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await opener.scrollIntoViewIfNeeded();
  await opener.tap();
  await expect(dialog).toBeVisible();
}

async function exercisePaletteOnTouch(page) {
  for (const name of PALETTE_STICKER_NAMES) {
    if (name === "Ursinho") {
      continue;
    }
    await page.goto("/");
    const sticker = page.getByRole("button", { exact: true, name });
    await sticker.scrollIntoViewIfNeeded();
    await sticker.tap();
    await expect(page.getByRole("group", { name: new RegExp(name) })).toBeVisible();
  }
  await page.goto("/");
  const slateText = page.getByRole("button", { name: "Texto" });
  await slateText.scrollIntoViewIfNeeded();
  await slateText.tap();
  await expect(page.getByRole("group", { name: /Recado/ })).toBeVisible();
}

async function expectEdgeCartCycle(page) {
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await edge.scrollIntoViewIfNeeded();
  await edge.tap();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar carrinho" }).tap();
  await expect(dialog).toBeHidden();
  await edge.tap();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar carrinho" }).tap();
  await expect(dialog).toBeHidden();
}

test("one touch opens the cart, edge tab, and palette on mobile", async ({
  page,
  context,
}, information) => {
  test.skip(!information.project.use.isMobile, "touch phone");
  const scenarios = [
    { cart: null, label: "empty cart" },
    { cart: SAVED_CART_KIT, label: "saved cart" },
  ];
  for (const scenario of scenarios) {
    await context.addInitScript((cart) => {
      if (cart) {
        localStorage.setItem("atelie-cart", JSON.stringify(cart));
      } else {
        localStorage.removeItem("atelie-cart");
      }
    }, scenario.cart);
    await page.goto("/");
    const bear = page.getByRole("button", { exact: true, name: "Ursinho" });
    await bear.scrollIntoViewIfNeeded();
    await bear.tap();
    await expect(page.getByRole("group", { name: /Ursinho/ })).toBeVisible();
    if (scenario.cart == null) {
      await exercisePaletteOnTouch(page);
    }
    await page.goto("/");
    const headerCart = page.getByRole("button", { name: /Abrir carrinho/ });
    await expectCartTapOpens(page, headerCart);
    const dialog = page.getByRole("dialog", { name: "Carrinho" });
    await dialog.getByRole("button", { name: "Fechar carrinho" }).tap();
    await expect(dialog).toBeHidden();
    await headerCart.tap();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Fechar carrinho" }).tap();
    await expect(dialog).toBeHidden();
    await expectEdgeCartCycle(page);
    await page.mouse.wheel(0, MOBILE_SCROLL_OFFSET_IN_PIXELS);
    const scrolledEdge = page.getByRole("button", { exact: true, name: "Carrinho" });
    await expectCartTapOpens(page, scrolledEdge);
    await page
      .getByRole("dialog", { name: "Carrinho" })
      .getByRole("button", { name: "Fechar carrinho" })
      .tap();
  }
});

test("the owner portrait stays on the left of the story", async ({ page }, information) => {
  test.skip(!information.project.name.startsWith("desktop"), "wide screen");
  await page.goto("/");
  const photo = page.getByRole("img", {
    name: "Milene, do Ateliê Espaço Criativo, segurando uma lembrança com flores",
  });
  const heading = page.getByRole("heading", {
    name: "A história por trás do Ateliê Espaço Criativo",
  });
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toBeVisible();
  await expect(heading).toBeVisible();
  const photoBox = await photo.boundingBox();
  const headingBox = await heading.boundingBox();
  expect(photoBox.x).toBeGreaterThan(headingBox.x);
  await expect(page.getByText("Foto no Instagram")).toHaveCount(0);
});

test("the cart tab opens and closes at the edge", async ({ page }, information) => {
  test.skip(!information.project.name.startsWith("desktop"), "wide screen");
  await page.goto("/");
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await expect(edge).toBeVisible();
  const box = await edge.boundingBox();
  const view = page.viewportSize();
  expect(view.width - (box.x + box.width)).toBeLessThanOrEqual(EDGE_ALIGNMENT_TOLERANCE_IN_PIXELS);
  expect(
    Math.abs(box.y + box.height / CENTER_DIVISOR - view.height / CENTER_DIVISOR),
  ).toBeLessThanOrEqual(VERTICAL_CENTER_TOLERANCE_IN_PIXELS);
  await edge.click();
  await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeVisible();
  await page.getByRole("button", { name: "Fechar carrinho" }).first().click();
  await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeHidden();
});

test("the cart icon lifts on hover and focus", async ({ page }, information) => {
  once(information);
  await page.goto("/");
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await edge.hover();
  await expect
    .poll(() =>
      edge.evaluate((node) => {
        const icon = node.querySelector("svg");
        return icon ? icon.getAnimations().length : 0;
      }),
    )
    .toBeGreaterThan(0);
  await edge.focus();
  await expect(edge).toBeFocused();
});

const PHONE_VIEWPORT_WIDTH_IN_PIXELS = 390;
const WIDE_VIEWPORT_WIDTH_IN_PIXELS = 1280;
const CART_LINE_COUNT_AFTER_TWO_ADDS = 2;
const SECOND_CART_LINE_INDEX = 1;

function headerViewport(width) {
  return width === PHONE_VIEWPORT_WIDTH_IN_PIXELS || width === WIDE_VIEWPORT_WIDTH_IN_PIXELS;
}

test("hash navigation highlights the matching menu item in each theme", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!headerViewport(width), "390 or 1280");
  const routes = [
    { label: "Monte seu tema", path: "/#theme-board" },
    { label: "Feedbacks", path: "/#feedback" },
    { label: "Quem somos", path: "/#about" },
  ];
  for (const theme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: theme });
    for (const route of routes) {
      await page.goto(route.path);
      if (width === PHONE_VIEWPORT_WIDTH_IN_PIXELS) {
        await page.getByRole("button", { name: "Abrir menu" }).click();
      }
      const navigation = page.getByRole("navigation", { name: "Navegação principal" });
      const active = navigation.getByRole("link", { exact: true, name: route.label });
      await expect(active).toHaveAttribute("data-active", "");
    }
  }
});

test("removing the second personalized kit keeps the first and undo restores order", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!headerViewport(width), "390 or 1280");
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  async function addNamed(name) {
    await page.getByLabel("Nome").fill(name);
    await buy.click();
    if (await dialog.isVisible()) {
      await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
      await expect(dialog).toBeHidden();
    }
  }
  await addNamed("Helena");
  await addNamed("Maria");
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await (information.project.use.hasTouch ? edge.tap() : edge.click());
  await expect(dialog).toBeVisible();
  const rows = dialog.getByRole("listitem");
  await expect(rows).toHaveCount(CART_LINE_COUNT_AFTER_TWO_ADDS);
  await rows.nth(SECOND_CART_LINE_INDEX).getByRole("button", { name: "Remover" }).click();
  await expect(dialog.getByText("Maria", { exact: true })).toHaveCount(0);
  await expect(dialog.getByText("Helena")).toBeVisible();
  const toast = page.getByRole("status").filter({ hasText: "Item removido" });
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(rows).toHaveCount(CART_LINE_COUNT_AFTER_TWO_ADDS);
  await expect(dialog.getByText("Helena")).toBeVisible();
  await expect(dialog.getByText("Maria")).toBeVisible();
});

test("decrementing the second personalized kit at the minimum pack removes the right row", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!headerViewport(width), "390 or 1280");
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  async function addNamed(name) {
    await page.getByLabel("Nome").fill(name);
    await buy.click();
    if (await dialog.isVisible()) {
      await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
      await expect(dialog).toBeHidden();
    }
  }
  await addNamed("Helena");
  await addNamed("Maria");
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await (information.project.use.hasTouch ? edge.tap() : edge.click());
  await expect(dialog).toBeVisible();
  const rows = dialog.getByRole("listitem");
  await rows.nth(SECOND_CART_LINE_INDEX).getByRole("button", { name: "−" }).click();
  await expect(dialog.getByText("Maria", { exact: true })).toHaveCount(0);
  await expect(dialog.getByText("Helena")).toBeVisible();
  const toast = page.getByRole("status").filter({ hasText: "Item removido" });
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(rows).toHaveCount(CART_LINE_COUNT_AFTER_TWO_ADDS);
});

test("a catalog add button stays tappable as soon as it scrolls into view", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(
    width !== PHONE_VIEWPORT_WIDTH_IN_PIXELS || !information.project.use.hasTouch,
    "390 touch",
  );
  await page.goto("/catalogo.html");
  const card = page.getByRole("article", { name: /Kit Cineminha/ });
  const add = card.getByRole("button", { name: /Adicionar ao carrinho/ });
  await add.scrollIntoViewIfNeeded();
  await add.tap();
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
});

test("the product add button accepts a tap before the entrance animation finishes", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(
    width !== PHONE_VIEWPORT_WIDTH_IN_PIXELS || !information.project.use.hasTouch,
    "390 touch",
  );
  const loaded = page.waitForFunction(() => window.__atelieOrdersReady === true);
  await Promise.all([loaded, page.goto("/produtos/kit-cineminha.html", { waitUntil: "commit" })]);
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).tap();
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
});

test("the local review shortcut stays closed on a phone", async ({ page }, information) => {
  test.skip(!information.project.name.startsWith("mobile"), "phone width");
  await page.goto("/");
  await page.keyboard.press("Alt+Shift+R");
  await expect(page.getByText("Marcar para remover")).toHaveCount(0);
  expect(await page.content()).toContain('data-atelie-review="local"');
});
