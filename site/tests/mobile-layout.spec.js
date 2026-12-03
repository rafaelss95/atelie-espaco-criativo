const { test, expect } = require("@playwright/test");

const pages = [
  ["/", "home"],
  ["/catalogo.html", "catalog"],
  ["/produtos/kit-sacolinhas-meninas.html", "product"],
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*.mp4", (route) => route.abort());
});

function overlaps(left, right) {
  const width = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
  const height = Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y);
  return width > 2 && height > 2;
}

async function visibleBoxes(locator) {
  const count = await locator.count();
  const boxes = [];
  for (let index = 0; index < count; index += 1) {
    const item = locator.nth(index);
    if (!(await item.isVisible())) continue;
    const box = await item.boundingBox();
    if (box && box.width > 1 && box.height > 1) boxes.push(box);
  }
  return boxes;
}

async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const mainGap = main ? main.scrollWidth - main.clientWidth : 0;
    return Math.max(root.scrollWidth - root.clientWidth, mainGap);
  });
}

async function emptyHeaderBoxes(page) {
  return page.evaluate(() => {
    const header = document.querySelector("header");
    if (!header) return ["missing header"];
    const problems = [];
    for (const element of header.querySelectorAll("*")) {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
        continue;
      }
      const box = element.getBoundingClientRect();
      if (box.width < 24 || box.height < 24) continue;
      if (element.getAttribute("aria-hidden") === "true") continue;
      const text = (element.innerText || "").trim();
      const name = element.getAttribute("aria-label") || "";
      const media = element.matches("svg, img") || Boolean(element.querySelector("svg, img"));
      if (!text && !name && !media && element.children.length === 0) {
        problems.push(element.tagName);
      }
    }
    return problems;
  });
}

async function themePaint(page) {
  return page.getByRole("switch", { name: /Modo/ }).evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      background: style.backgroundColor,
      border: style.borderTopWidth,
      shadow: style.boxShadow,
    };
  });
}

test("a narrow page stays inside the screen @mobile-layout", async ({ page }) => {
  for (const [url] of pages) {
    await page.goto(url);
    expect(await horizontalOverflow(page), url).toBeLessThanOrEqual(1);
  }
  await page.goto("/404.html");
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("the header controls stay apart and large enough to tap @mobile-layout", async ({ page }) => {
  const narrow = page.viewportSize().width <= 430;
  for (const [url] of pages) {
    await page.goto(url);
    const header = page.getByRole("banner");
    const boxes = [
      ...(await visibleBoxes(header.getByRole("link"))),
      ...(await visibleBoxes(header.getByRole("button"))),
      ...(await visibleBoxes(header.getByRole("switch"))),
    ];
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        expect(overlaps(boxes[left], boxes[right]), url).toBe(false);
      }
    }
    await expect(header.getByRole("link", { name: /Ateliê Espaço Criativo/ })).toBeVisible();
    expect(await emptyHeaderBoxes(page), url).toEqual([]);
    if (!narrow) continue;
    const targets = [
      ...boxes,
      ...(await visibleBoxes(page.getByRole("link", { name: "Ver catálogo" }))),
      ...(await visibleBoxes(page.getByRole("link", { name: "Falar conosco no WhatsApp" }))),
      ...(await visibleBoxes(page.getByRole("button", { name: "Carrinho", exact: true }))),
    ];
    for (const box of targets) {
      expect(box.width, url).toBeGreaterThanOrEqual(44);
      expect(box.height, url).toBeGreaterThanOrEqual(44);
    }
  }
});

async function floatingBoxes(page) {
  return page.evaluate(() => {
    const boxes = [];
    for (const node of document.querySelectorAll("a, button")) {
      const style = getComputedStyle(node);
      if (style.position !== "fixed" || style.display === "none" || style.visibility === "hidden") {
        continue;
      }
      if (node.hidden) continue;
      const box = node.getBoundingClientRect();
      if (box.width < 2 || box.height < 2 || box.bottom < 0 || box.top > window.innerHeight) {
        continue;
      }
      boxes.push({
        height: box.height,
        name: node.getAttribute("aria-label") || "",
        width: box.width,
        x: box.x,
        y: box.y,
      });
    }
    return boxes;
  });
}

async function expectFloatingCart(page) {
  const boxes = await floatingBoxes(page);
  const cart = boxes.find((box) => box.name === "Carrinho");
  const view = page.viewportSize();
  expect(cart).toBeTruthy();
  expect(Math.abs(cart.y + cart.height / 2 - view.height / 2)).toBeLessThanOrEqual(4);
  for (let left = 0; left < boxes.length; left += 1) {
    for (let right = left + 1; right < boxes.length; right += 1) {
      expect(overlaps(boxes[left], boxes[right])).toBe(false);
    }
  }
}

test("the floating cart stays centered and clear of the other controls @mobile-layout", async ({
  page,
}) => {
  await page.goto("/");
  await expectFloatingCart(page);
  await page
    .getByRole("heading", { name: "Tudo o que você precisa saber antes de pedir" })
    .scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "Topo" })).toBeVisible();
  await expectFloatingCart(page);
});

test("the theme switch has no extra box @mobile-layout", async ({ page }) => {
  await page.goto("/");
  const paint = await themePaint(page);
  expect(paint.background).toBe("rgba(0, 0, 0, 0)");
  expect(paint.border).toBe("0px");
  expect(paint.shadow).toBe("none");
  await expect(page.getByRole("switch", { name: "Modo claro" })).toBeVisible();
  const wide = page.viewportSize().width >= 1280;
  if (wide) await expect(page.getByText("Modo claro", { exact: true })).toBeVisible();
});

test("the home, the catalog, and a product match the saved picture @mobile-layout", async ({
  page,
}, information) => {
  const project = information.project.name;
  test.skip(project !== "desktop-light" && project !== "phone-webkit-430", "one picture per size");
  for (const [url, name] of pages) {
    await page.goto(url);
    await expect(page).toHaveScreenshot(`${name}.png`);
  }
});
