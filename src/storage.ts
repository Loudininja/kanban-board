import { COLUMNS, type Board } from './domain/board';
import { createSeed } from './domain/seed';

const KEY = 'kanban-board';

export function parseBoard(raw: string | null): Board | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    const valid =
      Array.isArray(value) &&
      value.length === COLUMNS.length &&
      value.every(
        (cards) =>
          Array.isArray(cards) &&
          cards.every((card) => typeof card?.id === 'number' && Array.isArray(card.checklist)),
      );
    return valid ? (value as Board) : null;
  } catch {
    return null;
  }
}

export function loadBoard(): Board {
  try {
    return parseBoard(localStorage.getItem(KEY)) ?? createSeed();
  } catch {
    return createSeed();
  }
}

export function saveBoard(board: Board): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(board));
  } catch (error) {
    console.warn('The board could not be saved in this browser.', error);
  }
}
