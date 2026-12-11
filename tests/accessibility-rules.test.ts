import { expect, test } from "vitest";
import type { RemoteStatusReader } from "#source/checks/accessibility-rules.ts";
import {
  accessibilitySourceProblems,
  documentProblems,
} from "#source/checks/accessibility-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";
import { writeTree } from "#tests/temporary-files.ts";

const FOUND_STATUS_CODE = 200;
const GONE_STATUS_CODE = 410;
const MISSING_STATUS_CODE = 404;
const OVERSIZED_PAGE_BYTES = 700_000;
const UNDESCRIBED_CONTROL_COUNT = 2;
const origin = "https://atelie.espacocriativo.workers.dev";
const readStatus: RemoteStatusReader = (url) => {
  if (url.endsWith("/missing")) {
    return Promise.resolve(MISSING_STATUS_CODE);
  }
  if (url.endsWith("/gone")) {
    return Promise.resolve(GONE_STATUS_CODE);
  }
  if (url.endsWith("/quiet")) {
    return Promise.resolve(null);
  }
  return Promise.resolve(FOUND_STATUS_CODE);
};

test("accepts described controls and the repository gates", () => {
  expect(accessibilitySourceProblems(repositoryRoot())).toEqual([]);
});

test("rejects a disabled control without a description and a missing gate", () => {
  const root = writeTree({
    "notes.txt": "disabled",
    "page.astro": [
      '<button type="button" disabled="">Save</button>',
      '<a aria-disabled="true" href="/">Go</a>',
      '<button type="button" aria-describedby="reason" aria-disabled="true">Wait</button>',
    ].join("\n"),
  });
  const problems = accessibilitySourceProblems(root);
  const undescribed = problems.filter((problem) => problem.includes("without aria-describedby"));
  expect(undescribed).toHaveLength(UNDESCRIBED_CONTROL_COUNT);
});

test("accepts a page with its own metadata, links, and sitemap", async () => {
  const root = writeTree({
    "assets/open-graph.png": "image",
    "index.html": pageHtml({
      canonical: `${origin}/`,
      description: "A long enough description for the example shop page that stays unique.",
      heading: "Example",
      image: `${origin}/assets/open-graph.png`,
      links: [
        "/",
        "/assets/open-graph.png",
        "#content",
        "mailto:studio@example.test",
        "https://example.test/studio",
      ],
      title: "Example shop title for the page",
    }),
    "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    "sitemap.xml": `<urlset><loc>${origin}/</loc></urlset>`,
  });
  await expect(documentProblems(root, readStatus)).resolves.toEqual([]);
});

test("rejects weak metadata, invented linked data, broken links, and a large page", async () => {
  const shared = "Shared shop title that is long enough";
  const description = "Shared description that is certainly long enough for the check.";
  const root = writeTree({
    "huge.html": `${pageHtml({
      canonical: `${origin}/huge`,
      description,
      heading: "Huge",
      image: `${origin}/assets/open-graph.png`,
      links: [],
      title: "Huge shop title for the oversized page",
    })}${"x".repeat(OVERSIZED_PAGE_BYTES)}`,
    "index.html": pageHtml({
      canonical: `${origin}/catalogo`,
      description,
      heading: "",
      image: "open-graph.png",
      links: [
        "/missing-page",
        "https://example.test/missing",
        "https://example.test/gone",
        "https://example.test/quiet",
        "assets/open-graph.png",
      ],
      title: shared,
    }),
    "other.html": `${pageHtml({
      canonical: `${origin}/other`,
      description,
      heading: "Other",
      image: `${origin}/assets/open-graph.png`,
      links: [],
      title: shared,
    })}<h1>Again</h1><img src="/assets/open-graph.png"><script type="application/ld+json">{"price":1}</script>`,
    "robots.txt": "User-agent: *\n",
    "sitemap.xml": `<urlset><loc>${origin}/extra</loc></urlset>`,
  });
  const problems = await documentProblems(root, readStatus);
  expect(
    problems.some(
      (problem) => problem.includes("needs a title") || problem.includes("share a title"),
    ),
  ).toBe(true);
  expect(problems.some((problem) => problem.includes("share a description"))).toBe(true);
  expect(
    problems.some((problem) => problem.includes("one h1") || problem.includes("must use lang")),
  ).toBe(true);
  expect(problems.some((problem) => problem.includes("canonical does not match"))).toBe(true);
  expect(problems.some((problem) => problem.includes("og:image"))).toBe(true);
  expect(problems.some((problem) => problem.includes("without alt"))).toBe(true);
  expect(problems.some((problem) => problem.includes("JSON-LD invents price"))).toBe(true);
  expect(problems.some((problem) => problem.includes("/missing-page"))).toBe(true);
  expect(problems.some((problem) => problem.includes("/missing is a broken link"))).toBe(true);
  expect(problems.some((problem) => problem.includes("/gone is a broken link"))).toBe(true);
  expect(problems.some((problem) => problem.includes("exceeds the page size budget"))).toBe(true);
  expect(problems.some((problem) => problem.includes("robots.txt"))).toBe(true);
  expect(problems.some((problem) => problem.includes("sitemap"))).toBe(true);
});

test("handles noindex pages with missing metadata without adding them to the sitemap", async () => {
  const root = writeTree({
    "campaign.html": [
      "<!doctype html>",
      '<html lang="en">',
      "<head>",
      '<meta name="robots" content="noindex">',
      "<title></title>",
      '<meta name="description" content="Short">',
      `<link rel="canonical" href="${origin}/different">`,
      '<meta property="og:image">',
      "</head>",
      '<body><img src="/missing.png"><a href="/missing">Missing</a></body>',
      "</html>",
    ].join(""),
    "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    "sitemap.xml": `<urlset><loc>${origin}/campaign</loc></urlset>`,
  });
  const problems = await documentProblems(root, readStatus);
  expect(problems.some((problem) => problem.includes("needs a title"))).toBe(true);
  expect(problems.some((problem) => problem.includes("needs a description"))).toBe(true);
  expect(problems.some((problem) => problem.includes("must have one h1"))).toBe(true);
  expect(problems.some((problem) => problem.includes("needs an absolute og:image"))).toBe(true);
  expect(problems.some((problem) => problem.includes("without alt"))).toBe(true);
  expect(problems.some((problem) => problem.includes("canonical does not match"))).toBe(false);
  expect(problems.some((problem) => problem.includes("sitemap is missing"))).toBe(false);
});

function pageHtml(page: PageFields): string {
  const links = page.links.map((href) => `<a href="${href}">Open</a>`).join("");
  const heading = page.heading.length === 0 ? "" : `<h1>${page.heading}</h1>`;
  return [
    "<!DOCTYPE html>",
    '<html lang="pt-BR">',
    "<head>",
    '<meta charset="utf-8">',
    `<title>${page.title}</title>`,
    `<meta name="description" content="${page.description}">`,
    `<link rel="canonical" href="${page.canonical}">`,
    `<meta property="og:description" content="${page.description}">`,
    `<meta property="og:image" content="${page.image}">`,
    `<meta property="og:title" content="${page.title}">`,
    `<meta property="og:url" content="${page.canonical}">`,
    "</head>",
    "<body>",
    "<main>",
    heading,
    '<img alt="" src="/assets/open-graph.png">',
    links,
    "</main>",
    "</body>",
    "</html>",
  ].join("");
}

type PageFields = {
  canonical: string;
  description: string;
  heading: string;
  image: string;
  links: readonly string[];
  title: string;
};
