import { useEffect, useMemo, useRef, useState } from "react";
import {
  generatePuzzle,
  getLineCells,
  cellsToString,
  cellsMatch,
  type Puzzle,
  type PlacedWord,
} from "./wordSearch";
import { THEMES, type Theme } from "./themes";

type FoundWord = {
  word: string;
  cells: { row: number; col: number }[];
  colorClass: string;
};

const GRID_SIZE = 12;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [puzzle, setPuzzle] = useState<Puzzle>(() =>
    generatePuzzle(THEMES[0].words, GRID_SIZE)
  );
  const [found, setFound] = useState<FoundWord[]>([]);
  const [dragStart, setDragStart] = useState<{ row: number; col: number } | null>(
    null
  );
  const [dragEnd, setDragEnd] = useState<{ row: number; col: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const isDark = theme.id === "space";

  // Timer
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Stop timer when complete
  const isComplete = found.length === puzzle.placedWords.length;
  useEffect(() => {
    if (isComplete) setRunning(false);
  }, [isComplete]);

  // Reset puzzle when theme changes
  function startNewPuzzle(t: Theme) {
    setTheme(t);
    setPuzzle(generatePuzzle(t.words, GRID_SIZE));
    setFound([]);
    setSeconds(0);
    setRunning(true);
    setDragStart(null);
    setDragEnd(null);
    setIsDragging(false);
  }

  function shufflePuzzle() {
    setPuzzle(generatePuzzle(theme.words, GRID_SIZE));
    setFound([]);
    setSeconds(0);
    setRunning(true);
  }

  // Current selection line of cells
  const selectionCells = useMemo(() => {
    if (!dragStart || !dragEnd) return null;
    return getLineCells(dragStart, dragEnd);
  }, [dragStart, dragEnd]);

  const selectionWord = useMemo(() => {
    if (!selectionCells) return "";
    return cellsToString(selectionCells, puzzle.grid);
  }, [selectionCells, puzzle.grid]);

  // Map of "row-col" -> color class for found cells
  const foundCellMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of found) {
      for (const c of f.cells) {
        map.set(`${c.row}-${c.col}`, f.colorClass);
      }
    }
    return map;
  }, [found]);

  const selectionSet = useMemo(() => {
    const set = new Set<string>();
    if (selectionCells) {
      for (const c of selectionCells) set.add(`${c.row}-${c.col}`);
    }
    return set;
  }, [selectionCells]);

  function tryCompleteSelection() {
    if (!selectionCells || selectionCells.length < 2) {
      setDragStart(null);
      setDragEnd(null);
      setIsDragging(false);
      return;
    }

    // Check if matches any unfound placed word
    const match = puzzle.placedWords.find((pw: PlacedWord) => {
      if (found.some((f) => f.word === pw.word)) return false;
      return cellsMatch(selectionCells, pw.cells);
    });

    if (match) {
      const colorClass =
        theme.foundColors[found.length % theme.foundColors.length];
      setFound((prev) => [
        ...prev,
        { word: match.word, cells: match.cells, colorClass },
      ]);
      setFlash(match.word);
      setTimeout(() => setFlash(null), 900);
    }

    setDragStart(null);
    setDragEnd(null);
    setIsDragging(false);
  }

  // Pointer handlers on the grid container, using data attributes on cells
  function getCellFromEvent(
    e: React.PointerEvent | PointerEvent
  ): { row: number; col: number } | null {
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    if (!target) return null;
    const cellEl = target.closest("[data-cell]") as HTMLElement | null;
    if (!cellEl) return null;
    const row = parseInt(cellEl.dataset.row || "", 10);
    const col = parseInt(cellEl.dataset.col || "", 10);
    if (isNaN(row) || isNaN(col)) return null;
    return { row, col };
  }

  function handlePointerDown(e: React.PointerEvent) {
    const cell = getCellFromEvent(e);
    if (!cell) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDragStart(cell);
    setDragEnd(cell);
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDragging) return;
    const cell = getCellFromEvent(e);
    if (!cell) return;
    if (!dragEnd || cell.row !== dragEnd.row || cell.col !== dragEnd.col) {
      setDragEnd(cell);
    }
  }

  function handlePointerUp() {
    if (isDragging) tryCompleteSelection();
  }

  const foundWordSet = new Set(found.map((f) => f.word));

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${theme.bg} transition-colors duration-500`}
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div
                className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} px-4 py-1.5 text-sm font-semibold text-white shadow-lg`}
              >
                <span className="text-lg">{theme.emoji}</span>
                <span>{theme.name} Theme</span>
              </div>
              <h1
                className={`mt-3 text-4xl sm:text-5xl font-black tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Word Search{" "}
                <span
                  className={`bg-gradient-to-r ${theme.gradient} bg-clip-text text-transparent`}
                >
                  Quest
                </span>
              </h1>
              <p
                className={`mt-2 text-sm sm:text-base ${
                  isDark ? "text-indigo-200" : "text-slate-600"
                }`}
              >
                Click & drag to select words in any direction — horizontal,
                vertical, or diagonal.
              </p>
            </div>

            {/* Timer + stats */}
            <div className="flex items-center gap-3">
              <div
                className={`rounded-2xl px-5 py-3 shadow-lg ${
                  isDark
                    ? "bg-white/10 backdrop-blur border border-white/20"
                    : "bg-white"
                }`}
              >
                <div
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isDark ? "text-indigo-200" : "text-slate-500"
                  }`}
                >
                  Time
                </div>
                <div
                  className={`text-2xl font-mono font-bold tabular-nums ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {formatTime(seconds)}
                </div>
              </div>
              <div
                className={`rounded-2xl px-5 py-3 shadow-lg ${
                  isDark
                    ? "bg-white/10 backdrop-blur border border-white/20"
                    : "bg-white"
                }`}
              >
                <div
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isDark ? "text-indigo-200" : "text-slate-500"
                  }`}
                >
                  Found
                </div>
                <div
                  className={`text-2xl font-bold tabular-nums ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {found.length}
                  <span
                    className={`text-base font-normal ${
                      isDark ? "text-indigo-300" : "text-slate-400"
                    }`}
                  >
                    {" "}
                    / {puzzle.placedWords.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Theme picker */}
          <div className="mt-6 flex flex-wrap gap-2">
            {THEMES.map((t) => {
              const active = t.id === theme.id;
              return (
                <button
                  key={t.id}
                  onClick={() => startNewPuzzle(t)}
                  className={`group flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? `bg-gradient-to-r ${t.gradient} text-white shadow-lg scale-105`
                      : isDark
                      ? "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                      : "bg-white text-slate-700 hover:bg-slate-50 shadow-sm border border-slate-200"
                  }`}
                >
                  <span className="text-base">{t.emoji}</span>
                  <span>{t.name}</span>
                </button>
              );
            })}
            <button
              onClick={shufflePuzzle}
              className={`ml-auto flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                isDark
                  ? "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                  : "bg-white text-slate-700 hover:bg-slate-50 shadow-sm border border-slate-200"
              }`}
              title="Generate a new puzzle with the same theme"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
                <path d="M3 21v-5h5" />
              </svg>
              New Puzzle
            </button>
          </div>
        </header>

        {/* Main game area */}
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Grid */}
          <div
            className={`relative rounded-3xl p-4 sm:p-6 shadow-2xl ${
              isDark
                ? "bg-white/5 backdrop-blur border border-white/10"
                : "bg-white"
            }`}
          >
            <div
              ref={gridRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="grid touch-none select-none"
              style={{
                gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                gap: "2px",
              }}
            >
              {puzzle.grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r}-${c}`;
                  const foundColor = foundCellMap.get(key);
                  const isSelected = selectionSet.has(key);
                  const isValidSelectionShape = selectionCells !== null;

                  return (
                    <div
                      key={key}
                      data-cell
                      data-row={r}
                      data-col={c}
                      className={`
                        aspect-square flex items-center justify-center rounded-md
                        text-sm sm:text-base md:text-lg font-bold
                        transition-colors duration-150
                        ${
                          foundColor
                            ? `${foundColor} ${isDark ? "text-white" : "text-slate-900"}`
                            : isSelected && isValidSelectionShape
                            ? `bg-gradient-to-br ${theme.gradient} text-white shadow-md scale-105`
                            : isSelected
                            ? "bg-red-200/50 text-slate-700"
                            : isDark
                            ? "bg-white/10 text-white hover:bg-white/20"
                            : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                        }
                        cursor-pointer
                      `}
                    >
                      {letter}
                    </div>
                  );
                })
              )}
            </div>

            {/* Current selection preview */}
            {selectionWord && selectionCells && (
              <div
                className={`mt-4 text-center font-mono text-lg font-bold tracking-widest ${
                  isDark ? "text-white" : "text-slate-700"
                }`}
              >
                {selectionWord}
              </div>
            )}

            {/* Flash notification */}
            {flash && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  className={`animate-bounce rounded-2xl bg-gradient-to-r ${theme.gradient} px-8 py-4 text-3xl font-black text-white shadow-2xl`}
                >
                  ✓ {flash}!
                </div>
              </div>
            )}

            {/* Complete overlay */}
            {isComplete && (
              <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/40 backdrop-blur-sm">
                <div className="rounded-2xl bg-white p-8 text-center shadow-2xl">
                  <div className="text-6xl">🎉</div>
                  <h2 className="mt-3 text-3xl font-black text-slate-900">
                    Puzzle Complete!
                  </h2>
                  <p className="mt-2 text-slate-600">
                    Solved in{" "}
                    <span className="font-mono font-bold">
                      {formatTime(seconds)}
                    </span>
                  </p>
                  <button
                    onClick={shufflePuzzle}
                    className={`mt-5 rounded-xl bg-gradient-to-r ${theme.gradient} px-6 py-3 text-sm font-bold text-white shadow-lg hover:shadow-xl transition-shadow`}
                  >
                    Play Another
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Word list */}
          <aside
            className={`rounded-3xl p-5 shadow-2xl h-fit ${
              isDark
                ? "bg-white/5 backdrop-blur border border-white/10"
                : "bg-white"
            }`}
          >
            <h2
              className={`text-sm font-bold uppercase tracking-wider mb-4 ${
                isDark ? "text-indigo-200" : "text-slate-500"
              }`}
            >
              Find these words
            </h2>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {puzzle.placedWords
                .slice()
                .sort((a, b) => a.word.localeCompare(b.word))
                .map((pw) => {
                  const isFound = foundWordSet.has(pw.word);
                  const foundEntry = found.find((f) => f.word === pw.word);
                  return (
                    <li
                      key={pw.word}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
                        isFound
                          ? `${foundEntry?.colorClass ?? ""} line-through ${
                              isDark ? "text-white/80" : "text-slate-600"
                            }`
                          : isDark
                          ? "bg-white/5 text-white"
                          : "bg-slate-50 text-slate-800"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                          isFound
                            ? "bg-white/40"
                            : isDark
                            ? "bg-white/10"
                            : "bg-white border border-slate-200"
                        }`}
                      >
                        {isFound ? "✓" : ""}
                      </span>
                      <span className="tracking-wide">{pw.word}</span>
                    </li>
                  );
                })}
            </ul>

            {/* Progress bar */}
            <div className="mt-5">
              <div
                className={`h-2 w-full overflow-hidden rounded-full ${
                  isDark ? "bg-white/10" : "bg-slate-100"
                }`}
              >
                <div
                  className={`h-full bg-gradient-to-r ${theme.gradient} transition-all duration-500`}
                  style={{
                    width: `${
                      (found.length / Math.max(puzzle.placedWords.length, 1)) *
                      100
                    }%`,
                  }}
                />
              </div>
              <div
                className={`mt-2 text-xs font-medium ${
                  isDark ? "text-indigo-200" : "text-slate-500"
                }`}
              >
                {Math.round(
                  (found.length / Math.max(puzzle.placedWords.length, 1)) * 100
                )}
                % complete
              </div>
            </div>
          </aside>
        </div>

        {/* Footer hint */}
        <footer
          className={`mt-8 text-center text-xs ${
            isDark ? "text-indigo-300/70" : "text-slate-400"
          }`}
        >
          Tip: Words can appear forwards, backwards, or diagonally in any direction.
        </footer>
      </div>
    </div>
  );
}
