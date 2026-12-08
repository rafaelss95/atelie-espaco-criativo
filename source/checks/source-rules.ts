import { readFileSync } from "node:fs";
import { abbreviationProblems } from "#source/checks/abbreviation-rules.ts";
import { accessibilitySourceProblems } from "#source/checks/accessibility-rules.ts";
import {
  blankLineAfterImportProblems,
  blankLineBetweenMemberProblems,
  blankLineInsideFunctionProblems,
  formatterBlankLineProblems,
} from "#source/checks/blank-line-rules.ts";
import { breakpointProblems } from "#source/checks/breakpoint-rules.ts";
import { cartMotionProblems } from "#source/checks/cart-motion-rules.ts";
import { catalogProblems } from "#source/checks/catalog-rules.ts";
import { classProblems } from "#source/checks/class-rules.ts";
import { colorTokenProblems } from "#source/checks/color-token-rules.ts";
import { controlFlowProblems } from "#source/checks/control-flow-rules.ts";
import { copyCompositionProblems } from "#source/checks/copy-composition-rules.ts";
import { copyKeyProblems } from "#source/checks/copy-key-rules.ts";
import {
  copyIconProblems,
  copyReferenceProblems,
  unreferencedCopyTextKeyProblems,
} from "#source/checks/copy-reference-rules.ts";
import {
  customPropertyOrderProblems,
  propertyOrderProblems,
} from "#source/checks/css-order-rules.ts";
import { cssProblems, missingKeyframeNames } from "#source/checks/css-rules.ts";
import { cssSpacingProblems, formatterCssProblems } from "#source/checks/css-spacing-rules.ts";
import { cssVariableProblems } from "#source/checks/css-variable-rules.ts";
import { cssDepthProblems, folderDepthProblems } from "#source/checks/depth-rules.ts";
import { disabledMarkupProblems } from "#source/checks/disabled-markup-rules.ts";
import { experienceProblems } from "#source/checks/experience-rules.ts";
import { feedbackProblems } from "#source/checks/feedback-rules.ts";
import { fileExtensionProblems } from "#source/checks/file-extension-rules.ts";
import {
  isAstroFile,
  isConventionScriptFile,
  isCssFile,
  isHtmlFile,
  isModuleImportFile,
  isOxfmtConfigFile,
  isPackageJsonFile,
  isTypeScriptSourceFile,
} from "#source/checks/file-kinds.ts";
import { filenameProblems } from "#source/checks/filename-rules.ts";
import { listFiles } from "#source/checks/files.ts";
import { globalProblems } from "#source/checks/global-rules.ts";
import { hrefProblems } from "#source/checks/href-rules.ts";
import { identifierProblems } from "#source/checks/identifier-rules.ts";
import { importCycleProblems, relativeImportProblems } from "#source/checks/import-rules.ts";
import { languageProblems } from "#source/checks/language-rules.ts";
import { layoutProblems } from "#source/checks/layout-rules.ts";
import { markupAttributeOrderProblems } from "#source/checks/markup-attribute-rules.ts";
import {
  astroFrontmatter,
  blankMarkupLineProblems,
  markupProblems,
  styleContents,
} from "#source/checks/markup-rules.ts";
import { nullComparisonProblems } from "#source/checks/null-comparison-rules.ts";
import { oxlintConfigProblems } from "#source/checks/oxlint-rules.ts";
import { playwrightProblems } from "#source/checks/playwright-rules.ts";
import { polarityProblems } from "#source/checks/polarity-rules.ts";
import { pricingProblems } from "#source/checks/pricing-rules.ts";
import { productIdentifierProblems } from "#source/checks/product-identifier-rules.ts";
import { productImageSourceProblems } from "#source/checks/product-image-rules.ts";
import { quantityNameProblems } from "#source/checks/quantity-rules.ts";
import { revealInteractionProblems } from "#source/checks/reveal-rules.ts";
import {
  scriptConventionProblems,
  siteStylesheetConventionProblems,
} from "#source/checks/script-conventions-pass.ts";
import { shopeeIconProblems, socialMarkupProblems } from "#source/checks/social-markup-rules.ts";
import { storeProblems } from "#source/checks/store-rules.ts";
import { svgMarkupProblems } from "#source/checks/svg-rules.ts";
import { typescriptProblems } from "#source/checks/typescript-rules.ts";
import { valueProblems } from "#source/checks/value-rules.ts";
import { whatsAppColorProblems } from "#source/checks/whatsapp-color-rules.ts";
import { workflowProblems } from "#source/checks/workflow-rules.ts";

export function checkSourceRules(root: string): readonly string[] {
  const problems: string[] = [];
  let css = "";
  problems.push(...accessibilitySourceProblems(root));
  problems.push(...importCycleProblems(root));
  problems.push(...nullComparisonProblems(root));
  problems.push(...fileExtensionProblems(root));
  problems.push(...disabledMarkupProblems(root));
  problems.push(...feedbackProblems(root));
  problems.push(...experienceProblems(root));
  problems.push(...filenameProblems(root));
  problems.push(...storeProblems(root));
  problems.push(...copyReferenceProblems(root));
  problems.push(...copyIconProblems(root));
  problems.push(...unreferencedCopyTextKeyProblems(root));
  problems.push(...copyCompositionProblems(root));
  problems.push(...colorTokenProblems(root));
  problems.push(...cssVariableProblems(root));
  problems.push(...siteStylesheetConventionProblems(root));
  problems.push(...identifierProblems(root));
  problems.push(...folderDepthProblems(root));
  problems.push(...catalogProblems(root));
  problems.push(...productImageSourceProblems(root));
  problems.push(...pricingProblems(root));
  problems.push(...shopeeIconProblems(root));
  problems.push(...socialMarkupProblems(root));
  problems.push(...whatsAppColorProblems(root));
  problems.push(...svgMarkupProblems(root));
  problems.push(...productIdentifierProblems(root));
  problems.push(...layoutProblems(root));
  for (const filePath of listFiles(root)) {
    const text = readFileSync(filePath, "utf8");
    if (isModuleImportFile(filePath)) {
      problems.push(...relativeImportProblems(filePath, text));
    }
    problems.push(...abbreviationProblems(filePath, text));
    problems.push(...blankLineAfterImportProblems(filePath, text));
    problems.push(...blankLineInsideFunctionProblems(filePath, text));
    if (isAstroFile(filePath)) {
      problems.push(...blankLineBetweenMemberProblems(filePath, text));
    } else if (isConventionScriptFile(filePath)) {
      problems.push(...scriptConventionProblems(filePath, text));
    }
    problems.push(...controlFlowProblems(filePath, text));
    problems.push(...hrefProblems(filePath, text));
    problems.push(...valueProblems(filePath, text));
    problems.push(...cartMotionProblems(filePath, text));
    problems.push(...classProblems(filePath, text));
    problems.push(...languageProblems(filePath, text));
    problems.push(...workflowProblems(filePath, text));
    problems.push(...globalProblems(filePath, text));
    if (!isConventionScriptFile(filePath)) {
      problems.push(...polarityProblems(filePath, text));
    }
    problems.push(...quantityNameProblems(filePath, text));
    problems.push(...oxlintConfigProblems(filePath, text));
    problems.push(...playwrightProblems(filePath, text));
    problems.push(...cssDepthProblems(filePath, text));
    if (isTypeScriptSourceFile(filePath)) {
      problems.push(...copyKeyProblems(filePath, text));
      problems.push(...typescriptProblems(filePath, text));
      continue;
    }
    if (isOxfmtConfigFile(filePath) || isPackageJsonFile(filePath)) {
      problems.push(...formatterCssProblems(filePath, text));
      problems.push(...formatterBlankLineProblems(filePath, text));
    }
    if (isCssFile(filePath)) {
      problems.push(...cssProblems(filePath, text));
      problems.push(...cssSpacingProblems(filePath, text));
      problems.push(...breakpointProblems(filePath, text));
      problems.push(...customPropertyOrderProblems(filePath, text));
      problems.push(...propertyOrderProblems(filePath, text));
      css += text;
      continue;
    }
    if (isHtmlFile(filePath)) {
      problems.push(...markupProblems(filePath, text));
      problems.push(...markupAttributeOrderProblems(filePath, text));
      problems.push(...blankMarkupLineProblems(filePath, text));
      continue;
    }
    if (isAstroFile(filePath)) {
      problems.push(...markupProblems(filePath, text));
      problems.push(...markupAttributeOrderProblems(filePath, text));
      problems.push(...blankMarkupLineProblems(filePath, text));
      problems.push(...typescriptProblems(filePath, astroFrontmatter(text)));
      for (const style of styleContents(text)) {
        problems.push(...cssProblems(filePath, style));
        problems.push(...cssSpacingProblems(filePath, style));
        css += style;
      }
    }
  }
  for (const name of missingKeyframeNames(css)) {
    problems.push(`CSS animation ${name} has no keyframes`);
  }
  problems.push(...revealInteractionProblems(css));
  return problems;
}
