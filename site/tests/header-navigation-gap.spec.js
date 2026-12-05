const { test, expect } = require("@playwright/test");
const CENTER_TOLERANCE_IN_PIXELS = 2;
const DESKTOP_NAVIGATION_WIDTH_IN_PIXELS = 1280;
const MINIMUM_NAVIGATION_ITEM_GAP_IN_PIXELS = 24;
const MINIMUM_NAVIGATION_SIDE_GAP_IN_PIXELS = 16;
const LAPTOP_WIDTH_IN_PIXELS = 1024;
const MEDIUM_LAPTOP_WIDTH_IN_PIXELS = 1180;
const PICTURED_DESKTOP_WIDTH_IN_PIXELS = 1440;
const WIDE_DESKTOP_WIDTH_IN_PIXELS = 1680;
const EXTRA_WIDE_DESKTOP_WIDTH_IN_PIXELS = 1920;
const NAVIGATION_GAP_WIDTHS_IN_PIXELS = [
  DESKTOP_NAVIGATION_WIDTH_IN_PIXELS,
  PICTURED_DESKTOP_WIDTH_IN_PIXELS,
  WIDE_DESKTOP_WIDTH_IN_PIXELS,
  EXTRA_WIDE_DESKTOP_WIDTH_IN_PIXELS,
];
const OVERLAP_TOLERANCE_IN_PIXELS = 0.5;
const OVERLAP_WIDTHS_IN_PIXELS = [
  LAPTOP_WIDTH_IN_PIXELS,
  MEDIUM_LAPTOP_WIDTH_IN_PIXELS,
  DESKTOP_NAVIGATION_WIDTH_IN_PIXELS,
  PICTURED_DESKTOP_WIDTH_IN_PIXELS,
];
const PAGE_PATHS = ["/", "/catalogo.html"];
const THEME_MODES = ["dark", "light"];
const VIEWPORT_HEIGHT_IN_PIXELS = 800;
const CENTER_DIVISOR = 2;
const HORIZONTAL_OVERFLOW_TOLERANCE_IN_PIXELS = 1;
const UNDERLINE_WIDTH_TOLERANCE_IN_PIXELS = 1;

async function openPage(page, path, mode, width) {
  await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
  await page.addInitScript((theme) => {
    localStorage.setItem("atelie-theme", theme);
  }, mode);
  await page.goto(path);
}

async function readHeaderLayout(page) {
  return page.evaluate(
    ({ centerDivisor, overlapTolerance }) => {
      const isVisible = (element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          rect.width > 0 &&
          rect.height > 0
        );
      };
      const toBox = (element) => {
        const rect = element.getBoundingClientRect();
        return {
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          top: rect.top,
        };
      };
      const navigation = document.querySelector(".header .site-navigation");
      const navigationInline =
        isVisible(navigation) && getComputedStyle(navigation).position !== "absolute";
      const links = [...navigation.querySelectorAll("a")].filter(isVisible);
      const linkBoxes = links.map(toBox);
      const itemGaps = linkBoxes.slice(1).map((box, index) => box.left - linkBoxes[index].right);
      const linkTops = new Set(linkBoxes.map((box) => Math.round(box.top)));
      const lockup = document.querySelector(".header .brand-lockup");
      const rightControls = [
        ...document.querySelectorAll(".header .menu-toggle, .header .header-actions > *"),
      ].filter(isVisible);
      const navigationBox = toBox(navigation);
      const boxes = [
        { box: toBox(lockup), name: "lockup" },
        ...rightControls.map((element) => ({
          box: toBox(element),
          name: element.getAttribute("aria-label") ?? element.className,
        })),
      ];
      if (navigationInline) {
        links.forEach((link, index) => {
          boxes.push({ box: linkBoxes[index], name: link.textContent.trim() });
        });
      }
      const overlaps = [];
      for (let first = 0; first < boxes.length; first += 1) {
        for (let second = first + 1; second < boxes.length; second += 1) {
          const a = boxes[first].box;
          const b = boxes[second].box;
          const horizontal = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const vertical = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (horizontal > overlapTolerance && vertical > overlapTolerance) {
            overlaps.push(`${boxes[first].name} / ${boxes[second].name}`);
          }
        }
      }
      const underlineOffsets = links
        .filter((link) => link.hasAttribute("data-active"))
        .map((link) => {
          const after = getComputedStyle(link, "::after");
          return {
            left: Number.parseFloat(after.left),
            widthDelta: Math.abs(
              Number.parseFloat(after.width) - link.getBoundingClientRect().width,
            ),
          };
        });
      return {
        centerOffset: navigationInline
          ? (navigationBox.left + navigationBox.right) / centerDivisor -
            window.innerWidth / centerDivisor
          : 0,
        horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth,
        itemGaps,
        leftSideGap: navigationInline
          ? navigationBox.left - lockup.getBoundingClientRect().right
          : null,
        navigationInline,
        oneLine: linkTops.size <= 1,
        overlaps,
        rightSideGap: navigationInline
          ? Math.min(...rightControls.map((element) => element.getBoundingClientRect().left)) -
            navigationBox.right
          : null,
        underlineOffsets,
      };
    },
    { centerDivisor: CENTER_DIVISOR, overlapTolerance: OVERLAP_TOLERANCE_IN_PIXELS },
  );
}

for (const path of PAGE_PATHS) {
  for (const mode of THEME_MODES) {
    test(`header navigation item gap is at least 24px from 1280 on ${path} in ${mode} mode`, async ({
      page,
    }) => {
      for (const width of NAVIGATION_GAP_WIDTHS_IN_PIXELS) {
        await openPage(page, path, mode, width);
        const layout = await readHeaderLayout(page);
        const label = `${path} ${mode} ${width}`;
        expect(layout.navigationInline, label).toBe(true);
        expect(layout.oneLine, label).toBe(true);
        expect(layout.itemGaps.length, label).toBeGreaterThan(0);
        for (const gap of layout.itemGaps) {
          expect(gap, label).toBeGreaterThanOrEqual(
            MINIMUM_NAVIGATION_ITEM_GAP_IN_PIXELS - OVERLAP_TOLERANCE_IN_PIXELS,
          );
        }
        if (width === DESKTOP_NAVIGATION_WIDTH_IN_PIXELS) {
          expect(Math.abs(layout.centerOffset), label).toBeLessThanOrEqual(
            CENTER_TOLERANCE_IN_PIXELS,
          );
        }
      }
    });

    test(`header navigation does not overlap the lockup or controls on ${path} in ${mode} mode`, async ({
      page,
    }) => {
      for (const width of OVERLAP_WIDTHS_IN_PIXELS) {
        await openPage(page, path, mode, width);
        const layout = await readHeaderLayout(page);
        const label = `${path} ${mode} ${width}`;
        expect(layout.overlaps, label).toEqual([]);
        expect(layout.horizontalOverflow, label).toBeLessThanOrEqual(
          HORIZONTAL_OVERFLOW_TOLERANCE_IN_PIXELS,
        );
        if (layout.navigationInline) {
          expect(layout.oneLine, label).toBe(true);
          expect(Math.abs(layout.centerOffset), label).toBeLessThanOrEqual(
            CENTER_TOLERANCE_IN_PIXELS,
          );
          expect(layout.leftSideGap, label).toBeGreaterThanOrEqual(
            MINIMUM_NAVIGATION_SIDE_GAP_IN_PIXELS,
          );
          expect(layout.rightSideGap, label).toBeGreaterThanOrEqual(
            MINIMUM_NAVIGATION_SIDE_GAP_IN_PIXELS,
          );
        }
        for (const underline of layout.underlineOffsets) {
          expect(underline.left, label).toBe(0);
          expect(underline.widthDelta, label).toBeLessThanOrEqual(
            UNDERLINE_WIDTH_TOLERANCE_IN_PIXELS,
          );
        }
      }
    });
  }
}
