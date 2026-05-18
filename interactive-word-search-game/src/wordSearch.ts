// Word search puzzle generation logic

export type Cell = {
  letter: string;
  row: number;
  col: number;
};

export type PlacedWord = {
  word: string;
  cells: { row: number; col: number }[];
};

export type Puzzle = {
  grid: string[][];
  size: number;
  placedWords: PlacedWord[];
};

// 8 directions: right, down, diag-down-right, diag-down-left, and their reverses
const DIRECTIONS = [
  { dr: 0, dc: 1 },   // right
  { dr: 1, dc: 0 },   // down
  { dr: 1, dc: 1 },   // diag down-right
  { dr: 1, dc: -1 },  // diag down-left
  { dr: 0, dc: -1 },  // left
  { dr: -1, dc: 0 },  // up
  { dr: -1, dc: -1 }, // diag up-left
  { dr: -1, dc: 1 },  // diag up-right
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function canPlace(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dr: number,
  dc: number,
  size: number
): boolean {
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    const existing = grid[r][c];
    if (existing !== "" && existing !== word[i]) return false;
  }
  return true;
}

function placeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dr: number,
  dc: number
): { row: number; col: number }[] {
  const cells: { row: number; col: number }[] = [];
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    grid[r][c] = word[i];
    cells.push({ row: r, col: c });
  }
  return cells;
}

export function generatePuzzle(words: string[], size: number = 12): Puzzle {
  const cleanedWords = words
    .map((w) => w.toUpperCase().replace(/[^A-Z]/g, ""))
    .filter((w) => w.length > 1 && w.length <= size)
    .sort((a, b) => b.length - a.length); // place longest first

  const grid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );

  const placedWords: PlacedWord[] = [];

  for (const word of cleanedWords) {
    let placed = false;
    const directions = shuffle(DIRECTIONS);

    // Try many random positions
    for (let attempt = 0; attempt < 200 && !placed; attempt++) {
      const dir = directions[attempt % directions.length];
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);
      if (canPlace(grid, word, row, col, dir.dr, dir.dc, size)) {
        const cells = placeWord(grid, word, row, col, dir.dr, dir.dc);
        placedWords.push({ word, cells });
        placed = true;
      }
    }
  }

  // Fill empty cells with random letters
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === "") {
        grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }

  return { grid, size, placedWords };
}

// Given a start and end cell, return the line of cells between them
// (only if they form a straight line: horizontal, vertical, or diagonal)
export function getLineCells(
  start: { row: number; col: number },
  end: { row: number; col: number }
): { row: number; col: number }[] | null {
  const dr = end.row - start.row;
  const dc = end.col - start.col;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);

  // Must be horizontal, vertical, or perfect diagonal
  if (!(dr === 0 || dc === 0 || adr === adc)) return null;

  const length = Math.max(adr, adc) + 1;
  const stepR = dr === 0 ? 0 : dr / adr;
  const stepC = dc === 0 ? 0 : dc / adc;

  const cells: { row: number; col: number }[] = [];
  for (let i = 0; i < length; i++) {
    cells.push({
      row: start.row + stepR * i,
      col: start.col + stepC * i,
    });
  }
  return cells;
}

export function cellsToString(
  cells: { row: number; col: number }[],
  grid: string[][]
): string {
  return cells.map((c) => grid[c.row][c.col]).join("");
}

export function cellsMatch(
  a: { row: number; col: number }[],
  b: { row: number; col: number }[]
): boolean {
  if (a.length !== b.length) return false;
  // Check forward
  const forward = a.every((c, i) => c.row === b[i].row && c.col === b[i].col);
  if (forward) return true;
  // Check reverse
  return a.every(
    (c, i) => c.row === b[b.length - 1 - i].row && c.col === b[b.length - 1 - i].col
  );
}
