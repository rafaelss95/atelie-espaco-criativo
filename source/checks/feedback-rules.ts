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
  join("src", "pages", "produtos", "[slug].astro"),
];

const textExtensions = [".astro", ".css", ".js", ".json", ".md", ".ts", ".yml"];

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
  const sharedPagePath = join(root, "src/components/NotFoundPage.astro");
  const sharedPage = existsSync(sharedPagePath) ? readFileSync(sharedPagePath, "utf8") : "";
  if (!text.includes('href="/catalogo"') && !sharedPage.includes('href="/catalogo"')) {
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
  const homePath = join(root, "src/pages/index.astro");
  if (!existsSync(homePath)) {
    return ["the home page is missing"];
  }
  const scriptPath = join(root, "src/scripts/shop.ts");
  const cartPanelPath = join(root, "src/components/CartPanel.astro");
  const cartPanelSource = existsSync(cartPanelPath) ? readFileSync(cartPanelPath, "utf8") : "";
  const globalStyle = readFileSync(join(root, "src/styles/main.css"), "utf8");
  const script = existsSync(scriptPath) ? readFileSync(scriptPath, "utf8") : "";
  if (
    !cartPanelSource.includes('class="cart-quantity"') ||
    !script.includes(".cart-quantity span")
  ) {
    problems.push("the cart row quantity is not rendered");
  }
  if (script.includes("bump(cartCount)") || script.includes("bump(dockCount)")) {
    problems.push("the cart badge must not shrink away while the count updates");
  }
  if (/\.cart-toast\s*\{[^}]*position:\s*absolute/u.test(cartPanelSource)) {
    problems.push("the cart toast covers the order controls");
  }
  const disabledTooltipPath = join(root, "src/components/DisabledTooltip.astro");
  const disabledTooltip = existsSync(disabledTooltipPath)
    ? readFileSync(disabledTooltipPath, "utf8")
    : "";
  if (!disabledTooltip.includes("pointer-events: none")) {
    problems.push("tooltips must use pointer-events: none");
  }
  if (!themeLabelIsVisibleInComponent(root)) {
    problems.push("the theme label is hidden on a wide screen");
  }
  if (!disabledCursor(`${globalStyle}\n${cartPanelSource}`)) {
    problems.push('disabled buttons must use button:disabled, [aria-disabled="true"]');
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

function themeLabelIsVisibleInComponent(root: string): boolean {
  const headerPath = join(root, "src/components/Header.astro");
  return (
    existsSync(headerPath) &&
    /\.theme-switch-label\s*\{[^}]*display:\s*grid/u.test(readFileSync(headerPath, "utf8"))
  );
}

function disabledCursor(style: string): boolean {
  return (
    /button:disabled[^}]*cursor:\s*not-allowed/u.test(style) &&
    /\[aria-disabled="true"\][^}]*cursor:\s*not-allowed/u.test(style)
  );
}
