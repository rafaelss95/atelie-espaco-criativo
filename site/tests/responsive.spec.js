const { test, expect } = require("@playwright/test");
const CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS = 2;
const CENTER_DIVISOR = 2;
const CLIPPED_TEXT_SAMPLE_LENGTH = 42;
const CLIPPED_TEXT_TOLERANCE_IN_PIXELS = 1;
const CONTROL_SIZE_TOLERANCE_IN_PIXELS = 1;
const END_SCROLL_ATTEMPT_COUNT = 8;
const END_SCROLL_PAUSE_IN_MILLISECONDS = 150;
const END_SCROLL_WHEEL_DISTANCE_IN_PIXELS = 6000;
const FINE_POINTER_DESKTOP_HEIGHT_IN_PIXELS = 800;
const FINE_POINTER_DESKTOP_WIDTH_IN_PIXELS = 1280;
const FINE_POINTER_PHONE_HEIGHT_IN_PIXELS = 844;
const FINE_POINTER_PHONE_WIDTH_IN_PIXELS = 390;
const FLOATING_LABEL_GROWTH_IN_PIXELS = 8;
const FLOATING_LABEL_TIMEOUT_IN_MILLISECONDS = 120_000;
const HANDLE_BOTTOM_CLEARANCE_IN_PIXELS = 8;
const HANDLE_ROW_TOLERANCE_IN_PIXELS = 4;
const HEADER_EDGE_TOLERANCE_IN_PIXELS = 1;
const HORIZONTAL_OVERFLOW_TOLERANCE_IN_PIXELS = 1;
const IMAGE_ESCAPE_TOLERANCE_IN_PIXELS = 2;
const IMAGE_MINIMUM_SIZE_IN_PIXELS = 2;
const MINIMUM_TARGET_SIZE_IN_PIXELS = 44;
const NARROW_SECTION_MAX_WIDTH_IN_PIXELS = 720;
const OPEN_PANEL_TIMEOUT_IN_MILLISECONDS = 240_000;
const OVERLAP_LABEL_LENGTH = 28;
const OVERLAP_TOLERANCE_IN_PIXELS = 2;
const PAGE_INVARIANT_TIMEOUT_IN_MILLISECONDS = 240_000;
const PHONE_HEADER_MAX_HEIGHT_IN_PIXELS = 80;
const PICTURED_DESKTOP_WIDTH_IN_PIXELS = 1440;
const PICTURED_PHONE_WIDTH_IN_PIXELS = 390;
const PICTURE_TIMEOUT_IN_MILLISECONDS = 240_000;
const POINTER_SAMPLE_X_IN_PIXELS = 30;
const POINTER_SAMPLE_Y_IN_PIXELS = 220;
const POPUP_WAIT_IN_MILLISECONDS = 4000;
const SCREEN_EDGE_TOLERANCE_IN_PIXELS = 1;
const SCROLL_SAMPLE_COUNT = 4;
const SCROLL_SAMPLE_DISTANCE_IN_PIXELS = 1400;
const SCROLL_SAMPLE_PAUSE_IN_MILLISECONDS = 80;
const SECTION_WIDTH_TOLERANCE_IN_PIXELS = 8;
const TAP_WIDTH_TOLERANCE_IN_PIXELS = 1;
const TARGET_LABEL_LENGTH = 32;
const TARGET_MINIMUM_BOX_IN_PIXELS = 2;
const TOP_REVEAL_ATTEMPT_COUNT = 4;
const TOP_REVEAL_PAUSE_IN_MILLISECONDS = 100;
const TOP_REVEAL_WHEEL_DISTANCE_IN_PIXELS = 900;
const TOUCH_LAYOUT_MAX_WIDTH_IN_PIXELS = 768;
const VIEWPORT_TOP_IN_PIXELS = 0;
const VISIBLE_BOX_MINIMUM_SIZE_IN_PIXELS = 2;
const WHEEL_CROSS_AXIS_DISTANCE_IN_PIXELS = 0;
const DESKTOP_HANDLE_BESIDE_NAME_MIN_WIDTH_IN_PIXELS = 1024;
const WIDE_LAYOUT_MIN_WIDTH_IN_PIXELS = 1280;
const pages = [
  ["/", "home"],
  ["/404.html", "missing"],
  ["/catalogo.html", "catalog"],
  ["/produtos/caixa-padrinhos-batizado.html", "baptism-box"],
  ["/produtos/caixinhas.html", "small-boxes"],
  ["/produtos/combo-mesa-meninos.html", "boy-table"],
  ["/produtos/filtros-instagram.html", "filters"],
  ["/produtos/kit-cha-revelacao.html", "reveal"],
  ["/produtos/kit-cineminha.html", "cinema"],
  ["/produtos/kit-diversao-balde.html", "bucket"],
  ["/produtos/kit-festa-aventura-meninos.html", "adventure"],
  ["/produtos/kit-festa-luxo-meninas.html", "luxury"],
  ["/produtos/kit-lembrancinhas-batizado.html", "baptism-favors"],
  ["/produtos/kit-montagem-facil.html", "easy-kit"],
  ["/produtos/kit-sacolinhas-meninas.html", "bags"],
  ["/produtos/lousa-magica.html", "board"],
  ["/produtos/saquinho-ziplock.html", "ziplock"],
  ["/produtos/super-kit-festa.html", "super-kit"],
  ["/produtos/tubete.html", "tube"],
];

const viewportNames = [
  "320x640",
  "360x800",
  "390x844",
  "430x932",
  "768x1024",
  "1024x768",
  "1280x800",
  "1440x900",
];

const picturedWidths = [PICTURED_PHONE_WIDTH_IN_PIXELS, PICTURED_DESKTOP_WIDTH_IN_PIXELS];
const layoutLimits = {
  centerAlignmentToleranceInPixels: CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS,
  centerDivisor: CENTER_DIVISOR,
  clippedTextSampleLength: CLIPPED_TEXT_SAMPLE_LENGTH,
  clippedTextToleranceInPixels: CLIPPED_TEXT_TOLERANCE_IN_PIXELS,
  controlSizeToleranceInPixels: CONTROL_SIZE_TOLERANCE_IN_PIXELS,
  handleBesideNameMinWidthInPixels: DESKTOP_HANDLE_BESIDE_NAME_MIN_WIDTH_IN_PIXELS,
  handleClearanceInPixels: HANDLE_BOTTOM_CLEARANCE_IN_PIXELS,
  handleRowToleranceInPixels: HANDLE_ROW_TOLERANCE_IN_PIXELS,
  headerEdgeToleranceInPixels: HEADER_EDGE_TOLERANCE_IN_PIXELS,
  horizontalOverflowToleranceInPixels: HORIZONTAL_OVERFLOW_TOLERANCE_IN_PIXELS,
  imageEscapeToleranceInPixels: IMAGE_ESCAPE_TOLERANCE_IN_PIXELS,
  imageMinimumSizeInPixels: IMAGE_MINIMUM_SIZE_IN_PIXELS,
  minimumTargetSizeInPixels: MINIMUM_TARGET_SIZE_IN_PIXELS,
  overlapLabelLength: OVERLAP_LABEL_LENGTH,
  overlapToleranceInPixels: OVERLAP_TOLERANCE_IN_PIXELS,
  phoneHeaderMaxHeightInPixels: PHONE_HEADER_MAX_HEIGHT_IN_PIXELS,
  targetLabelLength: TARGET_LABEL_LENGTH,
  targetMinimumBoxInPixels: TARGET_MINIMUM_BOX_IN_PIXELS,
  viewportTopInPixels: VIEWPORT_TOP_IN_PIXELS,
  visibleBoxMinimumSizeInPixels: VISIBLE_BOX_MINIMUM_SIZE_IN_PIXELS,
  wideLayoutMinWidthInPixels: WIDE_LAYOUT_MIN_WIDTH_IN_PIXELS,
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*.mp4", (route) => route.abort());
});

test("every page keeps the responsive invariants @responsive", async ({ page }, information) => {
  test.setTimeout(PAGE_INVARIANT_TIMEOUT_IN_MILLISECONDS);
  const touch = Boolean(information.project.use.hasTouch);
  for (const name of viewportNames) {
    const size = readViewport(name);
    if (touch !== size.width <= TOUCH_LAYOUT_MAX_WIDTH_IN_PIXELS) {
      continue;
    }
    await page.setViewportSize(size);
    for (const [url, label] of pages) {
      await checkPage(page, url, label, name);
    }
  }
});

test("the desktop header keeps the bow and the handle inside @responsive", async ({ page }) => {
  await page.setViewportSize({
    height: FINE_POINTER_DESKTOP_HEIGHT_IN_PIXELS,
    width: FINE_POINTER_DESKTOP_WIDTH_IN_PIXELS,
  });
  await page.goto("/");
  const problems = await page.evaluate(layoutReport, layoutLimits);
  expect(
    problems.filter((problem) => problem.includes("bow") || problem.includes("handle")),
  ).toEqual([]);
});

test("open panels stay inside the screen @responsive", async ({ page }, information) => {
  test.setTimeout(OPEN_PANEL_TIMEOUT_IN_MILLISECONDS);
  const touch = Boolean(information.project.use.hasTouch);
  for (const name of viewportNames) {
    const size = readViewport(name);
    if (touch !== size.width <= TOUCH_LAYOUT_MAX_WIDTH_IN_PIXELS) {
      continue;
    }
    await page.setViewportSize(size);
    await page.goto("/");
    await openMenu(page);
    await openCart(page);
    await openQuestion(page);
    await openTip(page, size);
    await page.goto("/produtos/tubete.html");
    await openToast(page);
  }
});

test("a floating label opens only for a fine pointer @responsive", async ({
  page,
}, information) => {
  test.setTimeout(FLOATING_LABEL_TIMEOUT_IN_MILLISECONDS);
  const touch = Boolean(information.project.use.hasTouch);
  const size = touch
    ? { height: FINE_POINTER_PHONE_HEIGHT_IN_PIXELS, width: FINE_POINTER_PHONE_WIDTH_IN_PIXELS }
    : {
        height: FINE_POINTER_DESKTOP_HEIGHT_IN_PIXELS,
        width: FINE_POINTER_DESKTOP_WIDTH_IN_PIXELS,
      };
  await page.setViewportSize(size);
  await page.goto("/");
  const whatsapp = page.getByRole("link", { name: "Falar conosco no WhatsApp" });
  const before = await whatsapp.boundingBox();
  if (touch) {
    await tapWithoutGrowth(page, whatsapp, before);
  } else {
    await whatsapp.hover();
    const hovered = await whatsapp.boundingBox();
    expect(hovered.width).toBeGreaterThan(before.width + FLOATING_LABEL_GROWTH_IN_PIXELS);
  }
  await revealTop(page);
  const top = page.getByRole("button", { name: "Topo" });
  await expect(top).toBeVisible();
  const topBefore = await top.boundingBox();
  await top.hover();
  const topHovered = await top.boundingBox();
  if (touch) {
    expect(Math.abs(topHovered.width - topBefore.width)).toBeLessThanOrEqual(
      TAP_WIDTH_TOLERANCE_IN_PIXELS,
    );
    await top.tap();
  } else {
    expect(topHovered.width).toBeGreaterThan(topBefore.width + FLOATING_LABEL_GROWTH_IN_PIXELS);
    await top.click();
  }
  await expect(top).toBeHidden();
});

test("saved pictures of every page @responsive", async ({ page }, information) => {
  test.setTimeout(PICTURE_TIMEOUT_IN_MILLISECONDS);
  const project = information.project.name;
  test.skip(!project.includes("chromium"), "chromium pictures");
  const touch = Boolean(information.project.use.hasTouch);
  for (const name of viewportNames) {
    const size = readViewport(name);
    if (
      touch !== size.width <= TOUCH_LAYOUT_MAX_WIDTH_IN_PIXELS ||
      !picturedWidths.includes(size.width)
    ) {
      continue;
    }
    await page.setViewportSize(size);
    for (const [url, label] of pages) {
      await page.goto(url);
      await expect(page).toHaveScreenshot(`${label}-${name}.png`);
    }
  }
});

async function checkPage(page, url, label, name) {
  await page.goto(url);
  await expectLayout(page, `${label} ${name}`, false);
  for (let step = 0; step < SCROLL_SAMPLE_COUNT; step += 1) {
    await page.mouse.move(POINTER_SAMPLE_X_IN_PIXELS, POINTER_SAMPLE_Y_IN_PIXELS);
    await page.mouse.wheel(WHEEL_CROSS_AXIS_DISTANCE_IN_PIXELS, SCROLL_SAMPLE_DISTANCE_IN_PIXELS);
    await page.waitForTimeout(SCROLL_SAMPLE_PAUSE_IN_MILLISECONDS);
    await expectLayout(page, `${label} ${name} scroll ${step}`, true);
  }
  if (url !== "/") {
    return;
  }
  const view = page.viewportSize();
  if (view.width <= NARROW_SECTION_MAX_WIDTH_IN_PIXELS) {
    await expectQuestionWidth(page);
  }
  await scrollToEnd(page);
  const footer = page.getByRole("contentinfo");
  await expect(footer).toBeVisible();
  const footerBox = await footer.boundingBox();
  expect(footerBox.y).toBeGreaterThanOrEqual(VIEWPORT_TOP_IN_PIXELS);
  expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(
    view.height + SCREEN_EDGE_TOLERANCE_IN_PIXELS,
  );
  await expectLayout(page, `${label} ${name} end`, false);
}

async function expectLayout(page, label, overlapOnly) {
  const limits = { ...layoutLimits, overlapOnly };
  const problems = await page.evaluate(layoutReport, limits);
  expect(problems, label).toEqual([]);
}

async function expectQuestionWidth(page) {
  const question = page.getByText("Como faço o pedido?", { exact: true });
  const heading = page.getByRole("heading", {
    exact: true,
    name: "Tudo o que você precisa saber antes de pedir",
  });
  const questionBox = await question.boundingBox();
  const headingBox = await heading.boundingBox();
  expect(
    Math.abs(questionBox.width - headingBox.width),
    "frequent questions are narrower",
  ).toBeLessThanOrEqual(SECTION_WIDTH_TOLERANCE_IN_PIXELS);
}

function readViewport(name) {
  const [width, height] = name.split("x").map((part) => Number(part));
  return { height, width };
}

async function scrollToEnd(page) {
  const footer = page.getByRole("contentinfo");
  for (let step = 0; step < END_SCROLL_ATTEMPT_COUNT; step += 1) {
    const box = await footer.boundingBox();
    const view = page.viewportSize();
    if (
      box &&
      box.y >= VIEWPORT_TOP_IN_PIXELS &&
      box.y + box.height <= view.height + SCREEN_EDGE_TOLERANCE_IN_PIXELS
    ) {
      return;
    }
    await page.mouse.move(POINTER_SAMPLE_X_IN_PIXELS, POINTER_SAMPLE_Y_IN_PIXELS);
    await page.mouse.wheel(
      WHEEL_CROSS_AXIS_DISTANCE_IN_PIXELS,
      END_SCROLL_WHEEL_DISTANCE_IN_PIXELS,
    );
    await page.waitForTimeout(END_SCROLL_PAUSE_IN_MILLISECONDS);
  }
}

async function revealTop(page) {
  for (let step = 0; step < TOP_REVEAL_ATTEMPT_COUNT; step += 1) {
    await page.mouse.move(POINTER_SAMPLE_X_IN_PIXELS, POINTER_SAMPLE_Y_IN_PIXELS);
    await page.mouse.wheel(
      WHEEL_CROSS_AXIS_DISTANCE_IN_PIXELS,
      TOP_REVEAL_WHEEL_DISTANCE_IN_PIXELS,
    );
    await page.waitForTimeout(TOP_REVEAL_PAUSE_IN_MILLISECONDS);
  }
}

async function tapWithoutGrowth(page, locator, before) {
  const popupPromise = page
    .waitForEvent("popup", { timeout: POPUP_WAIT_IN_MILLISECONDS })
    .catch(() => null);
  await locator.tap();
  const popup = await popupPromise;
  if (popup) {
    await popup.close();
  }
  const after = await locator.boundingBox();
  expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(TAP_WIDTH_TOLERANCE_IN_PIXELS);
}

async function openMenu(page) {
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (!(await menu.isVisible())) {
    return;
  }
  await menu.click();
  const catalog = page.getByRole("link", { exact: true, name: "Catálogo" });
  await expect(catalog).toBeVisible();
  await expectInside(page, catalog);
  await menu.click();
}

async function openCart(page) {
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  await expectInside(page, dialog);
  await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  await expect(dialog).toBeHidden();
}

async function openQuestion(page) {
  const question = page.getByText("Como faço o pedido?", { exact: true });
  await question.scrollIntoViewIfNeeded();
  await question.click();
  const answer = page.getByText("Conta a data da festa e quais itens você quer");
  await expect(answer).toBeVisible();
  await expectInside(page, answer);
}

async function openTip(page, size) {
  if (size.width >= WIDE_LAYOUT_MIN_WIDTH_IN_PIXELS) {
    await scrollToEnd(page);
    await page.getByRole("link", { name: "Instagram" }).last().hover();
    await expect(page.getByText("Instagram", { exact: true })).toBeVisible();
    return;
  }
  await page.getByRole("button", { name: "Abrir menu" }).hover();
  await expect(page.getByText("Menu", { exact: true })).toBeVisible();
}

async function openToast(page) {
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await buy.click();
  await buy.click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  }
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = page.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await expect(toast).toBeVisible();
  await expectInside(page, toast);
  await toast.getByRole("button", { name: "Desfazer" }).click();
}

async function expectInside(page, locator) {
  const box = await locator.boundingBox();
  const view = page.viewportSize();
  expect(box).toBeTruthy();
  expect(box.x).toBeGreaterThanOrEqual(-SCREEN_EDGE_TOLERANCE_IN_PIXELS);
  expect(box.y).toBeGreaterThanOrEqual(-SCREEN_EDGE_TOLERANCE_IN_PIXELS);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width + SCREEN_EDGE_TOLERANCE_IN_PIXELS);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height + SCREEN_EDGE_TOLERANCE_IN_PIXELS);
}

function layoutReport(limits) {
  const problems = [];
  const viewWidth = document.documentElement.clientWidth;
  const textNodes = document.querySelectorAll("a, button, h1, h2, h3, label, li, p, span, summary");
  for (const node of textNodes) {
    problems.push(clippedText(node));
  }
  const images = document.querySelectorAll("img");
  for (const image of images) {
    problems.push(imageProblem(image, viewWidth));
  }
  const targets = document.querySelectorAll("a, button, input, select, summary, textarea");
  for (const target of targets) {
    problems.push(targetProblem(target));
  }
  const boxes = visibleBoxes();
  for (let left = 0; left < boxes.length; left += 1) {
    for (let right = left + 1; right < boxes.length; right += 1) {
      problems.push(pairProblem(boxes[left], boxes[right]));
    }
  }
  problems.push(overflowProblem());
  problems.push(...headerProblems(viewWidth));
  problems.push(...wideHeaderProblems(viewWidth));
  const reported = problems.filter((problem) => problem.length > 0);
  if (limits.overlapOnly) {
    return reported.filter((problem) => problem.includes("overlaps"));
  }
  return reported;
  function clippedText(node) {
    if (!shown(node) || node.closest(".brand, .brand-handle, .feedback-carousel")) {
      return "";
    }
    const style = getComputedStyle(node);
    const clips =
      style.overflowX === "hidden" ||
      style.overflowX === "clip" ||
      style.textOverflow === "ellipsis";
    if (
      node.clientWidth < limits.targetMinimumBoxInPixels ||
      node.clientHeight < limits.targetMinimumBoxInPixels
    ) {
      return "";
    }
    if (!clips || node.scrollWidth <= node.clientWidth + limits.clippedTextToleranceInPixels) {
      return "";
    }
    const sample = (node.innerText || "")
      .replace(/\s+/gu, " ")
      .trim()
      .slice(0, limits.clippedTextSampleLength);
    if (sample.length === 0) {
      return "";
    }
    return `clipped text ${sample}`;
  }
  function imageProblem(image, width) {
    if (image.closest(".feedback-carousel, .carousel-track") || !shown(image)) {
      return "";
    }
    const box = image.getBoundingClientRect();
    const parent = image.parentElement.getBoundingClientRect();
    if (
      box.width < limits.imageMinimumSizeInPixels ||
      box.height < limits.imageMinimumSizeInPixels
    ) {
      return "";
    }
    if (
      box.width > parent.width + limits.imageEscapeToleranceInPixels ||
      box.height > parent.height + limits.imageEscapeToleranceInPixels
    ) {
      return "image escapes its frame";
    }
    if (
      box.left < -limits.imageEscapeToleranceInPixels ||
      box.right > width + limits.imageEscapeToleranceInPixels
    ) {
      return "image escapes the screen";
    }
    return "";
  }
  function targetProblem(node) {
    if (!shown(node) || inlineLink(node) || String(node.className).includes("skip-link")) {
      return "";
    }
    const style = getComputedStyle(node);
    if (style.opacity === "0" || node.ariaHidden === "true") {
      return "";
    }
    const box = node.getBoundingClientRect();
    if (
      box.width < limits.targetMinimumBoxInPixels ||
      box.height < limits.targetMinimumBoxInPixels
    ) {
      return "";
    }
    if (
      box.width >= limits.minimumTargetSizeInPixels &&
      box.height >= limits.minimumTargetSizeInPixels
    ) {
      return "";
    }
    const label = (node.ariaLabel || node.innerText || node.tagName)
      .trim()
      .slice(0, limits.targetLabelLength);
    return `small target ${label} ${Math.round(box.width)}x${Math.round(box.height)}`;
  }
  function visibleBoxes() {
    const found = [];
    const nodes = document.querySelectorAll("a, button, h1, h2, h3, img, p, summary");
    for (const node of nodes) {
      found.push(boxRecord(node));
    }
    return found.filter((box) => box !== null);
  }
  function boxRecord(node) {
    if (!shown(node) || String(node.className).includes("skip-link")) {
      return null;
    }
    const box = node.getBoundingClientRect();
    if (
      box.width < limits.visibleBoxMinimumSizeInPixels ||
      box.height < limits.visibleBoxMinimumSizeInPixels ||
      box.bottom < limits.viewportTopInPixels ||
      box.top > window.innerHeight
    ) {
      return null;
    }
    const style = getComputedStyle(node);
    let kind = "content";
    if (style.position === "fixed") {
      kind = "float";
    } else if (node.closest("header")) {
      kind = "header";
    } else if (node.closest("footer")) {
      kind = "footer";
    }
    if (kind === "content" && !insideMain(box)) {
      return null;
    }
    const name = (node.ariaLabel || node.innerText || node.tagName)
      .trim()
      .slice(0, limits.overlapLabelLength);
    const clipped = clipBox(box, kind);
    if (clipped === null) {
      return null;
    }
    return {
      height: clipped.height,
      kind,
      name,
      node,
      width: clipped.width,
      x: clipped.x,
      y: clipped.y,
    };
  }
  function clipBox(box, kind) {
    if (kind === "float") {
      return { height: box.height, width: box.width, x: box.x, y: box.y };
    }
    const main = document.querySelector("main");
    const frame = main ? main.getBoundingClientRect() : null;
    const top = Math.max(box.top, frame ? frame.top : limits.viewportTopInPixels);
    const bottom = Math.min(box.bottom, frame ? frame.bottom : window.innerHeight);
    const left = Math.max(box.left, frame ? frame.left : limits.viewportTopInPixels);
    const right = Math.min(box.right, frame ? frame.right : window.innerWidth);
    if (
      bottom - top <= limits.overlapToleranceInPixels ||
      right - left <= limits.overlapToleranceInPixels
    ) {
      return null;
    }
    return { height: bottom - top, width: right - left, x: left, y: top };
  }
  function pairProblem(left, right) {
    if (left === null || right === null) {
      return "";
    }
    if (left.node.contains(right.node) || right.node.contains(left.node)) {
      return "";
    }
    const separated =
      left.kind === "float" ||
      right.kind === "float" ||
      (left.kind === "header" && right.kind === "header");
    if (!separated || !overlaps(left, right)) {
      return "";
    }
    return `${left.kind} ${left.name} overlaps ${right.kind} ${right.name}`;
  }
  function overlaps(left, right) {
    const width = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
    const height =
      Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y);
    return width > limits.overlapToleranceInPixels && height > limits.overlapToleranceInPixels;
  }
  function overflowProblem() {
    const rootGap = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const main = document.querySelector("main");
    const mainGap = main ? main.scrollWidth - main.clientWidth : 0;
    if (
      rootGap <= limits.horizontalOverflowToleranceInPixels &&
      mainGap <= limits.horizontalOverflowToleranceInPixels
    ) {
      return "";
    }
    return `horizontal overflow ${Math.round(Math.max(rootGap, mainGap))}`;
  }
  function wideHeaderProblems(pageWidth) {
    const found = [];
    const header = document.querySelector("header");
    const badge = document.querySelector(".brand-badge");
    const handle = document.querySelector(".brand-handle");
    if (!header || !badge || !handle || pageWidth < limits.wideLayoutMinWidthInPixels) {
      return found;
    }
    const headerBox = header.getBoundingClientRect();
    const badgeBox = badge.getBoundingClientRect();
    const bow = getComputedStyle(badge, "::after");
    const bowTop = badgeBox.top + Number.parseFloat(bow.top);
    if (bowTop < headerBox.top) {
      found.push("logo bow is clipped");
    }
    const handleBox = handle.getBoundingClientRect();
    if (headerBox.bottom - handleBox.bottom < limits.handleClearanceInPixels) {
      found.push("handle meets the header edge");
    }
    return found;
  }
  function headerProblems(pageWidth) {
    const found = [];
    const header = document.querySelector("header");
    if (!header || pageWidth >= limits.wideLayoutMinWidthInPixels) {
      return found;
    }
    const bar = header.getBoundingClientRect();
    if (bar.height > limits.phoneHeaderMaxHeightInPixels) {
      found.push(`header height ${Math.round(bar.height)}`);
    }
    const names = ["Abrir menu", "Abrir carrinho", "Modo", "Pedir no WhatsApp"];
    const controls = [];
    for (const name of names) {
      controls.push(findControl(header, name));
    }
    for (let index = 0; index < controls.length; index += 1) {
      found.push(controlProblem(controls, index, bar));
    }
    found.push(handleProblem(header));
    return found;
  }
  function findControl(header, name) {
    const nodes = [...header.querySelectorAll("a, button")];
    const match = nodes.find((node) => labelMatches(node, name) && shown(node));
    if (!match) {
      return null;
    }
    return match.getBoundingClientRect();
  }
  function labelMatches(node, name) {
    const label = (node.ariaLabel || node.innerText || "").trim();
    if (name === "Modo") {
      return label.startsWith("Modo");
    }
    return label === name;
  }
  function controlProblem(controls, index, bar) {
    const control = controls[index];
    const names = ["Abrir menu", "Abrir carrinho", "Modo", "Pedir no WhatsApp"];
    if (!control) {
      return `missing ${names[index]}`;
    }
    const first = controls[0];
    if (!first) {
      return "";
    }
    const center = first.y + first.height / limits.centerDivisor;
    const delta = Math.abs(control.y + control.height / limits.centerDivisor - center);
    if (
      delta > limits.centerAlignmentToleranceInPixels ||
      control.x < bar.x - limits.headerEdgeToleranceInPixels ||
      control.x + control.width > bar.x + bar.width + limits.headerEdgeToleranceInPixels
    ) {
      return `${names[index]} leaves the header row`;
    }
    if (
      Math.abs(control.width - first.width) > limits.controlSizeToleranceInPixels ||
      Math.abs(control.height - first.height) > limits.controlSizeToleranceInPixels
    ) {
      return `${names[index]} size differs`;
    }
    if (index > 0 && control.x <= controls[index - 1].x) {
      return `${names[index]} is out of order`;
    }
    return "";
  }
  function handleProblem(header) {
    const handle = header.querySelector(".brand-handle");
    const name = header.querySelector(".brand-name");
    if (!handle || !name || !shown(handle)) {
      return "";
    }
    const handleBox = handle.getBoundingClientRect();
    const nameBox = name.getBoundingClientRect();
    const pageWidth = window.innerWidth;
    const besideNameLayout = pageWidth >= limits.handleBesideNameMinWidthInPixels;
    if (!besideNameLayout) {
      if (handleBox.top < nameBox.bottom - limits.handleRowToleranceInPixels) {
        return "the handle should sit below the store name";
      }
      if (Math.abs(handleBox.left - nameBox.left) > limits.handleRowToleranceInPixels) {
        return "the handle should align with the store name";
      }
      if (handleBox.height < limits.minimumTargetSizeInPixels) {
        return "the handle tap target is too short";
      }
      return "";
    }
    const delta = Math.abs(
      handleBox.y +
        handleBox.height / limits.centerDivisor -
        (nameBox.y + nameBox.height / limits.centerDivisor),
    );
    if (delta > limits.handleRowToleranceInPixels) {
      return "the handle should stay beside the store name";
    }
    return "";
  }
  function inlineLink(node) {
    if (node.tagName !== "A") {
      return false;
    }
    if (String(node.className).includes("button")) {
      return false;
    }
    return Boolean(node.closest("li, p"));
  }
  function insideMain(box) {
    const main = document.querySelector("main");
    if (!main) {
      return box.bottom > limits.viewportTopInPixels && box.top < window.innerHeight;
    }
    const frame = main.getBoundingClientRect();
    const top = Math.max(box.top, frame.top);
    const bottom = Math.min(box.bottom, frame.bottom);
    return bottom - top > limits.overlapToleranceInPixels;
  }
  function shown(node) {
    const style = getComputedStyle(node);
    return (
      style.display !== "none" && style.visibility !== "hidden" && node.getClientRects().length > 0
    );
  }
}
