import type { CardPosition } from '../domain/board';
import { $$ } from './dom';

interface KeyboardOptions {
  locate(id: number): CardPosition | null;
  onOpen(id: number): void;
  onMove(id: number, target: CardPosition): void;
}

const DIRECTIONS: Record<string, [column: number, row: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function enableKeyboard(
  board: HTMLElement,
  { locate, onOpen, onMove }: KeyboardOptions,
): void {
  board.addEventListener('keydown', (event) => {
    const card = (event.target as Element).closest<HTMLElement>('.card');
    if (!card) return;
    const id = Number(card.dataset.id);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      return onOpen(id);
    }
    const direction = DIRECTIONS[event.key];
    const position = locate(id);
    if (!direction || !position) return;
    event.preventDefault();

    const [dx, dy] = direction;
    const column = position.column + dx;
    if (event.shiftKey) {
      return onMove(id, { column, index: Math.max(0, position.index + dy) });
    }
    const cards = $$(`.column[data-column="${column}"] .card:not(.is-filtered)`);
    const next = dx
      ? cards[Math.min(position.index, cards.length - 1)]
      : cards[cards.indexOf(card) + dy];
    next?.focus();
  });
}
