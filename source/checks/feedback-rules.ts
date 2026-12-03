import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { listFiles } from "#source/checks/files.ts";

const portugueseStems = [
  "bailarina",
  "balde",
  "batizado",
  "caixinhas",
  "cineminha",
  "dinossauro",
  "doce",
  "faixa",
  "filtros",
  "foto",
  "futebol",
  "heroi",
  "jardim",
  "lousa",
  "meninas",
  "meninos",
  "milene",
  "montagem",
  "opcao",
  "padrinhos",
  "princesa",
  "regras",
  "revelacao",
  "sacolinhas",
  "tubete",
  "unicornio",
  "vitrine",
];

const requiredRoutes = [
  "src/pages/404.astro",
  "src/pages/catalogo.astro",
  "src/pages/index.astro",
  "src/pages/produtos/caixa-padrinhos-batizado.astro",
  "src/pages/produtos/caixinhas.astro",
  "src/pages/produtos/combo-mesa-meninos.astro",
  "src/pages/produtos/filtros-instagram.astro",
  "src/pages/produtos/kit-cha-revelacao.astro",
  "src/pages/produtos/kit-cineminha.astro",
  "src/pages/produtos/kit-diversao-balde.astro",
  "src/pages/produtos/kit-festa-aventura-meninos.astro",
  "src/pages/produtos/kit-festa-luxo-meninas.astro",
  "src/pages/produtos/kit-lembrancinhas-batizado.astro",
  "src/pages/produtos/kit-montagem-facil.astro",
  "src/pages/produtos/kit-sacolinhas-meninas.astro",
  "src/pages/produtos/lousa-magica.astro",
  "src/pages/produtos/saquinho-ziplock.astro",
  "src/pages/produtos/super-kit-festa.astro",
  "src/pages/produtos/tubete.astro",
];

const browserTestNames = [
  "the cart tab opens and closes at the edge",
  "the slate text is a palette item dragged onto the board",
  "choosing a color animates and honors reduced motion",
  "the theme button shows light mode and dark mode",
  "steps 01 through 04 and the cart have animation",
  "a disabled button uses cursor not-allowed",
  "scrolling down and back up does not hide revealed text",
  "a question changes on hover and focus",
  "the tooltip does not flicker at the target edge",
  "navigation between pages keeps the cart and the theme",
  "clicking a color starts the animation",
  "the catalog opens the kit with the chosen gender",
  "a direct link with genero preselects the gender",
  "the name and the age stay on one line",
  "clearing the cart shows a toast with undo",
];

const textExtensions = [".astro", ".css", ".js", ".json", ".md", ".ts", ".yml"];
const whatsappNumber = "5579999211250";

export function feedbackProblems(root: string): readonly string[] {
  if (!existsSync(join(root, "src/pages"))) {
    return [];
  }
  return [
    ...nameProblems(root),
    ...addressProblems(root),
    ...draftProblems(root),
    ...missingPageProblems(root),
    ...faviconProblems(root),
    ...assetBrandProblems(root),
    ...shopProblems(root),
    ...browserTestProblems(root),
  ];
}

function nameProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const route of requiredRoutes) {
    if (!existsSync(join(root, route))) {
      problems.push(`${route} is a required Portuguese route`);
    }
  }
  for (const filePath of listFiles(root)) {
    const relativePath = filePath.slice(root.length + 1);
    if (
      relativePath.startsWith("src/pages/") ||
      relativePath === "src/pages" ||
      relativePath.includes("/artifacts/")
    ) {
      continue;
    }
    for (const stem of pathStems(relativePath)) {
      if (portugueseStems.includes(stem)) {
        problems.push(`${relativePath} uses the Portuguese name ${stem}`);
      }
    }
  }
  return problems;
}

function addressProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const retiredHost = ["pages", "dev"].join(".");
  for (const filePath of listFiles(root)) {
    if (!textExtensions.some((extension) => filePath.endsWith(extension))) {
      continue;
    }
    const relativePath = filePath.slice(root.length + 1);
    const text = readFileSync(filePath, "utf8");
    if (text.includes(retiredHost)) {
      problems.push(`${relativePath} uses a ${retiredHost} URL`);
    }
    for (const match of text.matchAll(/55\d{11}/gu)) {
      if (match[0] !== whatsappNumber) {
        problems.push(`${relativePath} uses the wrong WhatsApp number`);
        break;
      }
    }
  }
  return problems;
}

function draftProblems(root: string): readonly string[] {
  const problems: string[] = [];
  if (existsSync(join(root, "src/drafts"))) {
    problems.push("src/drafts is still in the repository");
  }
  const manifest = join(root, "package.json");
  if (existsSync(manifest) && readFileSync(manifest, "utf8").includes("#drafts/")) {
    problems.push("package.json still imports drafts");
  }
  for (const filePath of listFiles(root)) {
    const relativePath = filePath.slice(root.length + 1);
    if (relativePath.startsWith("src/pages/") && relativePath.includes("option-")) {
      problems.push(`${relativePath} publishes a draft page`);
    }
  }
  return problems;
}

function missingPageProblems(root: string): readonly string[] {
  const filePath = join(root, "src/pages/404.astro");
  if (!existsSync(filePath)) {
    return ["src/pages/404.astro is missing"];
  }
  const text = readFileSync(filePath, "utf8");
  if (!text.includes('href="/catalogo"')) {
    return ["src/pages/404.astro must link to /catalogo"];
  }
  return [];
}

function assetBrandProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    const relativePath = filePath.slice(root.length + 1).replaceAll("\\", "/");
    if (!relativePath.startsWith("public/")) {
      continue;
    }
    const fileName = relativePath.split("/").pop() ?? "";
    const folded = fileName.toLowerCase();
    if (folded.includes("atelie") || folded.includes("ateliê")) {
      problems.push(`${relativePath} has atelie in the file name`);
    }
  }
  return problems;
}

function faviconProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const iconPath = join(root, "public/favicon.ico");
  if (!existsSync(iconPath) || statSync(iconPath).size === 0) {
    problems.push("public/favicon.ico is missing");
  }
  const layoutPath = join(root, "src/layouts/ShopLayout.astro");
  if (
    !existsSync(layoutPath) ||
    !readFileSync(layoutPath, "utf8").includes('href="/favicon.ico"')
  ) {
    problems.push("the layout must link /favicon.ico");
  }
  return problems;
}

function shopProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const stylePath = join(root, "src/styles/site.css");
  const homePath = join(root, "src/pages/index.astro");
  if (!existsSync(stylePath) || !existsSync(homePath)) {
    return ["the shop styles or home page are missing"];
  }
  const style = readFileSync(stylePath, "utf8");
  const home = readFileSync(homePath, "utf8");
  if (home.includes('id="composer-text"')) {
    problems.push("the slate has a separate text field");
  }
  if (!style.includes(":root:has(.cart-panel[data-open]) .cart-edge")) {
    problems.push("the cart edge does not follow the open cart");
  }
  if (!itemTextIsDotted(style) || !style.includes('[data-kind="text"]')) {
    problems.push("the slate text must use a gray background and a dotted border");
  }
  if (!home.includes('data-kind="text"') || !home.includes('data-type="text"')) {
    problems.push("the slate text must be a palette item");
  }
  const copyPath = join(root, "source/copy.ts");
  const scriptPath = join(root, "src/scripts/shop.ts");
  const copySource = existsSync(copyPath) ? readFileSync(copyPath, "utf8") : "";
  const script = existsSync(scriptPath) ? readFileSync(scriptPath, "utf8") : "";
  if (!copySource.includes('class="cart-quantity"') || !script.includes(".cart-quantity span")) {
    problems.push("the cart row quantity is not rendered");
  }
  if (script.includes("bump(cartCount)") || script.includes("bump(dockCount)")) {
    problems.push("the cart badge must not shrink away while the count updates");
  }
  if (/\.cart-toast\s*\{[^}]*position:\s*absolute/u.test(style)) {
    problems.push("the cart toast covers the order controls");
  }
  if (!script.includes("showBoardToast") || !copySource.includes("Quadro limpo")) {
    problems.push("clearing the board has no undo toast");
  }
  if (
    !style.includes("--toast-undo-ink") ||
    !style.includes("--toast-on-rose-ink") ||
    !/\.composer-clear-toast\s*\{[^}]*color:\s*var\(--toast-on-rose-ink\)/u.test(style) ||
    !style.includes(".cart-toast-undo:focus-visible") ||
    !style.includes(".composer-clear-toast button:focus-visible")
  ) {
    problems.push("toast undo must use shared contrast tokens and focus styles");
  }
  if (!script.includes("syncBackgroundControls")) {
    problems.push("the background selection does not follow the board");
  }
  if (script.includes("data - animate") || !script.includes("dataset.animate = direction")) {
    problems.push("the board script stops before the tools can follow the pieces");
  }
  if (script.includes("typeof couponValue")) {
    problems.push("couponActive must not read appliedCoupon before it is initialized");
  }
  if (!script.includes("let appliedCoupon")) {
    problems.push("the cart coupon state must be declared before the first render");
  }
  const undoHandler = script.slice(
    script.indexOf("[data-part='composer-undo']"),
    script.indexOf("[data-part='composer-clear']"),
  );
  if (!undoHandler.includes('getAttribute("aria-disabled")') || !undoHandler.includes("return")) {
    problems.push("the disabled board undo still restores the board");
  }
  if (!themeLabelIsVisible(style)) {
    problems.push("the theme label is hidden on a wide screen");
  }
  for (const name of ["cartIn", "layerIn", "packItem", "penLine", "pickCard", "processTravel"]) {
    if (!style.includes(`@keyframes ${name}`)) {
      problems.push(`the shop is missing @keyframes ${name}`);
    }
  }
  if (!style.includes("animation: colorSelect") || !style.includes(".color-dot[data-selected]")) {
    problems.push("a chosen color has no selection animation");
  }
  if (!style.includes("pointer-events: none")) {
    problems.push("tooltips must use pointer-events: none");
  }
  if (!reducedMotionSkipsColor(style)) {
    problems.push("the color selection ignores prefers-reduced-motion");
  }
  if (!disabledCursor(style)) {
    problems.push('disabled buttons must use button:disabled, [aria-disabled="true"]');
  }
  return problems;
}

function browserTestProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const specPath = join(root, "site/tests/rules.spec.js");
  const workflowPath = join(root, ".github/workflows/ci.yml");
  const packagePath = join(root, "package.json");
  const spec = existsSync(specPath) ? readFileSync(specPath, "utf8") : "";
  const workflow = existsSync(workflowPath) ? readFileSync(workflowPath, "utf8") : "";
  const manifest = existsSync(packagePath) ? readFileSync(packagePath, "utf8") : "";
  for (const name of browserTestNames) {
    if (!spec.includes(name)) {
      problems.push(`site/tests/rules.spec.js is missing ${name}`);
    }
  }
  if (!manifest.includes('"test:browser"')) {
    problems.push("package.json must run the Playwright suite as test:browser");
  }
  if (!workflow.includes("test:browser")) {
    problems.push("CI must run the Playwright suite");
  }
  return problems;
}

function pathStems(relativePath: string): readonly string[] {
  const stems: string[] = [];
  for (const segment of relativePath.split(/[/\\]/u)) {
    for (const piece of segment.toLowerCase().split(/[._]/u)) {
      stems.push(...piece.split("-").filter((stem) => stem.length > 0));
    }
  }
  return stems;
}

function itemTextIsDotted(style: string): boolean {
  const match = style.match(/(?:^|\n)\.item-text\s*\{[^}]*\}/u);
  if (match === null) {
    return false;
  }
  return match[0].includes("dotted") && match[0].includes("var(--color-token-9)");
}

function themeLabelIsVisible(style: string): boolean {
  const start = style.indexOf("@media (min-width: 80rem)");
  const end = style.indexOf("@media (min-width: 95rem)");
  if (start === -1 || end <= start) {
    return false;
  }
  const match = style.slice(start, end).match(/\.theme-switch-label\s*\{[^}]*\}/u);
  return (
    match !== null && match[0].includes("display: grid") && !match[0].includes("display: none")
  );
}

function reducedMotionSkipsColor(style: string): boolean {
  return /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)[\s\S]*\.color-dot\[data-selected\][\s\S]*animation:\s*none/u.test(
    style,
  );
}

function disabledCursor(style: string): boolean {
  return /button:disabled\s*,\s*\[aria-disabled="true"\]\s*\{[^}]*cursor:\s*not-allowed/u.test(
    style,
  );
}
