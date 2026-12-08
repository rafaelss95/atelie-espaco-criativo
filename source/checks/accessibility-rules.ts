import type { Message } from "html-validate";
import { HtmlValidate } from "html-validate";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, normalize, resolve } from "node:path";
import { isHtmlFile, isMarkupFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";
import { copy } from "#source/copy.ts";
import { store } from "#source/store.ts";

const HTML_VALIDATE_ERROR_SEVERITY = 2;
const INVENTED_LINKED_DATA_KEYS = [
  "aggregateRating",
  "offers",
  "price",
  "priceCurrency",
  "ratingValue",
  "review",
];
const MAXIMUM_PAGE_BYTES = 120_000;
const MINIMUM_DESCRIPTION_LENGTH_IN_CHARACTERS = 40;
const MINIMUM_TITLE_LENGTH_IN_CHARACTERS = 10;
const REMOTE_GONE_STATUS_CODE = 410;
const REMOTE_MISSING_STATUS_CODE = 404;
const SITE_ORIGIN = "https://atelie.espacocriativo.workers.dev";
const requiredBrowserTests = [
  "a disabled control explains itself on hover, keyboard focus, and touch",
  "axe reports no violations on pages and open states",
  "every disabled button computes cursor not-allowed",
  "every disabled control has a description in each page state",
  "cart toast action contrasts with the toast background",
];

type PageDocument = {
  filePath: string;
  html: string;
  relativePath: string;
  route: string;
};

export type RemoteStatusReader = (url: string) => Promise<number | null>;

export function accessibilitySourceProblems(root: string): readonly string[] {
  const problems = [
    ...disabledControlProblems(root),
    ...shopMetadataProblems(root),
    ...(existsSync(join(root, "src/scripts/shop.ts")) ? browserGateProblems(root) : []),
  ];
  return problems;
}

export async function documentProblems(
  root: string,
  readStatus: RemoteStatusReader,
): Promise<readonly string[]> {
  const pages = htmlPages(root);
  return [
    ...(await linkProblems(root, pages, readStatus)),
    ...linkedDataProblems(pages),
    ...(await markupValidationProblems(pages)),
    ...metadataProblems(pages),
    ...sizeProblems(pages),
    ...sitemapProblems(root, pages),
  ];
}

function attributeValue(tag: string, name: string): string | null {
  const match = new RegExp(`\\b${name}="([^"]*)"`, "u").exec(tag);
  const value = match?.[1];
  if (value == null) {
    return null;
  }
  return value;
}

function browserGateProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const specPath = join(root, "site/tests/accessibility.spec.js");
  const stylePath = join(root, "src/styles/main.css");
  const disabledTooltipPath = join(root, "src/components/DisabledTooltip.astro");
  const shopPath = join(root, "src/scripts/shop.ts");
  const workflowPath = join(root, ".github/workflows/ci.yml");
  const packagePath = join(root, "package.json");
  const spec = readOptional(specPath);
  const style = `${readOptional(stylePath)}\n${readOptional(disabledTooltipPath)}`;
  const shop = readOptional(shopPath);
  const workflow = readOptional(workflowPath);
  const manifest = readOptional(packagePath);
  for (const name of requiredBrowserTests) {
    if (!spec.includes(name)) {
      problems.push(`site/tests/accessibility.spec.js is missing ${name}`);
    }
  }
  if (!style.includes(".disabled-tooltip-bubble") || !style.includes("pointer-events: none")) {
    problems.push("the disabled tooltip must use pointer-events: none");
  }
  if (!shop.includes("setControlDisabled")) {
    problems.push("shop.ts must describe every disabled control");
  }
  if (!manifest.includes("check:documents")) {
    problems.push("package.json must run check:documents");
  }
  if (!workflow.includes("check:documents")) {
    problems.push("CI must run check:documents");
  }
  return problems;
}

function shopMetadataProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const layoutPath = join(root, "src/layouts/ShopLayout.astro");
  const layout = readOptional(layoutPath);
  if (
    layout.length > 0 &&
    (!layout.includes("store.name") ||
      !layout.includes("og:site_name") ||
      !layout.includes("property="))
  ) {
    problems.push("ShopLayout must publish og:site_name from store.name");
  }
  if (!existsSync(join(root, "source/copy.ts"))) {
    return problems;
  }
  for (const [key, page] of Object.entries(copy.pages)) {
    if (!titleIncludesStore(page.title)) {
      problems.push(`copy title is missing the store name: ${page.title}`);
    }
    if (key === "home" && !titleIncludesStore(page.description)) {
      problems.push("the home description must mention the store name");
    }
  }
  return problems;
}

function titleIncludesStore(value: string): boolean {
  return value.includes(store.name);
}

function disabledControlProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (!isMarkupFile(filePath)) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    for (const match of text.matchAll(/<(?:a|button)\b[\s\S]*?>/gu)) {
      const tag = match[0] ?? "";
      if (!isBlockedControl(tag) || tag.includes("aria-describedby")) {
        continue;
      }
      problems.push(`${filePath} has a disabled control without aria-describedby`);
    }
  }
  return problems;
}

function headingCount(html: string): number {
  return html.match(/<h1\b/gu)?.length ?? 0;
}

function htmlPages(root: string): readonly PageDocument[] {
  const pages: PageDocument[] = [];
  for (const filePath of listFiles(root)) {
    if (!isHtmlFile(filePath)) {
      continue;
    }
    const relativePath = normalize(filePath.slice(root.length + 1)).replaceAll("\\", "/");
    pages.push({
      filePath,
      html: readFileSync(filePath, "utf8"),
      relativePath,
      route: routeFor(relativePath),
    });
  }
  return pages;
}

function imageProblems(page: PageDocument): readonly string[] {
  const problems: string[] = [];
  for (const match of page.html.matchAll(/<img\b[^>]*>/gu)) {
    const tag = match[0] ?? "";
    if (!tag.includes("alt=")) {
      problems.push(`${page.relativePath} has an image without alt`);
    }
  }
  return problems;
}

function isBlockedControl(tag: string): boolean {
  return /\sdisabled(?:=|\s|>)/u.test(tag) || tag.includes('aria-disabled="true"');
}

function isIndexable(page: PageDocument): boolean {
  return !page.html.includes("noindex");
}

async function linkProblems(
  root: string,
  pages: readonly PageDocument[],
  readStatus: RemoteStatusReader,
): Promise<readonly string[]> {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const page of pages) {
    problems.push(...(await pageLinkProblems(root, page, seen, readStatus)));
  }
  return problems;
}

async function pageLinkProblems(
  root: string,
  page: PageDocument,
  seen: Set<string>,
  readStatus: RemoteStatusReader,
): Promise<readonly string[]> {
  const problems: string[] = [];
  for (const match of page.html.matchAll(/\b(?:href|src)="([^"]+)"/gu)) {
    const raw = match[1] ?? "";
    if (raw.length === 0 || seen.has(raw) || isSkippableLink(raw)) {
      continue;
    }
    seen.add(raw);
    const local = localPath(page, raw);
    if (local != null) {
      problems.push(...localLinkProblems(root, local, raw));
    } else if (raw.startsWith("https://") || raw.startsWith("http://")) {
      problems.push(...(await remoteLinkProblems(raw, readStatus)));
    }
  }
  return problems;
}

function linkedDataProblems(pages: readonly PageDocument[]): readonly string[] {
  const problems: string[] = [];
  for (const page of pages) {
    for (const match of page.html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gu,
    )) {
      problems.push(...inventedKeyProblems(page, match[1] ?? ""));
    }
  }
  return problems;
}

function inventedKeyProblems(page: PageDocument, block: string): readonly string[] {
  const problems: string[] = [];
  for (const key of INVENTED_LINKED_DATA_KEYS) {
    if (!block.includes(`"${key}"`)) {
      continue;
    }
    problems.push(`${page.relativePath} JSON-LD invents ${key}`);
  }
  return problems;
}

function isSkippableLink(raw: string): boolean {
  if (raw.startsWith("#")) {
    return true;
  }
  const scheme = raw.split(":")[0] ?? "";
  if (!raw.includes(":") || scheme.length === 0) {
    return false;
  }
  return scheme !== "http" && scheme !== "https";
}

function localPath(page: PageDocument, raw: string): string | null {
  const bare = (raw.split(/[?#]/u)[0] ?? "").trim();
  if (bare.length === 0) {
    return null;
  }
  if (bare.startsWith(SITE_ORIGIN)) {
    return new URL(bare).pathname;
  }
  if (bare.startsWith("https://") || bare.startsWith("http://")) {
    return null;
  }
  if (bare.startsWith("/")) {
    return bare;
  }
  const base = page.route === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${page.route}`;
  return new URL(bare, base).pathname;
}

function localLinkProblems(root: string, pathname: string, raw: string): readonly string[] {
  const bare = pathname === "/" ? "index.html" : pathname.replace(/^\//u, "");
  const candidates = [bare];
  if (!isHtmlFile(bare) && !bare.includes(".")) {
    candidates.push(`${bare}.html`);
  }
  const found = candidates.some((candidate) => fileExists(root, candidate));
  if (found) {
    return [];
  }
  return [`${raw} is a broken link`];
}

function fileExists(root: string, relativePath: string): boolean {
  try {
    return statSync(resolve(root, relativePath)).isFile();
  } catch {
    return false;
  }
}

async function markupValidationProblems(
  pages: readonly PageDocument[],
): Promise<readonly string[]> {
  const validator = new HtmlValidate({
    extends: ["html-validate:recommended"],
    rules: {
      "attribute-boolean-style": "off",
      "attribute-empty-style": "off",
      "long-title": "off",
      "prefer-native-element": "off",
      "void-style": "off",
      "wcag/h32": "off",
    },
  });
  const problems: string[] = [];
  for (const page of pages) {
    const report = await validator.validateString(page.html, page.relativePath);
    for (const result of report.results) {
      problems.push(...validationErrors(page, result.messages));
    }
  }
  return problems;
}

function validationErrors(page: PageDocument, messages: readonly Message[]): readonly string[] {
  const problems: string[] = [];
  for (const message of messages) {
    if (message.severity < HTML_VALIDATE_ERROR_SEVERITY) {
      continue;
    }
    problems.push(
      `${page.relativePath}:${String(message.line)} ${message.ruleId} ${message.message}`,
    );
  }
  return problems;
}

function metaByName(html: string, name: string): string | null {
  const match = new RegExp(`<meta\\b[^>]*\\bname="${name}"[^>]*>`, "u").exec(html);
  if (match == null) {
    return null;
  }
  return attributeValue(match[0], "content");
}

function metaByProperty(html: string, property: string): string | null {
  const match = new RegExp(`<meta\\b[^>]*\\bproperty="${property}"[^>]*>`, "u").exec(html);
  if (match == null) {
    return null;
  }
  return attributeValue(match[0], "content");
}

function metadataProblems(pages: readonly PageDocument[]): readonly string[] {
  const problems: string[] = [];
  const descriptions: string[] = [];
  const titles: string[] = [];
  for (const page of pages) {
    const title = titled(page);
    const description = described(page);
    titles.push(title);
    descriptions.push(description);
    problems.push(...imageProblems(page));
    problems.push(...singleHeadingProblems(page));
    problems.push(...languageProblems(page));
    problems.push(...shareProblems(page, title, description));
  }
  problems.push(...duplicateProblems("description", descriptions));
  problems.push(...duplicateProblems("title", titles));
  return problems;
}

function described(page: PageDocument): string {
  return metaByName(page.html, "description") ?? "";
}

function titled(page: PageDocument): string {
  return /<title>([^<]*)<\/title>/u.exec(page.html)?.[1] ?? "";
}

function duplicateProblems(label: string, values: readonly string[]): readonly string[] {
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const value of values) {
    if (value.length === 0 || !seen.has(value)) {
      seen.add(value);
      continue;
    }
    problems.push(`pages share a ${label}: ${value}`);
  }
  return problems;
}

function languageProblems(page: PageDocument): readonly string[] {
  if (/<html\b[^>]*\slang="pt-BR"/u.test(page.html)) {
    return [];
  }
  return [`${page.relativePath} must use lang pt-BR`];
}

function readOptional(filePath: string): string {
  try {
    return readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

async function remoteLinkProblems(
  raw: string,
  readStatus: RemoteStatusReader,
): Promise<readonly string[]> {
  const status = await readStatus(raw);
  if (status === REMOTE_GONE_STATUS_CODE || status === REMOTE_MISSING_STATUS_CODE) {
    return [`${raw} is a broken link`];
  }
  return [];
}

function routeFor(relativePath: string): string {
  if (relativePath === "index.html") {
    return "/";
  }
  return `/${relativePath.replace(/\.html$/u, "")}`;
}

function shareProblems(page: PageDocument, title: string, description: string): readonly string[] {
  const problems: string[] = [];
  const canonical = tagHref(page.html, "canonical");
  const image = metaByProperty(page.html, "og:image");
  const shareDescription = metaByProperty(page.html, "og:description");
  const shareTitle = metaByProperty(page.html, "og:title");
  const shareUrl = metaByProperty(page.html, "og:url");
  if (title.length < MINIMUM_TITLE_LENGTH_IN_CHARACTERS) {
    problems.push(`${page.relativePath} needs a title`);
  }
  if (description.length < MINIMUM_DESCRIPTION_LENGTH_IN_CHARACTERS) {
    problems.push(`${page.relativePath} needs a description`);
  }
  if (canonical == null || !canonical.startsWith(`${SITE_ORIGIN}/`)) {
    problems.push(`${page.relativePath} needs an absolute canonical`);
  } else if (isIndexable(page) && canonical !== `${SITE_ORIGIN}${page.route}`) {
    problems.push(`${page.relativePath} canonical does not match its route`);
  }
  if (shareTitle !== title) {
    problems.push(`${page.relativePath} og:title does not match the title`);
  }
  if (shareDescription !== description) {
    problems.push(`${page.relativePath} og:description does not match the description`);
  }
  if (shareUrl !== canonical) {
    problems.push(`${page.relativePath} og:url does not match the canonical`);
  }
  if (image == null || !image.startsWith(`${SITE_ORIGIN}/`)) {
    problems.push(`${page.relativePath} needs an absolute og:image`);
  }
  return problems;
}

function singleHeadingProblems(page: PageDocument): readonly string[] {
  const count = headingCount(page.html);
  if (count === 1) {
    return [];
  }
  return [`${page.relativePath} must have one h1`];
}

function sizeProblems(pages: readonly PageDocument[]): readonly string[] {
  const problems: string[] = [];
  for (const page of pages) {
    if (statSync(page.filePath).size <= MAXIMUM_PAGE_BYTES) {
      continue;
    }
    problems.push(`${page.relativePath} exceeds the page size budget`);
  }
  return problems;
}

function sitemapProblems(root: string, pages: readonly PageDocument[]): readonly string[] {
  const problems: string[] = [];
  const robots = readOptional(join(root, "robots.txt"));
  const sitemap = readOptional(join(root, "sitemap.xml"));
  if (!robots.includes("User-agent: *") || !robots.includes("Allow: /")) {
    problems.push("robots.txt must allow crawlers");
  }
  if (!robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) {
    problems.push("robots.txt must publish the sitemap");
  }
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((match) => match[1] ?? "");
  const expected = pages
    .filter((page) => isIndexable(page))
    .map((page) => `${SITE_ORIGIN}${page.route}`);
  for (const location of expected) {
    if (!locations.includes(location)) {
      problems.push(`sitemap is missing ${location}`);
    }
  }
  for (const location of locations) {
    if (!expected.includes(location)) {
      problems.push(`sitemap lists ${location} without a page`);
    }
  }
  return problems;
}

function tagHref(html: string, rel: string): string | null {
  const match = new RegExp(`<link\\b[^>]*\\brel="${rel}"[^>]*>`, "u").exec(html);
  if (match == null) {
    return null;
  }
  return attributeValue(match[0], "href");
}
