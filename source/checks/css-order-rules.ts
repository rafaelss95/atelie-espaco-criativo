const commentMarkLength = 2;

type Piece = {
  custom: boolean;
  text: string;
};

export function customPropertyOrderProblems(filePath: string, text: string): readonly string[] {
  if (!filePath.endsWith(".css")) {
    return [];
  }
  if (sortCustomProperties(text) === text) {
    return [];
  }
  return [`${filePath} custom properties are not alphabetical`];
}

export function sortCustomProperties(text: string): string {
  return scan(text, 0, text.length);
}

function scan(text: string, start: number, end: number): string {
  const pieces: Piece[] = [];
  let cursor = start;
  while (cursor < end) {
    const gapStart = cursor;
    cursor = skipGap(text, cursor, end);
    if (cursor >= end) {
      pieces.push({ custom: false, text: text.slice(gapStart, cursor) });
      break;
    }
    const stop = readUntilBraceOrSemicolon(text, cursor, end);
    if (text.charAt(stop) === "{") {
      const close = matchingBrace(text, stop);
      const inner = scan(text, stop + 1, close);
      pieces.push({
        custom: false,
        text: `${text.slice(gapStart, stop + 1)}${inner}}`,
      });
      cursor = close + 1;
      continue;
    }
    const declarationEnd = text.charAt(stop) === ";" ? stop + 1 : stop;
    pieces.push({ custom: false, text: text.slice(gapStart, cursor) });
    const declaration = text.slice(cursor, declarationEnd);
    pieces.push({ custom: propertyName(declaration).startsWith("--"), text: declaration });
    cursor = declarationEnd;
  }
  const customPieces = pieces.filter((piece) => piece.custom).map((piece) => piece.text);
  const sorted = [...customPieces].sort((left, right) => {
    const leftName = propertyName(left);
    const rightName = propertyName(right);
    if (leftName < rightName) {
      return -1;
    }
    if (leftName > rightName) {
      return 1;
    }
    return 0;
  });
  let order = 0;
  return pieces
    .map((piece) => {
      if (!piece.custom) {
        return piece.text;
      }
      const next = sorted[order] ?? piece.text;
      order += 1;
      return next;
    })
    .join("");
}

function propertyName(declaration: string): string {
  const match = /^\s*(--[A-Za-z0-9_-]+)\s*:/u.exec(declaration);
  if (match === null || match[1] === undefined) {
    return "";
  }
  return match[1];
}

function matchingBrace(text: string, open: number): number {
  let depth = 0;
  let cursor = open;
  let quote = "";
  while (cursor < text.length) {
    const character = text.charAt(cursor);
    if (quote.length > 0) {
      if (character === "\\") {
        cursor += commentMarkLength;
        continue;
      }
      if (character === quote) {
        quote = "";
      }
      cursor += 1;
      continue;
    }
    if (text.startsWith("/*", cursor)) {
      const end = text.indexOf("*/", cursor + commentMarkLength);
      cursor = end === -1 ? text.length : end + commentMarkLength;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      cursor += 1;
      continue;
    }
    switch (character) {
      case "{": {
        depth += 1;
        break;
      }
      case "}": {
        depth -= 1;
        if (depth === 0) {
          return cursor;
        }
        break;
      }
    }
    cursor += 1;
  }
  return text.length - 1;
}

function readUntilBraceOrSemicolon(text: string, index: number, end: number): number {
  let cursor = index;
  let quote = "";
  let depth = 0;
  while (cursor < end) {
    const character = text.charAt(cursor);
    if (quote.length > 0) {
      if (character === "\\") {
        cursor += commentMarkLength;
        continue;
      }
      if (character === quote) {
        quote = "";
      }
      cursor += 1;
      continue;
    }
    if (text.startsWith("/*", cursor)) {
      const commentEnd = text.indexOf("*/", cursor + commentMarkLength);
      cursor = commentEnd === -1 ? end : commentEnd + commentMarkLength;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      cursor += 1;
      continue;
    }
    if (character === "(") {
      depth += 1;
    } else if (character === ")") {
      depth -= 1;
    } else if (depth === 0 && (character === "{" || character === ";" || character === "}")) {
      return cursor;
    }
    cursor += 1;
  }
  return cursor;
}

function skipGap(text: string, index: number, end: number): number {
  let cursor = index;
  while (cursor < end) {
    const character = text.charAt(cursor);
    if (character === " " || character === "\n" || character === "\t" || character === "\r") {
      cursor += 1;
      continue;
    }
    if (text.startsWith("/*", cursor)) {
      const commentEnd = text.indexOf("*/", cursor + commentMarkLength);
      cursor = commentEnd === -1 ? end : commentEnd + commentMarkLength;
      continue;
    }
    break;
  }
  return cursor;
}
