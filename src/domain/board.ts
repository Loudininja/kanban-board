export type Tag = 'design' | 'code' | 'content' | 'test';

export interface ChecklistItem {
  text: string;
  done: boolean;
}

export interface Card {
  id: number;
  title: string;
  tag: Tag;
  assignee: number;
  checklist: ChecklistItem[];
}

export interface ColumnDefinition {
  name: string;
  limit: number | null;
}

export interface CardPosition {
  column: number;
  index: number;
}

export type Board = readonly (readonly Card[])[];
export type CardDraft = Omit<Card, 'id'>;

export const TAGS: readonly Tag[] = ['design', 'code', 'content', 'test'];

export const COLUMNS: readonly ColumnDefinition[] = [
  { name: 'To do', limit: null },
  { name: 'In progress', limit: 3 },
  { name: 'In review', limit: 2 },
  { name: 'Done', limit: null },
];

export const DONE_COLUMN = COLUMNS.length - 1;

export function findCard(board: Board, id: number): CardPosition | null {
  for (const [column, cards] of board.entries()) {
    const index = cards.findIndex((card) => card.id === id);
    if (index >= 0) return { column, index };
  }
  return null;
}

export function moveCard(board: Board, id: number, target: CardPosition): Board {
  const origin = findCard(board, id);
  if (!origin || !board[target.column]) return board;
  const card = board[origin.column][origin.index];
  const next = board.map((cards) => cards.filter((item) => item.id !== id));
  const index = Math.max(0, Math.min(target.index, next[target.column].length));
  next[target.column].splice(index, 0, card);
  return next;
}

export function addCard(
  board: Board,
  column: number,
  draft: CardDraft,
): { board: Board; id: number } {
  const id = Math.max(0, ...board.flat().map((card) => card.id)) + 1;
  return {
    id,
    board: board.map((cards, index) => (index === column ? [...cards, { id, ...draft }] : cards)),
  };
}

export function updateCard(board: Board, id: number, draft: CardDraft): Board {
  return board.map((cards) => cards.map((card) => (card.id === id ? { id, ...draft } : card)));
}

export function removeCard(board: Board, id: number): Board {
  return board.map((cards) => cards.filter((card) => card.id !== id));
}

export function isOverLimit(board: Board, column: number): boolean {
  const { limit } = COLUMNS[column];
  return limit !== null && board[column].length > limit;
}

export function wasCompleted(before: Board, after: Board, id: number): boolean {
  return (
    findCard(before, id)?.column !== DONE_COLUMN && findCard(after, id)?.column === DONE_COLUMN
  );
}

export function countDone(card: Card): number {
  return card.checklist.filter((item) => item.done).length;
}
