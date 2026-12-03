const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "..", "dist");
const sourceRoot = path.join(__dirname, "..", "..");
const host = "https://atelie.espacocriativo.workers.dev";

function htmlFiles() {
  const products = fs
    .readdirSync(path.join(root, "produtos"))
    .filter((name) => name.endsWith(".html"));
  return ["index.html", "catalogo.html", ...products.map((name) => path.join("produtos", name))];
}

function readPage(file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || "";
  const image = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1] || "";
  return { file, title, description, canonical, image };
}

test("the cart count sits on top of the icon", async ({ page }) => {
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  await page.locator(".product-detail .button-buy-whatsapp").click();
  const count = page.locator("#cart-count");
  await expect(count).toHaveText("1");
  const place = await count.evaluate((node) => {
    const icon = document.querySelector(".cart-icon").getBoundingClientRect();
    const label = document.querySelector(".cart-label").getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return {
      above: box.top < icon.top + icon.height * 0.35,
      onIcon: box.left < icon.right && box.right > icon.left + icon.width * 0.4,
      clearOfWord: label.width < 2 || box.right <= label.left + 1,
    };
  });
  expect(place.above).toBeTruthy();
  expect(place.onIcon).toBeTruthy();
  expect(place.clearOfWord).toBeTruthy();
});

test("the site does not show snowflakes", async ({ page }, information) => {
  test.skip(information.project.name !== "desktop-light", "runs once");
  for (const url of ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html", "/404.html"]) {
    await page.goto(url);
    await expect(page.locator(".snow, .snow i")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("❄");
  }
  expect(fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8")).not.toContain(
    "snow",
  );
  expect(fs.readFileSync(path.join(sourceRoot, "src/styles/site.css"), "utf8")).not.toContain(
    "snowFall",
  );
});

test.describe("deterministic rules", () => {
  test.beforeEach(({ page: _page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
  });

  test("title, description, canonical, and og:image are unique", async ({ request }) => {
    const pages = htmlFiles().map(readPage);
    const titles = pages.map((page) => page.title);
    const descriptions = pages.map((page) => page.description);
    expect(new Set(titles).size, titles.join(" | ")).toBe(titles.length);
    expect(new Set(descriptions).size, descriptions.join(" | ")).toBe(descriptions.length);
    for (const page of pages) {
      expect(page.title.length, page.file).toBeGreaterThan(10);
      expect(page.description.length, page.file).toBeGreaterThan(40);
      expect(page.canonical, page.file).toMatch(new RegExp(`^${host.replace(/\./g, "\\.")}/`));
      expect(page.image, page.file).toBe(`${host}/assets/og-atelie.png`);
    }
    const image = await request.get("/assets/og-atelie.png");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"] || "").toContain("image/");
  });

  test("robots.txt and sitemap are valid", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("User-agent: *");
    expect(robotsText).toContain("Allow: /");
    expect(robotsText).toContain(`Sitemap: ${host}/sitemap.xml`);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(locs.length).toBe(htmlFiles().length);
    expect(new Set(locs).size).toBe(locs.length);
    for (const loc of locs) {
      expect(loc.startsWith(`${host}/`), loc).toBeTruthy();
      const route = loc.slice(host.length).replace(/\/$/, "") || "/";
      const file = route === "/" ? "index.html" : `${route.replace(/^\//, "")}.html`;
      expect(fs.existsSync(path.join(root, file)), loc).toBeTruthy();
    }
  });

  test("a real 404", async ({ request }) => {
    const missing = await request.get("/esta-pagina-nao-existe");
    expect(missing.status()).toBe(404);
    const body = await missing.text();
    expect(body).toContain("Não encontramos essa página");
    expect(body).toContain("Página não encontrada | Ateliê Espaço Criativo");
    expect(body).not.toContain("Error response");
  });

  test("an icon-only button has a name", async ({ page }) => {
    for (const url of ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html"]) {
      await page.goto(url);
      const unnamed = await page.locator("button, a").evaluateAll((els) =>
        els.flatMap((element) => {
          if (element.closest("[hidden]")) return [];
          const style = getComputedStyle(element);
          if (style.display === "none" || style.visibility === "hidden") return [];
          const rect = element.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return [];
          const text = (element.innerText || "").replace(/\s+/g, " ").trim();
          const name = element.getAttribute("aria-label") || element.getAttribute("title") || text;
          const iconOnly = Boolean(element.querySelector("svg, img")) && text.length === 0;
          if (!iconOnly || name) return [];
          return [`${element.tagName}.${element.className} ${element.id}`.trim()];
        }),
      );
      expect(unnamed, url).toEqual([]);
    }
  });

  test("wa.me with an empty cart", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("atelie-cart");
      localStorage.removeItem("atelie-coupon");
    });
    await page.goto("/");
    const links = page.locator("a.javascript-order-whatsapp");
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i += 1) {
      const href = await links.nth(i).getAttribute("href");
      expect(href).toContain("https://wa.me/5579999211250?text=");
      expect(decodeURIComponent(href)).toContain(
        "Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.",
      );
    }
  });

  test("the catalog call to action is visible at 390 by 844", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const callToAction = page.locator(".mobile-catalog-call-to-action");
    await expect(callToAction).toBeVisible();
    await expect(callToAction).toHaveText("Ver catálogo");
    const box = await callToAction.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(844);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });

  test("coupon BEMVINDO applies 5 percent", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("atelie-cart");
      localStorage.removeItem("atelie-coupon");
    });
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const sheet = page.locator(".product-detail");
    await sheet.locator(".coupon-input").fill("bemvindo");
    await sheet.locator(".coupon-apply").click();
    await expect(sheet.locator(".coupon-status")).toHaveText("Cupom aplicado");
    await expect(sheet.locator(".coupon-deal .price-strike")).toHaveText("R$ 79");
    await expect(sheet.locator(".coupon-now")).toHaveText("R$ 75,05");
    await expect(sheet.locator(".coupon-off")).toHaveText("O cupom tirou 5%.");
  });

  test("text and buttons meet the 4.5 to 1 contrast", async ({ page }) => {
    const audit = () =>
      page.evaluate(() => {
        const parse = (value) => {
          const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (!match) return null;
          return [
            Number(match[1]),
            Number(match[2]),
            Number(match[3]),
            match[4] === undefined ? 1 : Number(match[4]),
          ];
        };
        const channel = (part) =>
          part / 255 <= 0.03928 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4;
        const lum = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        const ratio = (a, b) => {
          const left = lum(a);
          const right = lum(b);
          const light = Math.max(left, right);
          const dark = Math.min(left, right);
          return (light + 0.05) / (dark + 0.05);
        };
        const mix = (fg, background) => [
          Math.round(fg[0] * fg[3] + background[0] * (1 - fg[3])),
          Math.round(fg[1] * fg[3] + background[1] * (1 - fg[3])),
          Math.round(fg[2] * fg[3] + background[2] * (1 - fg[3])),
          1,
        ];
        const sampleLinear = (image, t) => {
          if (!image || image === "none" || !image.includes("gradient")) return null;
          const body = image.slice(image.indexOf("(") + 1, image.lastIndexOf(")"));
          const bits = [];
          let depth = 0;
          let start = 0;
          for (let i = 0; i < body.length; i += 1) {
            if (body[i] === "(") depth += 1;
            else if (body[i] === ")") depth -= 1;
            else if (body[i] === "," && depth === 0) {
              bits.push(body.slice(start, i).trim());
              start = i + 1;
            }
          }
          bits.push(body.slice(start).trim());
          const colors = /rgb|hsl|#/.test(bits[0]) ? bits : bits.slice(1);
          const parsed = colors
            .map((bit) => {
              const color = parse(bit);
              const pct = bit.match(/([\d.]+)%/);
              return color ? { color, at: pct ? Number(pct[1]) / 100 : null } : null;
            })
            .filter(Boolean);
          if (!parsed.length) return null;
          parsed.forEach((item, index) => {
            if (item.at !== null) return;
            item.at = parsed.length === 1 ? 0 : index / (parsed.length - 1);
          });
          const at = Math.min(1, Math.max(0, t));
          let previous = parsed[0];
          let next = parsed[parsed.length - 1];
          for (let i = 0; i < parsed.length - 1; i += 1) {
            if (at >= parsed[i].at && at <= parsed[i + 1].at) {
              previous = parsed[i];
              next = parsed[i + 1];
              break;
            }
          }
          const span = next.at - previous.at || 1;
          const local = (at - previous.at) / span;
          return [0, 1, 2, 3].map(
            (channel) =>
              previous.color[channel] + (next.color[channel] - previous.color[channel]) * local,
          );
        };
        const scrim = (node, color, textElement) => {
          ["::before", "::after"].forEach((pseudo) => {
            const layer = getComputedStyle(node, pseudo);
            if (layer.content === "none" || layer.transform !== "none") return;
            if (layer.position !== "absolute" && layer.position !== "fixed") return;
            const host = node.getBoundingClientRect();
            const text = textElement.getBoundingClientRect();
            const x = text.left + text.width / 2;
            const y = text.top + text.height / 2;
            if (x < host.left || x > host.right || y < host.top || y > host.bottom) return;
            const spot = sampleLinear(
              layer.backgroundImage,
              host.height ? (y - host.top) / host.height : 0.5,
            );
            if (spot) color = mix(spot, color);
            const solid = parse(layer.backgroundColor);
            if (solid && solid[3] > 0) color = mix(solid, color);
          });
          return color;
        };
        const paint = (element) => {
          let color = [255, 250, 245, 1];
          const chain = [];
          let node = element.parentElement;
          while (node) {
            chain.push(node);
            node = node.parentElement;
          }
          chain.reverse().forEach((parent) => {
            const style = getComputedStyle(parent);
            const background = parse(style.backgroundColor);
            if (background && background[3] > 0) color = mix(background, color);
            color = scrim(parent, color, element);
          });
          return color;
        };
        const stops = (image) => {
          const found = [];
          const re = /rgba?\([^)]+\)/g;
          let match = re.exec(image);
          while (match) {
            const color = parse(match[0]);
            if (color) found.push(color);
            match = re.exec(image);
          }
          return found;
        };
        const visible = (element) => {
          if (element.closest("[hidden], [aria-hidden='true']")) return false;
          const style = getComputedStyle(element);
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            Number(style.opacity) === 0
          )
            return false;
          const rect = element.getBoundingClientRect();
          return rect.width > 1 && rect.height > 1;
        };
        const failures = [];
        const nodes = document.querySelectorAll(
          "h1,h2,h3,h4,p,li,a,label,legend,button,.button,.button-buy-whatsapp,.stars,.best-information b,.best-information small,.best-badge",
        );
        nodes.forEach((element) => {
          if (element.matches("a.best-item")) return;
          if (!visible(element)) return;
          const text = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
          if (!text) return;
          const style = getComputedStyle(element);
          const fg = parse(style.color);
          if (!fg || fg[3] === 0) return;
          let own = paint(element);
          const background = parse(style.backgroundColor);
          if (background && background[3] > 0) own = mix(background, own);
          own = scrim(element, own, element);
          const gradient = stops(style.backgroundImage);
          const backgrounds = gradient.length ? gradient.map((stop) => mix(stop, own)) : [own];
          const worst = backgrounds.reduce(
            (low, backgroundColor) => Math.min(low, ratio(fg, backgroundColor)),
            21,
          );
          if (worst < 4.5) {
            failures.push(
              `${worst.toFixed(2)} ${element.tagName}.${String(element.className).split(" ")[0]} “${text.slice(0, 42)}”`,
            );
          }
        });
        return failures;
      });

    const pages = ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html"];
    for (const theme of ["light", "dark"]) {
      await page.addInitScript((chosen) => localStorage.setItem("atelie-theme", chosen), theme);
      for (const url of pages) {
        await page.goto(url);
        const failures = await audit();
        expect(failures, `${theme} ${url}`).toEqual([]);
      }
    }
  });

  test("the cart WhatsApp request uses the same button", async () => {
    const sample = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const navigation = sample.match(
      /<a class="button button-whatsapp navigation-call-to-action-desktop[\s\S]*?<\/a>/,
    );
    const navigationPath = (navigation[0].match(/<path[^>]* d="([^"]+)"/) || [])[1];
    expect(navigationPath).toBeTruthy();
    for (const file of htmlFiles()) {
      const html = fs.readFileSync(path.join(root, file), "utf8");
      const send = html.match(/<a class="button button-whatsapp cart-send"[\s\S]*?<\/a>/);
      expect(send, file).toBeTruthy();
      expect(send[0], file).toContain('class="whatsapp-icon"');
      expect(send[0], file).toContain("Pedir no WhatsApp");
      expect((send[0].match(/<path[^>]* d="([^"]+)"/) || [])[1], file).toBe(navigationPath);
    }
  });

  test("the freight result uses the site font", async ({ page }) => {
    await page.goto("/");
    await page.locator("#cart-dock").click();
    await page.locator("#freight-cep").fill("49010000");
    await page.locator("#freight-form button[type='submit']").click();
    const result = page.locator("#freight-result");
    await expect(result).toContainText("Sergipe");
    const fonts = await page.evaluate(() => ({
      body: getComputedStyle(document.body).fontFamily,
      result: getComputedStyle(document.querySelector("#freight-result")).fontFamily,
    }));
    expect(fonts.result).toBe(fonts.body);
    expect(fonts.body).toContain("Nunito");
  });

  test("the whole question row opens the answer", async ({ page }) => {
    await page.goto("/");
    const item = page.locator(".faq-item").first();
    const summary = item.locator("summary");
    const cover = await item.evaluate((element) => {
      const row = element.querySelector("summary").getBoundingClientRect();
      const card = element.getBoundingClientRect();
      return {
        left: row.left - card.left,
        top: row.top - card.top,
        right: card.right - row.right,
        bottom: card.bottom - row.bottom,
      };
    });
    expect(cover.left).toBeLessThan(2);
    expect(cover.top).toBeLessThan(2);
    expect(cover.right).toBeLessThan(2);
    expect(cover.bottom).toBeLessThan(3);
    await summary.click({ position: { x: 36, y: 24 } });
    await expect.poll(() => item.evaluate((element) => element.open)).toBe(true);
    await expect(item.locator("p")).toBeVisible();
  });

  test("the studio policies are in the frequent questions", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#combinados")).toHaveCount(0);
    const text = await page
      .locator("#faq")
      .evaluate((node) => node.textContent.replace(/\s+/g, " "));
    expect(text).toContain("50%");
    expect(text).toContain("aprovação da arte");
    expect(text).toContain("R$ 150");
    expect(text).toContain("4%");
    expect(text).toContain("Pix");
    expect(text).toContain("Mercado Pago");
    expect(text).toContain("20 dias");
    expect(text).toContain("5 dias");
    expect(text).toContain("Avenida Tancredo Neves, 131");
    expect(text).toContain("Aracaju");
    expect(text).toContain("30%");
    expect(text).toContain("10 dias");
    expect(text.toLowerCase()).toContain("não copia");
    expect(text.toLowerCase()).toContain("orçamento não reserva");
    expect(text.toLowerCase()).toContain("a gente");
  });

  test("the footer follows the content on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const measure = await page.locator(".footer").evaluate((footer) => {
      const box = footer.getBoundingClientRect();
      const nodes = [
        ...footer.querySelectorAll(
          ".brand-badge, .brand > span:last-child, .footer-social, .footer-slogan, .footer-copy",
        ),
      ];
      const top = Math.min(...nodes.map((node) => node.getBoundingClientRect().top));
      const bottom = Math.max(...nodes.map((node) => node.getBoundingClientRect().bottom));
      return { height: box.height, above: top - box.top, below: box.bottom - bottom };
    });
    expect(measure.above).toBeLessThanOrEqual(8);
    expect(measure.below).toBeLessThanOrEqual(8);
    expect(measure.height).toBeLessThan(100);
  });

  test("footer icons rise on hover and the tooltip leaves", async ({ page }) => {
    await page.goto("/");
    const link = page.locator(".footer-social a[aria-label='Instagram']");
    await expect(async () => {
      await link.hover();
      const motion = await link.evaluate((element) => ({
        transform: getComputedStyle(element).transform,
        animation: getComputedStyle(element, "::after").animationName,
      }));
      expect(motion.animation).toContain("shimmerSweep");
      const matrix = motion.transform.match(/-?\d+(?:\.\d+)?/g).map(Number);
      expect(Math.abs(matrix[0] - 1)).toBeLessThan(0.05);
      expect(matrix[5]).toBeLessThan(0);
    }).toPass();
    const tip = page.locator(".fixed-tip", { hasText: "Instagram" });
    await expect(tip).toBeVisible();
    await page.mouse.move(4, 4);
    await expect(tip).toBeHidden();
  });

  test("the theme builder closes in a 3 by 3 grid", async ({ page }) => {
    const readGrid = () =>
      page.locator("#sticker-grid").evaluate((grid) => {
        const box = grid.getBoundingClientRect();
        const items = [...grid.querySelectorAll(":scope > .sticker")].map((node) => {
          const rect = node.getBoundingClientRect();
          return { top: rect.top, right: box.right - rect.right };
        });
        const rows = [];
        items.forEach((item) => {
          const row = rows.find((entry) => Math.abs(entry.top - item.top) < 3);
          if (row) row.count += 1;
          else rows.push({ top: item.top, count: 1 });
        });
        return {
          count: items.length,
          rows: rows.map((row) => row.count),
          lastGap: items.at(-1).right,
        };
      });
    await page.goto("/");
    await page.locator("#sticker-grid").scrollIntoViewIfNeeded();
    const desktop = await readGrid();
    expect(desktop.count).toBe(9);
    expect(desktop.rows).toEqual([3, 3, 3]);
    expect(desktop.lastGap).toBeLessThan(8);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#sticker-grid").scrollIntoViewIfNeeded();
    const mobile = await readGrid();
    expect(mobile.rows).toEqual([3, 3, 3]);
    expect(mobile.lastGap).toBeLessThan(8);
  });

  test("the badge says several models", async ({ page }) => {
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    expect(html).not.toContain("Muitos modelos");
    await page.goto("/");
    await expect(page.locator(".best-count")).toHaveText("Vários modelos");
  });

  test("the project uses one font", async ({ page }) => {
    const css = fs.readFileSync(path.join(sourceRoot, "src/styles/site.css"), "utf8");
    const declared = [...css.matchAll(/font-family:\s*([^;]+);/g)].map((match) => match[1].trim());
    const bodyStack = '"Nunito", "Trebuchet MS", -apple-system, BlinkMacSystemFont, sans-serif';
    expect(css).toContain(`--font-text: ${bodyStack}`);
    expect(declared.every((value) => value === "var(--font-text)")).toBeTruthy();
    const javascript = fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8");
    const faces = [...javascript.matchAll(/font-family", "([^"]+)"/g)].map((match) => match[1]);
    expect(faces.length).toBeGreaterThan(0);
    expect(faces.every((value) => value.startsWith("Nunito"))).toBeTruthy();
    await page.goto("/");
    const same = await page.evaluate(() => {
      const body = getComputedStyle(document.body).fontFamily;
      return [
        ".freight-result",
        ".home-kit b",
        ".faq-item summary",
        "#cart-title",
        "#cart-send",
        ".coupon-input",
      ].map((selector) => {
        const node = document.querySelector(selector);
        return node && getComputedStyle(node).fontFamily === body;
      });
    });
    expect(same).toEqual([true, true, true, true, true, true]);
  });

  test("the coupon is not loose in the HTML", async ({ page, request }) => {
    const javascript = fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8");
    expect(javascript).toContain('atob("QkVNVklORE8=")');
    expect(javascript).not.toContain("BEMVINDO");
    for (const file of htmlFiles()) {
      expect(fs.readFileSync(path.join(root, file), "utf8"), file).not.toContain("BEMVINDO");
    }
    const servedPage = await request.get("/produtos/kit-sacolinhas-meninas.html");
    const servedHtml = await servedPage.text();
    const scriptSource = (servedHtml.match(/src="([^"]+\.js)"/) || [])[1];
    expect(scriptSource).toBeTruthy();
    const served = await request.get(scriptSource);
    expect(await served.text()).toContain("QkVNVklORE8=");
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".product-detail .coupon-input").fill("errado");
    await page.locator(".product-detail .coupon-apply").click();
    await expect(page.locator(".product-detail .coupon-status")).toHaveText("Cupom inválido");
    await expect(page.locator(".product-detail .coupon-input")).toHaveClass(/is-shake/);
  });

  test("the owner photo stays on the left and the text overlaps", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#quem-somos")).not.toContainText("Foto no Instagram");
    await expect(page.locator("#quem-somos figcaption")).toHaveCount(0);
    const image = page.locator("#quem-somos .about-photo img");
    await expect(image).toBeVisible();
    expect(await image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(400);
    const boxes = await page.locator("#quem-somos").evaluate(() => {
      const photo = document.querySelector(".about-photo").getBoundingClientRect();
      const copy = document.querySelector(".about-copy").getBoundingClientRect();
      return {
        photoLeft: photo.left,
        photoRight: photo.right,
        copyLeft: copy.left,
        copyRight: copy.right,
      };
    });
    expect(boxes.photoLeft).toBeLessThan(boxes.copyLeft);
    expect(boxes.copyLeft).toBeLessThan(boxes.photoRight);
    expect(boxes.copyRight).toBeGreaterThan(boxes.photoRight);
  });

  test("the scrollbar stays at the right edge of the window", async ({ page }) => {
    await page.goto("/");
    const before = await page.evaluate(() => {
      const main = document.querySelector("main");
      const box = main.getBoundingClientRect();
      const header = document.querySelector(".header").getBoundingClientRect();
      return {
        root: getComputedStyle(document.documentElement).overflowY,
        main: getComputedStyle(main).overflowY,
        header: getComputedStyle(document.querySelector(".header")).position,
        footer: getComputedStyle(document.querySelector(".footer")).position,
        headerTop: header.top,
        footerTop: document.querySelector(".footer").getBoundingClientRect().top,
        mainRight: Math.round(box.right),
        mainTop: Math.round(box.top),
        mainBottom: Math.round(box.bottom),
        headerRight: Math.round(header.right),
        view: window.innerHeight,
        width: window.innerWidth,
      };
    });
    expect(before.root).toBe("hidden");
    expect(before.main).toBe("scroll");
    expect(before.header).toBe("fixed");
    expect(before.footer).toBe("fixed");
    expect(before.headerTop).toBeLessThanOrEqual(1);
    expect(before.footerTop).toBeGreaterThanOrEqual(before.view - 1);
    expect(before.mainBottom).toBe(before.view);
    expect(before.mainRight).toBe(before.width);
    expect(before.headerRight).toBeLessThan(before.width);
    await page.evaluate(() => {
      const main = document.querySelector("main");
      main.style.scrollBehavior = "auto";
      main.scrollTop = 700;
    });
    const after = await page.evaluate(() => ({
      windowY: window.scrollY,
      mainTop: document.querySelector("main").scrollTop,
      headerTop: document.querySelector(".header").getBoundingClientRect().top,
      footerTop: document.querySelector(".footer").getBoundingClientRect().top,
      view: window.innerHeight,
    }));
    expect(after.windowY).toBe(0);
    expect(after.mainTop).toBeGreaterThan(600);
    expect(after.headerTop).toBeLessThanOrEqual(1);
    expect(after.footerTop).toBeGreaterThanOrEqual(after.view - 1);
  });

  test("the two hero columns have the same height", async ({ page }) => {
    await page.goto("/");
    const heights = await page
      .locator(".hero > *")
      .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().height)));
    expect(heights.length).toBeGreaterThan(1);
    expect(Math.abs(heights[0] - heights[1])).toBeLessThan(4);
  });

  test("hovering a cart item does not paint the thumbnail or the remove control", async ({
    page,
  }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".button-buy-whatsapp").click();
    const row = page.locator(".cart-item").first();
    await expect(row).toBeVisible();
    await expect(async () => {
      await row.hover();
      const colors = await row.evaluate((item) => ({
        row: getComputedStyle(item).backgroundColor,
        thumb: getComputedStyle(item.querySelector(".cart-thumb")).backgroundColor,
        remove: getComputedStyle(item.querySelector(".cart-remove")).backgroundColor,
      }));
      expect(colors.row).not.toBe(colors.thumb);
      expect(colors.row).not.toBe(colors.remove);
    }).toPass();
  });

  test("each cart item shows the unit price and the line total", async ({ page }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".button-buy-whatsapp").click();
    await expect(page.locator(".cart-unit").first()).toContainText("cada");
    await expect(page.locator(".cart-line").first()).toContainText("R$");
  });

  test("the coupon follows to the other screen", async ({ page }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".product-detail .coupon-input").fill("bemvindo");
    await page.locator(".product-detail .coupon-apply").click();
    await expect(page.locator(".product-detail .coupon-status")).toHaveText("Cupom aplicado");
    await page.goto("/catalogo.html");
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await expect(page.locator(".product-detail .coupon-input")).toHaveValue("BEMVINDO");
    await expect(page.locator(".product-detail .coupon-status")).toHaveText("Cupom aplicado");
  });

  test("reloading clears the coupon and the postal code", async ({ page }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".product-detail .coupon-input").fill("bemvindo");
    await page.locator(".product-detail .coupon-apply").click();
    await page.locator(".product-detail .freight-cep input").fill("49010000");
    await page.reload();
    await expect(page.locator(".product-detail .coupon-input")).toHaveValue("");
    await expect(page.locator(".product-detail .freight-cep input")).toHaveValue("");
    const stored = await page.evaluate(() => [
      localStorage.getItem("atelie-coupon"),
      localStorage.getItem("atelie-cep"),
      sessionStorage.getItem("atelie-coupon"),
      sessionStorage.getItem("atelie-cep"),
    ]);
    expect(stored).toEqual([null, null, null, null]);
  });

  test("share uses the same WhatsApp green", async ({ page }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const colors = await page.evaluate(() => ({
      share: getComputedStyle(document.querySelector(".product-share")).backgroundImage,
      button: getComputedStyle(document.querySelector(".button-whatsapp")).backgroundImage,
    }));
    expect(colors.share).toBe(colors.button);
    expect(colors.share).toContain("17, 117, 58");
  });

  test("the card border follows the theme color", async ({ page }) => {
    await page.goto("/catalogo.html");
    const border = await page
      .locator("#kit-sacolinhas-meninas")
      .evaluate((card) => getComputedStyle(card).borderColor);
    expect(border).toContain("226, 88, 138");
    await page.locator("#kit-sacolinhas-meninas").hover();
    const hover = await page
      .locator("#kit-sacolinhas-meninas")
      .evaluate((card) => getComputedStyle(card).borderColor);
    expect(hover).toContain("226, 88, 138");
    await page.locator("#kit-festa-aventura-meninos").hover();
    const boys = await page
      .locator("#kit-festa-aventura-meninos")
      .evaluate((card) => getComputedStyle(card).borderColor);
    expect(boys).toContain("36, 114, 158");
  });

  test("the slate shows R$ 79 without a sale price", async ({ page }) => {
    await page.goto("/catalogo.html");
    const text = await page.locator("#lousa-magica .price-offer").innerText();
    expect(text.replace(/\s+/g, " ")).toContain("R$ 79");
    expect(text.toLowerCase()).not.toContain("de");
    await page.goto("/produtos/lousa-magica.html");
    const sheet = await page.locator(".product-price-slot").innerText();
    expect(sheet).toContain("R$ 79");
    expect(sheet.toLowerCase()).not.toContain("de");
  });

  test("the preview does not announce that it started", async ({ page }) => {
    await page.goto("/");
    await page.locator("#sticker-grid .sticker").first().click();
    await expect(page.locator("body")).not.toContainText("Sua prévia começou");
  });

  test("the main color and the background sit side by side in the same picker", async ({
    page,
  }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const boxes = await page
      .locator(".product-personal .color-field, .product-personal .background-field")
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().top));
    expect(boxes.length).toBe(2);
    expect(Math.abs(boxes[0] - boxes[1])).toBeLessThan(8);
    await expect(page.locator(".product-personal .background-field .color-picker")).toBeVisible();
    await page.goto("/");
    await expect(page.locator("#composer-color-row")).toBeVisible();
    await expect(page.locator("#composer-background-row.color-picker")).toBeVisible();
  });

  test("clicking the art background opens the pencil and the text enters the art", async ({
    page,
  }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const stage = page.locator(".product-stage");
    await stage.click({ position: { x: 40, y: 40 } });
    const pencil = page.locator(".art-pencil");
    await expect(pencil).toBeVisible();
    await pencil.click();
    await page.locator(".art-write").fill("Ana");
    await expect(page.locator("[name=person-notes]")).toHaveValue("Ana");
  });

  test("the buy button stays apart from the postal-code block", async ({ page }) => {
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const gap = await page.locator(".product-detail .button-buy-whatsapp").evaluate((button) => {
      const form = button.previousElementSibling;
      return button.getBoundingClientRect().top - form.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThan(16);
  });

  test("the catalog color picker changes the art only on the swatch", async ({ page }) => {
    await page.goto("/catalogo.html");
    const cards = page.locator(".product-card");
    expect(await cards.count()).toBe(15);
    for (let index = 0; index < 15; index += 1) {
      await expect(cards.nth(index).locator(".catalog-swatch")).toHaveCount(5);
    }
    const card = page.locator("#kit-sacolinhas-meninas");
    await card.hover();
    await expect(card.locator(".product-thumb")).not.toHaveClass(/is-tinted/);
    const resting = await card
      .locator(".product-art")
      .evaluate((node) => getComputedStyle(node).filter);
    expect(resting.includes("hue-rotate")).toBeFalsy();
    await card.locator(".catalog-swatch[aria-label='Azul']").hover();
    await expect(card.locator(".product-thumb")).toHaveClass(/is-tinted/);
    await expect(card.locator(".catalog-tint")).toHaveCSS("background-color", "rgb(36, 114, 158)");
    await page.mouse.move(2, 2);
    await expect(card.locator(".product-thumb")).not.toHaveClass(/is-tinted/);
  });

  test("the feedback appears on cards", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("#depoimentos .testimonials-grid .testimonial-card");
    await expect(cards).toHaveCount(9);
    await expect(page.locator("#depoimentos [data-carousel]")).toHaveCount(0);
    const columns = await cards.evaluateAll(
      (nodes) => new Set(nodes.map((node) => Math.round(node.getBoundingClientRect().x))).size,
    );
    expect(columns).toBeGreaterThan(1);
    const look = await cards.first().evaluate((node) => {
      const style = getComputedStyle(node);
      return { radius: parseFloat(style.borderRadius), background: style.backgroundColor };
    });
    expect(look.radius).toBeGreaterThan(8);
    expect(look.background).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("a deterministic note for SEO and accessibility", async ({ page }) => {
    const failures = [];
    const pages = htmlFiles().map((file) => ({
      file,
      html: fs.readFileSync(path.join(root, file), "utf8"),
    }));
    const titles = [];
    const descriptions = [];
    for (const pageFile of pages) {
      const { file, html } = pageFile;
      if (!html.includes('lang="pt-BR"')) failures.push(`${file} sem lang pt-BR`);
      if (!html.includes('charset="utf-8"') && !html.includes("charset=utf-8"))
        failures.push(`${file} sem charset`);
      if (!html.includes('name="viewport"')) failures.push(`${file} sem viewport`);
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
      const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || "";
      const image = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1] || "";
      if (title.length < 11) failures.push(`${file} title curto`);
      if (description.length < 41) failures.push(`${file} description curta`);
      if (!canonical.startsWith(host)) failures.push(`${file} canonical`);
      if (image !== `${host}/assets/og-atelie.png`) failures.push(`${file} og:image`);
      titles.push(title);
      descriptions.push(description);
      const h1 = html.match(/<h1[\s>]/g) || [];
      if (h1.length !== 1) failures.push(`${file} h1 ${h1.length}`);
      const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
      for (const tag of images) {
        if (!/\salt=("[^"]*"|'[^']*')/.test(tag)) failures.push(`${file} image sem alt`);
      }
    }
    if (new Set(titles).size !== titles.length) failures.push("titles repetidos");
    if (new Set(descriptions).size !== descriptions.length) failures.push("descriptions repetidas");
    const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
    if (!robots.includes(`Sitemap: ${host}/sitemap.xml`)) failures.push("robots sem sitemap");
    const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    if (locs.length !== pages.length) failures.push(`sitemap ${locs.length}`);
    for (const url of ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html"]) {
      await page.goto(url);
      const audit = await page.evaluate(() => {
        const problems = [];
        if (!document.querySelector("a.skip-link[href='#conteudo']"))
          problems.push("sem skip link");
        if (!document.querySelector("main")) problems.push("sem main");
        if (!document.querySelector("header")) problems.push("sem header");
        if (!document.querySelector("footer")) problems.push("sem footer");
        const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((node) =>
          Number(node.tagName.slice(1)),
        );
        let previous = 0;
        for (const level of headings) {
          if (previous && level > previous + 1)
            problems.push(`salto de h${previous} para h${level}`);
          previous = level;
        }
        document.querySelectorAll("input, textarea, select").forEach((field) => {
          if (field.type === "hidden" || field.closest("[hidden]")) return;
          const name =
            field.getAttribute("aria-label") ||
            field.getAttribute("aria-labelledby") ||
            field.labels?.length ||
            (field.id && document.querySelector(`label[for="${field.id}"]`));
          if (!name) problems.push(`campo sem nome ${field.name || field.id || field.className}`);
        });
        document.querySelectorAll("button, a").forEach((element) => {
          if (element.closest("[hidden]")) return;
          const style = getComputedStyle(element);
          if (style.display === "none" || style.visibility === "hidden") return;
          const rect = element.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return;
          const text = (element.innerText || "").replace(/\s+/g, " ").trim();
          const accessible =
            element.getAttribute("aria-label") || element.getAttribute("title") || text;
          if (element.querySelector("svg, img") && !text && !accessible)
            problems.push(`controle sem nome ${element.className}`);
        });
        return problems;
      });
      for (const problem of audit) failures.push(`${url} ${problem}`);
    }
    const score = failures.length === 0 ? 100 : 0;
    expect(failures, `nota ${score}`).toEqual([]);
    expect(score).toBe(100);
  });

  test("the catalog pill does not repeat the title", async ({ page }) => {
    await page.goto("/catalogo.html");
    await expect(page.locator("h1")).toHaveText("Catálogo");
    await expect(page.locator("#produtos .section-head .pill")).toHaveText("Para a festa");
  });

  test("the postal code is a floating label and focus animates the border and the shadow together", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".freight-cep-label")).toHaveCount(0);
    await expect(page.locator("#freight-form .freight-cep span")).toHaveText("CEP");
    const timing = await page.locator("#freight-cep").evaluate((input) => {
      const style = getComputedStyle(input);
      return {
        border: style.transitionProperty.includes("border-color"),
        shadow: style.transitionProperty.includes("box-shadow"),
        duration: style.transitionDuration,
      };
    });
    expect(timing.border).toBeTruthy();
    expect(timing.shadow).toBeTruthy();
    expect(timing.duration.split(",")[0].trim()).toBe(timing.duration.split(",")[1].trim());
  });

  test("every WhatsApp link points to 5579999211250", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("a[href*='wa.me']")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    expect(hrefs.length).toBeGreaterThan(2);
    for (const href of hrefs) expect(href).toContain("wa.me/5579999211250");
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator(".button-buy-whatsapp").click();
    await expect(page.locator("#cart-send")).toHaveAttribute("href", /whatsapp\.me\/5579999211250/);
  });

  test("the footer tooltip rises and flips when it does not fit", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const main = document.querySelector("main");
      main.style.scrollBehavior = "auto";
      main.scrollTop = main.scrollHeight;
    });
    const link = page.locator(".footer-social a[aria-label='Instagram']");
    await link.hover();
    const tip = page.locator(".fixed-tip.is-in");
    await expect(tip).toBeVisible();
    const above = await tip.evaluate((node) => ({
      position: node.dataset.position || "top",
      top: node.getBoundingClientRect().top,
    }));
    const host = await link.evaluate((node) => node.getBoundingClientRect().top);
    expect(above.position).not.toBe("bottom");
    expect(above.top).toBeLessThan(host);
    await page.evaluate(() => {
      const icon = document.querySelector(".footer-social a[aria-label='Instagram']");
      const footer = document.querySelector(".footer");
      footer.style.zIndex = "80";
      icon.style.position = "fixed";
      icon.style.top = "2px";
      icon.style.left = "24px";
      icon.style.zIndex = "81";
    });
    await page.mouse.move(36, 14);
    await expect
      .poll(async () => tip.evaluate((node) => node.dataset.position || ""))
      .toBe("bottom");
  });
});

test("undo, clear, and download stay on one line at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const row = await page
    .locator("#composer-undo, #composer-clear, #composer-download")
    .evaluateAll((nodes) => {
      const tools = document.querySelector(".composer-tools").getBoundingClientRect();
      const dock = document.querySelector(".cart-dock").getBoundingClientRect();
      return nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return {
          top: Math.round(box.top),
          left: box.left,
          right: box.right,
          text: node.innerText.replace(/\s+/g, " ").trim(),
          clipped: node.scrollWidth > node.clientWidth + 1,
          inside:
            box.left >= tools.left - 1 &&
            box.right <= tools.right + 1 &&
            box.right <= dock.left + 1,
        };
      });
    });
  expect(row[0].text).toBe("Desfazer");
  expect(row[1].text).toContain("Limpar tudo");
  expect(row[2].text).toBe("Baixar imagem");
  const line = row[0].top;
  for (const item of row) {
    expect(Math.abs(item.top - line)).toBeLessThan(2);
    expect(item.clipped).toBe(false);
    expect(item.inside).toBe(true);
  }
  expect(row[0].right).toBeLessThanOrEqual(row[1].left + 1);
  expect(row[1].right).toBeLessThanOrEqual(row[2].left + 1);
});

test("the pieces sit beside the board on a computer and above it on a phone", async ({ page }) => {
  const place = () =>
    page.evaluate(() => {
      const grid = document.querySelector("#sticker-grid").getBoundingClientRect();
      const stage = document.querySelector("#composer-stage").getBoundingClientRect();
      return {
        gridRight: grid.right,
        stageLeft: stage.left,
        gridBottom: grid.bottom,
        stageTop: stage.top,
        gridTop: grid.top,
        stageBottom: stage.bottom,
      };
    });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const desktop = await place();
  expect(desktop.gridRight).toBeLessThanOrEqual(desktop.stageLeft + 1);
  expect(desktop.gridTop).toBeLessThan(desktop.stageBottom);
  expect(desktop.stageTop).toBeLessThan(desktop.gridBottom);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const mobile = await place();
  expect(mobile.gridBottom).toBeLessThanOrEqual(mobile.stageTop + 1);
});

test("the questions stay apart at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#faq").evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const main = document.querySelector("main");
    main.style.scrollBehavior = "auto";
    main.scrollTop = main.scrollHeight;
  });
  const result = await page.locator(".faq-item").evaluateAll((nodes) => {
    const callToAction = document
      .querySelector(".mobile-catalog-call-to-action")
      .getBoundingClientRect();
    const dock = document.querySelector(".cart-dock").getBoundingClientRect();
    const boxes = nodes.map((node) => node.getBoundingClientRect());
    const gaps = [];
    for (let index = 1; index < boxes.length; index += 1)
      gaps.push(boxes[index].top - boxes[index - 1].bottom);
    const hits = (box, other) =>
      Math.max(box.left, other.left) < Math.min(box.right, other.right) - 1 &&
      Math.max(box.top, other.top) < Math.min(box.bottom, other.bottom) - 1;
    return {
      gaps,
      overlap: boxes.filter((box) => hits(box, callToAction) || hits(box, dock)).length,
    };
  });
  expect(result.gaps.length).toBeGreaterThan(2);
  for (const gap of result.gaps) expect(gap).toBeGreaterThanOrEqual(8);
  expect(result.overlap).toBe(0);
});

test("the best-seller badge stays readable in light and dark", async ({ page }) => {
  await page.goto("/");
  for (const theme of ["light", "dark"]) {
    await page.evaluate((chosen) => {
      document.documentElement.dataset.theme = chosen;
    }, theme);
    const colors = await page.locator(".best-kicker").evaluate((node) => {
      const style = getComputedStyle(node);
      return { color: style.color, background: style.backgroundColor };
    });
    expect(colors.color).toBe("rgb(168, 51, 89)");
    expect(colors.background).toBe("rgb(255, 255, 255)");
  }
});

test("the cards use the same corner radius", async ({ page }) => {
  await page.goto("/");
  const home = await page.evaluate(() => {
    const selectors = [
      ".home-kit",
      ".testimonial-card",
      ".process-card",
      ".faq-item",
      ".composer-stage",
      ".about-card",
    ];
    return selectors.map(
      (selector) => getComputedStyle(document.querySelector(selector)).borderTopLeftRadius,
    );
  });
  expect(new Set(home).size).toBe(1);
  await page.goto("/catalogo.html");
  const catalog = await page
    .locator(".product-card")
    .first()
    .evaluate((node) => getComputedStyle(node).borderTopLeftRadius);
  expect(catalog).toBe(home[0]);
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const photo = await page
    .locator(".product-photo")
    .first()
    .evaluate((node) => getComputedStyle(node).borderTopLeftRadius);
  expect(photo).toBe(home[0]);
});

test("the review shortcut does not open outside the computer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Alt+Shift+R");
  await expect(page.locator("#atelie-review-panel")).toHaveCount(0);
  const source = await page.content();
  expect(source).toContain('data-atelie-review="local"');
});

test("the local review stores the comment and the dragged position", async ({
  page,
}, information) => {
  test.skip(!information.project.name.startsWith("desktop"));
  await page.goto("/");
  await page.evaluate(() => sessionStorage.removeItem("atelie-review-list"));
  await page.keyboard.press("Alt+Shift+R");
  const panel = page.locator("#atelie-review-panel");
  await expect(panel).toBeVisible();
  const title = page.locator("h1");
  const titleBox = await title.boundingBox();
  const point = { x: titleBox.x + 24, y: titleBox.y + titleBox.height / 2 };
  await page.mouse.click(point.x, point.y);
  await page.locator("#atelie-review-note").fill("Aproximar o título da foto");
  await page.locator("#atelie-review-save").click();
  const note = panel.locator("[data-kind=note]");
  await expect(note).toContainText("Aproximar o título da foto");
  await expect(note).toHaveAttribute("data-x", String(Math.round(point.x)));
  await expect(note).toHaveAttribute("data-y", String(Math.round(point.y)));

  await page.addStyleTag({
    content:
      ".javascript .reveal{transition:none!important;transform:none!important;opacity:1!important}",
  });
  await page.locator("#monte-seu-tema h2").evaluate((node) => {
    const main = document.querySelector("main");
    main.style.scrollBehavior = "auto";
    const box = node.getBoundingClientRect();
    const mainBox = main.getBoundingClientRect();
    main.scrollTop += box.top - mainBox.top - 80;
  });
  const heading = page.locator("#monte-seu-tema h2");
  const before = await heading.boundingBox();
  await page.mouse.move(before.x + 30, before.y + 12);
  await page.mouse.down();
  await page.mouse.move(before.x + 140, before.y + 70, { steps: 8 });
  await page.mouse.up();
  const after = await heading.boundingBox();
  expect(after.x).toBeGreaterThan(before.x + 40);
  expect(after.y).toBeGreaterThan(before.y + 16);
  const moved = panel.locator("[data-kind=move]");
  await expect(moved).toContainText("de ");
  await expect(moved).toContainText(" para ");
  const stored = await moved.evaluate((node) => ({
    x: Number(node.dataset.x),
    y: Number(node.dataset.y),
    fromX: Number(node.dataset.fromX),
    fromY: Number(node.dataset.fromY),
  }));
  expect(Math.abs(stored.fromX - before.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(stored.fromY - before.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(stored.x - after.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(stored.y - after.y)).toBeLessThanOrEqual(2);

  await page.locator("[data-kind=note] .atelie-review-delete").click();
  await expect(panel.locator("[data-kind=note]")).toHaveCount(0);
  await page.locator("[data-kind=move] .atelie-review-delete").click();
  await expect(panel.locator("[data-kind=move]")).toHaveCount(0);

  await expect(page.locator("#atelie-review-arm")).toHaveCount(0);
  await expect(panel).not.toContainText("Marcar para remover");
  const headingName = (await page.locator("h1").innerText())
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24);
  await page.locator("h1").evaluate((node) => {
    const box = node.getBoundingClientRect();
    const point = {
      clientX: box.left + 12,
      clientY: box.top + 12,
      bubbles: true,
      pointerId: 1,
      button: 0,
    };
    node.dispatchEvent(new PointerEvent("pointerdown", point));
    node.dispatchEvent(new PointerEvent("pointerup", point));
  });
  await page.locator("#atelie-review-bin").click();
  const removed = panel.locator("[data-kind=remove]");
  await expect(removed).toContainText(`remover: ${headingName}`);
  const binBox = await page.locator("#atelie-review-bin").boundingBox();
  const headingBox = await page.locator("h1").boundingBox();
  await page.mouse.move(headingBox.x + 24, headingBox.y + 16);
  await page.mouse.down();
  await page.mouse.move(binBox.x + binBox.width / 2, binBox.y + binBox.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(panel.locator("[data-kind=remove]")).toHaveCount(2);

  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  const finish = page.locator("#atelie-review-finish");
  const finishBox = await finish.boundingBox();
  const panelBox = await panel.boundingBox();
  expect(finishBox.y + finishBox.height).toBeGreaterThan(panelBox.y + panelBox.height - 36);
  await finish.click();
  await expect
    .poll(async () => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("remover:");

  const buttonLook = await page.locator(".atelie-review-button").evaluateAll((nodes) => {
    const sample = getComputedStyle(document.querySelector(".button-secondary"));
    return nodes.map((node) => {
      const style = getComputedStyle(node);
      return {
        weight: style.fontWeight,
        radius: style.borderTopLeftRadius,
        lift: style.transitionProperty.includes("transform"),
        sameWeight: style.fontWeight === sample.fontWeight,
        sameRadius: style.borderTopLeftRadius === sample.borderTopLeftRadius,
        sameBackground: style.backgroundColor === sample.backgroundColor,
      };
    });
  });
  expect(buttonLook.length).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#atelie-review-handle")).toHaveCount(0);
  await expect(panel).not.toContainText("Mover painel");
  const panelFace = await panel.evaluate((node) => {
    const card = getComputedStyle(document.querySelector(".testimonial-card"));
    const body = getComputedStyle(document.body);
    const style = getComputedStyle(node);
    return {
      sameFont: style.fontFamily === body.fontFamily,
      rightRadius: style.borderTopRightRadius,
      cardRadius: card.borderTopLeftRadius,
      leftRadius: style.borderTopLeftRadius,
    };
  });
  expect(panelFace.sameFont).toBeTruthy();
  expect(panelFace.rightRadius).toBe(panelFace.cardRadius);
  expect(parseFloat(panelFace.leftRadius)).toBe(0);
  const trash = page.locator("[data-kind=remove] .atelie-review-delete");
  await expect(trash).toHaveText("");
  const tip = page.locator("[data-kind=remove] .atelie-review-delete-tip");
  await expect(tip).toHaveAttribute("data-tip", "Remover");
  await tip.hover();
  await expect
    .poll(() => tip.evaluate((node) => getComputedStyle(node, "::after").opacity))
    .toBe("1");
  await page.mouse.move(400, 8);
  await expect
    .poll(() => tip.evaluate((node) => getComputedStyle(node, "::after").opacity))
    .toBe("0");
  const openBox = await panel.boundingBox();
  expect(openBox.x).toBeLessThanOrEqual(2);
  const view = page.viewportSize();
  const edge = page.locator("#atelie-review-dock");
  const openEdge = await edge.boundingBox();
  expect(Math.abs(openEdge.x - openBox.width)).toBeLessThanOrEqual(4);
  expect(Math.abs(openEdge.y + openEdge.height / 2 - view.height / 2)).toBeLessThanOrEqual(8);
  await expect(edge).toHaveAttribute("data-tip", "Revisão local");
  await edge.hover();
  await expect
    .poll(() => edge.evaluate((node) => getComputedStyle(node, "::after").opacity))
    .toBe("1");
  await page.mouse.move(view.width - 8, 8);
  await expect
    .poll(() => edge.evaluate((node) => getComputedStyle(node, "::after").opacity))
    .toBe("0");
  const trashCursor = await trash.evaluate((node) => ({
    button: getComputedStyle(node).cursor,
    icon: getComputedStyle(node.querySelector("svg")).cursor,
  }));
  expect(trashCursor.button).toBe("pointer");
  expect(trashCursor.icon).toBe("pointer");
  await edge.click();
  await expect.poll(async () => (await panel.boundingBox()).x).toBeLessThan(-40);
  await expect.poll(async () => (await edge.boundingBox()).x).toBeLessThanOrEqual(2);
  await edge.click();
  await expect.poll(async () => (await panel.boundingBox()).x).toBeLessThanOrEqual(2);
  for (const look of buttonLook) {
    expect(look.sameWeight).toBeTruthy();
    expect(look.sameRadius).toBeTruthy();
    expect(look.sameBackground).toBeTruthy();
    expect(look.lift).toBeTruthy();
  }
  const motion = await panel.evaluate((node) => getComputedStyle(node).transitionProperty);
  expect(motion).toContain("transform");
  await page.locator("#atelie-review-dock").click();
  await expect.poll(async () => (await panel.boundingBox()).x).toBeLessThan(-40);
  await page.locator("h1").evaluate((node) => {
    const box = node.getBoundingClientRect();
    const point = {
      clientX: box.left + 20,
      clientY: box.top + 16,
      bubbles: true,
      pointerId: 1,
      button: 0,
    };
    node.dispatchEvent(new PointerEvent("pointerdown", point));
    node.dispatchEvent(new PointerEvent("pointerup", point));
  });
  await expect.poll(async () => (await panel.boundingBox()).x).toBeLessThanOrEqual(2);
  await expect(page.locator("#atelie-review-form")).toBeVisible();
});

test("the review mode is absent from the published build", async ({ request }, information) => {
  test.skip(information.project.name !== "desktop-light");
  for (const file of ["index.html", "catalogo.html"]) {
    expect(fs.readFileSync(path.join(root, file), "utf8")).not.toContain("atelie-review");
  }
  expect(fs.readFileSync(path.join(sourceRoot, "src/scripts/shop.ts"), "utf8")).not.toContain(
    "atelie-review",
  );
  expect(fs.readFileSync(path.join(sourceRoot, "src/styles/site.css"), "utf8")).not.toContain(
    "atelie-review",
  );
  expect(fs.existsSync(path.join(__dirname, "..", "local", "review.js"))).toBeTruthy();
  const home = await request.get(`${host}/`);
  expect(home.status()).toBe(200);
  const html = await home.text();
  expect(html).not.toContain("atelie-review");
  expect(html).not.toContain("local/review.js");
  const script = await request.get(`${host}/script.js`);
  expect(await script.text()).not.toContain("atelie-review");
  const review = await request.get(`${host}/local/review.js`);
  expect(await review.text()).not.toContain("atelie-review-list");
  const pinned = await request.get("https://atelie.espacocriativo.workers.dev/");
  expect(pinned.status()).toBe(200);
  const published = await pinned.text();
  expect(published).not.toContain("atelie-review");
  expect(published).not.toContain("Finalizar");
  expect(published).not.toContain("Marcar para remover");
  expect(published).not.toContain("atelie-review-delete");
  const liveReview = await request.get("https://atelie.espacocriativo.workers.dev/local/review.js");
  expect(liveReview.status()).toBeGreaterThanOrEqual(400);
});

test.describe("responsiveness", () => {
  for (const url of ["/", "/catalogo.html", "/produtos/kit-sacolinhas-meninas.html"]) {
    test(`${url} cabe na largura da tela`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(url);
      const overflow = await page.evaluate(() => {
        document.documentElement.style.scrollBehavior = "auto";
        const width = document.documentElement.clientWidth;
        const boxes = [...document.body.querySelectorAll("*")].map((node) =>
          node.getBoundingClientRect(),
        );
        const right = Math.max(width, ...boxes.map((box) => box.right));
        const left = Math.min(0, ...boxes.map((box) => box.left));
        return Math.max(right - width, -left);
      });
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test("the feedback cards follow the width", async ({ page }, information) => {
    await page.goto("/");
    const cards = page.locator("#depoimentos .testimonial-card");
    await expect(cards).toHaveCount(9);
    const columns = await cards.evaluateAll(
      (nodes) => new Set(nodes.map((node) => Math.round(node.getBoundingClientRect().x))).size,
    );
    const mobile = information.project.name.startsWith("mobile");
    expect(columns).toBe(mobile ? 1 : 3);
    const widest = await cards.evaluateAll((nodes) =>
      Math.max(...nodes.map((node) => node.getBoundingClientRect().width)),
    );
    const viewport = page.viewportSize().width;
    expect(widest).toBeLessThanOrEqual(viewport);
  });

  test("about and the color picker fit on the screen", async ({ page }, information) => {
    const mobile = information.project.name.startsWith("mobile");
    await page.goto("/");
    const section = page.locator("#quem-somos");
    await section.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const settled = (node) => {
        const value = getComputedStyle(node).transform;
        return value === "none" || value === "matrix(1, 0, 0, 1, 0, 0)";
      };
      const block = document.querySelector("#quem-somos");
      const copy = document.querySelector(".about-copy");
      return block && copy && settled(block) && settled(copy);
    });
    const about = await page.locator("#quem-somos").evaluate(() => {
      const card = document.querySelector(".about-card").getBoundingClientRect();
      const photo = document.querySelector(".about-photo").getBoundingClientRect();
      const copy = document.querySelector(".about-copy").getBoundingClientRect();
      const badge = document.querySelector(".about-copy .pill").getBoundingClientRect();
      const last = document.querySelector(".about-copy p:last-child").getBoundingClientRect();
      return {
        photoLeft: photo.left,
        photoRight: photo.right,
        photoTop: photo.top,
        photoBottom: photo.bottom,
        photoWidth: photo.width,
        copyLeft: copy.left,
        copyTop: copy.top,
        copyRight: copy.right,
        cardLeft: card.left,
        cardRight: card.right,
        cardTop: card.top,
        cardBottom: card.bottom,
        cardWidth: card.width,
        badgeTop: badge.top,
        lastBottom: last.bottom,
      };
    });
    expect(about.copyRight).toBeLessThanOrEqual(page.viewportSize().width + 1);
    expect(about.photoLeft).toBeGreaterThanOrEqual(about.cardLeft - 1);
    expect(about.photoRight).toBeLessThanOrEqual(about.cardRight + 1);
    expect(about.photoTop).toBeGreaterThanOrEqual(about.cardTop - 1);
    expect(about.photoBottom).toBeLessThanOrEqual(about.cardBottom + 1);
    if (mobile) {
      expect(about.photoWidth).toBeLessThan(about.cardWidth * 0.7);
      expect(about.photoBottom - about.photoTop).toBeLessThanOrEqual(230);
      expect(about.copyTop).toBeGreaterThanOrEqual(about.photoBottom - 1);
    } else {
      expect(about.photoWidth).toBeGreaterThan(20 * 16 - 2);
      expect(about.photoWidth).toBeLessThan(20 * 16 + 2);
      expect(about.photoWidth).toBeLessThan(about.cardWidth * 0.34);
      expect(about.copyRight).toBeLessThanOrEqual(about.photoLeft + 1);
      expect(about.photoLeft).toBeGreaterThan(about.copyLeft);
      expect(Math.abs(about.photoTop - about.badgeTop)).toBeLessThanOrEqual(8);
      expect(Math.abs(about.photoBottom - about.lastBottom)).toBeLessThanOrEqual(8);
    }
    await page.goto("/catalogo.html");
    const swatch = page.locator("#kit-sacolinhas-meninas .catalog-swatch[aria-label='Verde']");
    const box = await swatch.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
    if (mobile) await swatch.tap();
    else await swatch.hover();
    await expect(page.locator("#kit-sacolinhas-meninas .product-thumb")).toHaveClass(/is-tinted/);
    await expect(page.locator("#kit-sacolinhas-meninas .catalog-tint")).toHaveCSS(
      "background-color",
      "rgb(47, 157, 106)",
    );
  });

  test("the quantities are 10, 25, 50, and 100", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/lousa-magica.html");
    const values = await page
      .locator(".product-detail [name=person-units]")
      .evaluateAll((nodes) => nodes.map((node) => node.value));
    expect(values).toEqual(["10", "25", "50", "100"]);
    await expect(page.locator(".product-detail [name=person-units]:checked")).toHaveValue("10");
    await page.locator(".product-detail .button-buy-whatsapp").click();
    const quantity = page.locator("#cart-panel .cart-quantity span");
    await expect(quantity).toHaveText("10");
    const inc = page.locator("#cart-panel .cart-quantity [data-action=inc]");
    const dec = page.locator("#cart-panel .cart-quantity [data-action=dec]");
    await inc.click();
    await expect(quantity).toHaveText("25");
    await inc.click();
    await expect(quantity).toHaveText("50");
    await inc.click();
    await expect(quantity).toHaveText("100");
    await inc.click();
    await expect(quantity).toHaveText("100");
    await dec.click();
    await expect(quantity).toHaveText("50");
  });

  test("the form fields have a visible gap", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/lousa-magica.html");
    const gaps = await page.locator(".product-detail .product-personal").evaluate((form) => {
      const boxes = [...form.children].map((node) => node.getBoundingClientRect());
      const rows = [];
      boxes.forEach((box) => {
        const row = rows.find((entry) => Math.abs(entry.top - box.top) < 4);
        if (row) row.bottom = Math.max(row.bottom, box.bottom);
        else rows.push({ top: box.top, bottom: box.bottom });
      });
      rows.sort((a, b) => a.top - b.top);
      return rows.slice(1).map((row, index) => row.top - rows[index].bottom);
    });
    expect(gaps.length).toBeGreaterThan(4);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(14);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(18);
  });

  test("the footer separates the brand and the text", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const place = await page.locator(".footer-inner").evaluate((inner) => {
      const style = getComputedStyle(inner);
      const brand = inner.querySelector(".brand-lockup").getBoundingClientRect();
      const note = inner.querySelector(".footer-note").getBoundingClientRect();
      const box = inner.getBoundingClientRect();
      return {
        justify: style.justifyContent,
        padRight: parseFloat(style.paddingRight),
        brandLeft: brand.left - box.left,
        noteRight: box.right - note.right,
        separated: note.left > brand.right + 8,
        cut: inner.scrollWidth - inner.clientWidth,
      };
    });
    expect(place.justify).toBe("space-between");
    expect(place.padRight).toBe(0);
    expect(place.brandLeft).toBeLessThanOrEqual(8);
    expect(place.noteRight).toBeLessThanOrEqual(8);
    expect(place.separated).toBeTruthy();
    expect(place.cut).toBeLessThanOrEqual(1);
  });

  test("the cart tab opens and closes at the edge", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const edge = page.locator("#cart-edge");
    await expect(edge).toBeVisible();
    await expect(edge.locator("svg")).toBeVisible();
    const closed = await edge.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return {
        right: window.innerWidth - box.right,
        mid: Math.abs(box.top + box.height / 2 - window.innerHeight / 2),
      };
    });
    expect(closed.right).toBeLessThanOrEqual(2);
    expect(closed.mid).toBeLessThanOrEqual(8);
    await edge.click();
    await expect(page.locator("#cart-panel")).toBeVisible();
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const tab = document.getElementById("cart-edge").getBoundingClientRect();
          const dialog = document.querySelector(".cart-dialog").getBoundingClientRect();
          return Math.abs(tab.right - dialog.left);
        }),
      )
      .toBeLessThanOrEqual(2);
    const mid = await page.evaluate(() => {
      const tab = document.getElementById("cart-edge").getBoundingClientRect();
      return Math.abs(tab.top + tab.height / 2 - window.innerHeight / 2);
    });
    expect(mid).toBeLessThanOrEqual(8);
    await edge.click();
    await expect(page.locator("#cart-panel")).toBeHidden();
  });

  test("the theme button shows light mode and dark mode", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const light = page.locator(".theme-label-light");
    const dark = page.locator(".theme-label-dark");
    await expect(light).toBeVisible();
    await expect(light).toHaveText("Modo claro");
    await expect(dark).toBeHidden();
    await page.locator("#theme-toggle").click();
    await expect(dark).toBeVisible();
    await expect(dark).toHaveText("Modo escuro");
    await expect(light).toBeHidden();
  });

  test("the slate text is a palette item dragged onto the board", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/#monte-seu-tema");
    const chip = page.locator(".sticker-text");
    const grid = page.locator("#sticker-grid");
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText("Escreva no quadro");
    const place = await page.evaluate(() => {
      const palette = document.querySelector("#sticker-grid").getBoundingClientRect();
      const box = document.querySelector(".sticker-text").getBoundingClientRect();
      const style = getComputedStyle(document.querySelector(".sticker-text"));
      return {
        below: box.top >= palette.bottom - 2,
        background: style.backgroundColor,
        borderStyle: style.borderTopStyle,
      };
    });
    expect(place.below).toBeTruthy();
    expect(place.borderStyle).toBe("dotted");
    expect(place.background).not.toBe("rgb(255, 255, 255)");
    await expect(
      page.locator("#monte-seu-tema input[type=text], #monte-seu-tema textarea"),
    ).toHaveCount(0);
    await chip.dragTo(page.locator(".composer-toolbar"));
    await expect(page.locator("#composer-stage .item-text")).toHaveCount(0);
    await page.locator("#composer-stage").click();
    await expect(page.locator("#composer-stage .item-text")).toHaveCount(0);
    await chip.dragTo(page.locator("#composer-stage"));
    await expect(page.locator("#composer-stage .item-text")).toHaveCount(1);
    expect(grid).toBeVisible();
  });

  test("steps 01 through 04 and the cart have animation", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const names = await page.evaluate(() => {
      const found = [];
      for (const sheet of document.styleSheets) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (rule.type === CSSRule.KEYFRAMES_RULE) found.push(rule.name);
        }
      }
      return found;
    });
    expect(names).toEqual(
      expect.arrayContaining([
        "processTravel",
        "pickCard",
        "penLine",
        "layerIn",
        "packItem",
        "cartIn",
      ]),
    );
    const running = await page
      .locator(".process-pick span")
      .first()
      .evaluate((node) => {
        return getComputedStyle(node).animationName;
      });
    expect(running).toBe("pickCard");
  });

  test("choosing a color animates and honors reduced motion", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/#monte-seu-tema");
    const dot = page.locator("#composer-color-row .color-dot").nth(1);
    await dot.click();
    await expect(dot).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(async () => dot.evaluate((node) => getComputedStyle(node).animationName))
      .toBe("colorSelect");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const quiet = page.locator("#composer-color-row .color-dot").nth(1);
    await quiet.click();
    await expect
      .poll(async () => quiet.evaluate((node) => getComputedStyle(node).animationName))
      .toBe("none");
  });

  test("a disabled button uses cursor not-allowed", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const cursor = await page
      .locator("#composer-undo")
      .evaluate((node) => getComputedStyle(node).cursor);
    expect(cursor).toBe("not-allowed");
  });

  test("the form has six themes with a centered icon", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/lousa-magica.html");
    const cards = page.locator(".product-detail .theme-choices .sticker");
    await expect(cards).toHaveCount(6);
    await expect(cards).toHaveText([
      "Jardim",
      "Princesa",
      "Safari",
      "Dinossauro",
      "Unicórnio",
      "Herói",
    ]);
    const centered = await cards.evaluateAll((nodes) =>
      nodes.map((card) => {
        const box = card.getBoundingClientRect();
        const image = card.querySelector("img").getBoundingClientRect();
        return Math.abs(image.left + image.width / 2 - (box.left + box.width / 2));
      }),
    );
    expect(Math.max(...centered)).toBeLessThanOrEqual(4);
    await cards.first().click();
    await expect(cards.first().locator("input")).toBeChecked();
  });

  test("the coupon and the freight react only after the field is used", async ({
    page,
  }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/lousa-magica.html");
    const coupon = page.locator(".product-detail .coupon-input");
    const apply = page.locator(".product-detail .coupon-apply");
    const cep = page.locator(".product-detail .freight input");
    const calc = page.locator(".product-detail .freight button[type=submit]");
    const result = page.locator(".product-detail .freight-result");
    await expect(apply).toBeDisabled();
    await expect(calc).toBeDisabled();
    await coupon.fill("errado");
    await expect(page.locator(".product-detail .coupon-status")).toHaveText("");
    await coupon.blur();
    await expect(page.locator(".product-detail .coupon-status")).toHaveText("Cupom inválido");
    await expect(coupon).toHaveClass(/is-shake/);
    await cep.fill("49010");
    await expect(result).toBeEmpty();
    await cep.blur();
    await expect(result).toHaveText("Digite o CEP com 8 números.");
    await expect(cep).toHaveClass(/is-shake/);
    const colors = await page.evaluate(() => {
      const couponNote = document.querySelector(".product-detail .coupon-status");
      const freightNote = document.querySelector(".product-detail .freight-result");
      return [getComputedStyle(couponNote).color, getComputedStyle(freightNote).color];
    });
    expect(colors[0]).toBe(colors[1]);
    await cep.fill("49010000");
    await expect(result).toBeEmpty();
    await expect(calc).toBeEnabled();
    await calc.click();
    await expect(result).toContainText("Estimativa para Sergipe");
  });

  test("scrolling down and back up does not hide revealed text", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const card = page.locator(".process-card").first();
    await expect
      .poll(async () => card.evaluate((node) => getComputedStyle(node).opacity))
      .toBe("1");
    await page.locator("main").evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    await page.locator("main").evaluate((node) => {
      node.scrollTop = 0;
    });
    await expect
      .poll(async () => card.evaluate((node) => getComputedStyle(node).opacity))
      .toBe("1");
  });

  test("a question changes on hover and focus", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/#faq");
    const item = page.locator(".faq-item").first();
    const summary = item.locator("summary");
    const resting = await item.evaluate((node) => getComputedStyle(node).transform);
    await item.hover();
    const hovered = await item.evaluate((node) => getComputedStyle(node).transform);
    expect(hovered).not.toBe(resting);
    await summary.focus();
    const focused = await item.evaluate((node) => getComputedStyle(node).backgroundColor);
    const plain = await page
      .locator(".faq-item")
      .nth(1)
      .evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(focused).not.toBe(plain);
  });

  test("the tooltip does not flicker at the target edge", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/");
    const host = page.locator(".footer-social a").first();
    await host.scrollIntoViewIfNeeded();
    const box = await host.boundingBox();
    let visible = false;
    let flips = 0;
    for (let x = Math.floor(box.x + 2); x < box.x + box.width - 2; x += 1) {
      await page.mouse.move(x, box.y + box.height / 2);
      const now = await page.locator(".fixed-tip.is-in").isVisible();
      if (now !== visible) {
        flips += 1;
        visible = now;
      }
    }
    expect(flips).toBeLessThanOrEqual(1);
    const events = await page.evaluate(() => {
      const tip = document.querySelector(".fixed-tip");
      const bubble = document.querySelector(".has-data-tip");
      return {
        tip: tip ? getComputedStyle(tip).pointerEvents : "",
        bubble: bubble ? getComputedStyle(bubble, "::after").pointerEvents : "",
      };
    });
    expect(events.tip).toBe("none");
    expect(events.bubble).toBe("none");
  });

  test("navigation between pages keeps the cart and the theme", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    await page.locator("#theme-toggle").click();
    await page.locator(".product-detail .button-buy-whatsapp").click();
    await expect(page.locator("#cart-count")).toHaveText("1");
    await page.locator(".product-back").click();
    await page.waitForURL(/catalogo/);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("#cart-count")).toHaveText("1");
    const loads = await page.evaluate(() => performance.getEntriesByType("navigation").length);
    expect(loads).toBe(1);
  });

  test("clicking a color starts the animation", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/#monte-seu-tema");
    const dot = page.locator("#composer-color-row .color-dot").nth(1);
    await dot.click();
    await expect
      .poll(async () =>
        dot.evaluate((node) => node.getAnimations().map((animation) => animation.animationName)),
      )
      .toContain("colorSelect");
    await dot.locator("xpath=following-sibling::button").first().click();
    await expect
      .poll(async () =>
        page
          .locator("#composer-color-row .color-dot")
          .nth(2)
          .evaluate((node) =>
            node.getAnimations().some((animation) => animation.animationName === "colorSelect"),
          ),
      )
      .toBe(true);
  });

  test("the catalog opens the kit with the chosen gender", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/catalogo");
    await page.locator("a[href*='kit-festa-luxo-meninas.html?genero=meninas']").first().click();
    await expect(page.locator("[name=person-gender][value='Menina']")).toBeChecked();
  });

  test("a kit without a gender in the url keeps the default", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/kit-festa-aventura-meninos.html");
    await expect(page).not.toHaveURL(/genero=/);
    await expect(page.locator("[name=person-gender][value='Menina']")).not.toBeChecked();
  });

  test("a direct link with genero preselects the gender", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/kit-festa-aventura-meninos.html?genero=meninas");
    await expect(page.locator("[name=person-gender][value='Menina']")).toBeChecked();
  });

  test("the name and the age stay on one line", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    const place = () =>
      page.evaluate(() => {
        const name = document
          .querySelector("[name=person-name]")
          .closest("label")
          .getBoundingClientRect();
        const age = document
          .querySelector("[name=person-age]")
          .closest("label")
          .getBoundingClientRect();
        return { ageLeft: age.left, ageTop: age.top, nameRight: name.right, nameTop: name.top };
      });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/produtos/tubete.html");
    let box = await place();
    expect(Math.abs(box.nameTop - box.ageTop)).toBeLessThan(2);
    expect(box.ageLeft).toBeGreaterThan(box.nameRight - 1);
    await page.setViewportSize({ width: 390, height: 844 });
    box = await place();
    expect(Math.abs(box.nameTop - box.ageTop)).toBeLessThan(2);
    expect(box.ageLeft).toBeGreaterThan(box.nameRight - 1);
  });

  test("clearing the cart shows a toast with undo", async ({ page }, information) => {
    test.skip(information.project.name !== "desktop-light", "runs once");
    await page.goto("/produtos/kit-sacolinhas-meninas.html");
    const buy = page.locator(".product-detail .button-buy-whatsapp");
    await buy.click();
    await buy.click();
    await expect(page.locator("#cart-count")).toHaveText("2");
    await page.locator("#cart-clear").click();
    const toast = page.locator("#cart-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toHaveAttribute("role", "status");
    await expect(toast).toHaveAttribute("aria-live", "polite");
    await expect(toast).toContainText("Carrinho limpo");
    await expect(page.locator("#cart-clear")).toHaveText("Esvaziar");
    await page.locator("#cart-toast-undo").click();
    await expect(page.locator("#cart-count")).toHaveText("2");
    await page.locator("#cart-clear").click();
    await expect(toast).toBeVisible();
    await page.waitForTimeout(5200);
    await expect(toast).toBeHidden();
    await expect(page.locator("#cart-count")).toHaveText("0");
  });
});
