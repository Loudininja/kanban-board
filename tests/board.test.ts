import { describe, expect, it } from 'vitest';
import {
  addCard,
  countDone,
  findCard,
  isOverLimit,
  moveCard,
  removeCard,
  updateCard,
  wasCompleted,
  type Board,
} from '../src/domain/board';
import { createSeed } from '../src/domain/seed';
import { parseBoard } from '../src/storage';

const ids = (board: Board) => board.map((cards) => cards.map((card) => card.id));

describe('moveCard', () => {
  it('moves a card to another column at the given position', () => {
    expect(ids(moveCard(createSeed(), 7, { column: 3, index: 0 }))).toEqual([
      [1, 2, 3, 4],
      [5, 6],
      [],
      [7, 8],
    ]);
  });

  it('reorders a card inside its column', () => {
    expect(ids(moveCard(createSeed(), 1, { column: 0, index: 2 }))[0]).toEqual([2, 3, 1, 4]);
  });

  it('clamps positions that are out of range', () => {
    expect(ids(moveCard(createSeed(), 1, { column: 1, index: 99 }))[1]).toEqual([5, 6, 1]);
    expect(ids(moveCard(createSeed(), 1, { column: 1, index: -5 }))[1]).toEqual([1, 5, 6]);
  });

  it('ignores unknown cards and columns', () => {
    const board = createSeed();
    expect(moveCard(board, 99, { column: 1, index: 0 })).toBe(board);
    expect(moveCard(board, 1, { column: 9, index: 0 })).toBe(board);
  });

  it('does not change the original board', () => {
    const board = createSeed();
    moveCard(board, 1, { column: 3, index: 0 });
    expect(ids(board)).toEqual(ids(createSeed()));
  });
});

describe('cards', () => {
  const draft = { title: 'New', tag: 'code', assignee: 0, checklist: [] } as const;

  it('adds a card with the next id', () => {
    const { board, id } = addCard(createSeed(), 2, { ...draft, checklist: [] });
    expect(id).toBe(9);
    expect(findCard(board, 9)).toEqual({ column: 2, index: 1 });
  });

  it('starts ids at one on an empty board', () => {
    expect(addCard([[], [], [], []], 0, { ...draft, checklist: [] }).id).toBe(1);
  });

  it('updates and removes a card', () => {
    const updated = updateCard(createSeed(), 2, { ...draft, checklist: [] });
    expect(updated[0][1].title).toBe('New');
    expect(findCard(removeCard(updated, 2), 2)).toBeNull();
  });

  it('counts finished checklist items', () => {
    expect(countDone(createSeed()[1][1])).toBe(2);
  });
});

describe('column rules', () => {
  it('flags a column only after its limit is exceeded', () => {
    const atLimit = moveCard(createSeed(), 1, { column: 2, index: 0 });
    expect(isOverLimit(atLimit, 2)).toBe(false);
    expect(isOverLimit(moveCard(atLimit, 2, { column: 2, index: 0 }), 2)).toBe(true);
  });

  it('never flags a column without a limit', () => {
    expect(isOverLimit(createSeed(), 0)).toBe(false);
  });

  it('detects completion only when a card enters the last column', () => {
    const before = createSeed();
    const after = moveCard(before, 7, { column: 3, index: 0 });
    expect(wasCompleted(before, after, 7)).toBe(true);
    expect(wasCompleted(after, moveCard(after, 7, { column: 3, index: 1 }), 7)).toBe(false);
  });
});

describe('parseBoard', () => {
  it('restores a saved board', () => {
    expect(parseBoard(JSON.stringify(createSeed()))).toEqual(createSeed());
  });

  it.each([null, '', 'not json', '{}', '[[],[]]', '[[1],[],[],[]]', '[[null],[],[],[]]'])(
    'rejects invalid data: %s',
    (raw) => expect(parseBoard(raw)).toBeNull(),
  );
});
