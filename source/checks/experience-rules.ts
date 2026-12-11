import { existsSync, readFileSync } from "node:fs";
import { relative, join } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const EXPECTED_FEEDBACK_COUNT = 9;

function read(root: string, relativePath: string): string {
  return readFileSync(join(root, relativePath), "utf8");
}

export function experienceProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const sourceDirectory = join(root, "src");
  if (existsSync(sourceDirectory)) {
    for (const filePath of listFiles(sourceDirectory)) {
      if (isAstroFile(filePath) && /<img\b/gu.test(readFileSync(filePath, "utf8"))) {
        problems.push(`${relative(root, filePath)} must use Astro Image instead of img`);
      }
    }
  }
  const feedbackPath = join(root, "source/feedback-repository.ts");
  const copyPath = join(root, "source/copy.ts");
  if (!existsSync(feedbackPath) || !existsSync(copyPath)) {
    return problems;
  }
  const feedbackRepository = read(root, "source/feedback-repository.ts");
  const copy = read(root, "source/copy.ts");
  if (copy.includes("A Milene, de Aracaju")) {
    problems.push("feedback copy must not expose an awkward personal location aside");
  }
  const feedbackMigrationPath = join(root, "migrations/0003_create_store_data.sql");
  const feedbackMigration = existsSync(feedbackMigrationPath)
    ? readFileSync(feedbackMigrationPath, "utf8")
    : "";
  const feedbackMetaLines = feedbackMigration.match(/\('[^']+', '[A-Z]{2}', '[^']+'/gu) ?? [];
  if (/(?:testimonial|testimonials)/u.test(copy)) {
    problems.push("feedback naming must not use testimonial terminology");
  }
  if (
    feedbackMetaLines.length < EXPECTED_FEEDBACK_COUNT ||
    !feedbackMigration.includes("city TEXT NOT NULL") ||
    !feedbackMigration.includes("country_division TEXT NOT NULL") ||
    !feedbackRepository.includes("/api/feedbacks")
  ) {
    problems.push("feedback metadata must include the order quantity");
  }
  return problems;
}
