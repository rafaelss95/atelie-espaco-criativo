import ts from "typescript";

const MISSING_NAME = 2304;
const SYNTAX_DIAGNOSTIC_LIMIT = 2000;
const USED_BEFORE_ASSIGNED = 2454;
const USED_BEFORE_DECLARATION = 2448;
const blockedCodes = new Set<number>([MISSING_NAME, USED_BEFORE_ASSIGNED, USED_BEFORE_DECLARATION]);

export function bindingProblems(fileName: string, text: string): readonly string[] {
  const options: ts.CompilerOptions = {
    allowImportingTsExtensions: true,
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.es2024.d.ts"],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: false,
    target: ts.ScriptTarget.ES2024,
  };
  const source = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const host = ts.createCompilerHost(options);
  const readSource = host.getSourceFile.bind(host);
  host.getSourceFile = (name, languageVersion, onError, shouldCreateNewSourceFile) => {
    if (name === fileName) {
      return source;
    }
    return readSource(name, languageVersion, onError, shouldCreateNewSourceFile);
  };
  const program = ts.createProgram([fileName], options, host);
  const diagnostics: ts.Diagnostic[] = [
    ...program.getSyntacticDiagnostics(source),
    ...program.getSemanticDiagnostics(source),
  ];
  return diagnostics
    .filter((diagnostic) => isBlocking(diagnostic.code))
    .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " "));
}

function isBlocking(code: number): boolean {
  return code < SYNTAX_DIAGNOSTIC_LIMIT || blockedCodes.has(code);
}
