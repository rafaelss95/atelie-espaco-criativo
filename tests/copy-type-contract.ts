import type { formatCopyText } from "#source/copy.ts";

type IsAssignable<Source, Target> = [Source] extends [Target] ? true : false;
type AssertTrue<Value extends true> = Value;
type FormatCopyText = typeof formatCopyText;
type AdditionalCountParameters = { count: number; extra: string };
type CountParameters = { count: number };
type EmptyParameters = Record<never, never>;
type ValueParameters = { value: number };
type ExactCopyParameterContracts = [
  IsAssignable<FormatCopyText, (template: "{count}", parameters: CountParameters) => string>,
  IsAssignable<FormatCopyText, (template: "{count}", parameters: ValueParameters) => string>,
  IsAssignable<
    FormatCopyText,
    (template: "{count}", parameters: AdditionalCountParameters) => string
  >,
  IsAssignable<FormatCopyText, (template: "plain text", parameters: EmptyParameters) => string>,
  IsAssignable<
    FormatCopyText,
    (template: "plain text", parameters: AdditionalCountParameters) => string
  >,
];
type OnlyDeclaredCopyKeysAreAccepted = AssertTrue<
  Equal<ExactCopyParameterContracts, [true, false, false, true, false]>
>;
type Equal<Left, Right> =
  (<Value>() => Value extends Left ? "same" : "different") extends <Value>() => Value extends Right
    ? "same"
    : "different"
    ? true
    : false;

export type CopyTextParameterContract =
  | OnlyDeclaredCopyKeysAreAccepted
  | ExactCopyParameterContracts[number];
