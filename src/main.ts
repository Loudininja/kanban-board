import './styles.css';
import {
  COLUMNS,
  addCard,
  findCard,
  isOverLimit,
  moveCard,
  removeCard,
  updateCard,
  wasCompleted,
  type Board,
  type CardPosition,
} from './domain/board';
import { createSeed } from './domain/seed';
import { loadBoard, saveBoard } from './storage';
import { celebrate } from './ui/confetti';
import { $ } from './ui/dom';
import { enableDrag } from './ui/drag';
import { createEditor } from './ui/editor';
import { enableKeyboard } from './ui/keyboard';
import { cardSelector, renderBoard, renderPeople } from './ui/render';

const boardElement = $('#board');
let board = loadBoard();
let person: number | null = null;

function commit(next: Board): void {
  board = next;
  saveBoard(board);
  renderBoard(board, person);
}

function move(id: number, target: CardPosition): void {
  if (!COLUMNS[target.column]) return;
  const before = board;
  commit(moveCard(board, id, target));
  const position = findCard(board, id);
  if (!position) return;
  const warning = isOverLimit(board, position.column) ? '. Column limit exceeded' : '';
  $('#status').textContent =
    `${board[position.column][position.index].title}: ${COLUMNS[position.column].name}, position ${position.index + 1}${warning}`;
  if (wasCompleted(before, board, id)) celebrate($(cardSelector(id)).getBoundingClientRect());
}

function selectPerson(next: number | null): void {
  person = next;
  renderPeople(person);
  renderBoard(board, person);
}

const editor = createEditor({
  onDelete: (id) => commit(removeCard(board, id)),
  onSave({ id, column, draft }) {
    if (person !== null && person !== draft.assignee) selectPerson(null);
    let savedId = id;
    if (id === null) {
      const result = addCard(board, column, draft);
      savedId = result.id;
      commit(result.board);
    } else {
      const changedColumn = findCard(board, id)?.column !== column;
      commit(updateCard(board, id, draft));
      if (changedColumn) move(id, { column, index: 0 });
    }
    if (savedId !== null) $(cardSelector(savedId)).focus();
  },
});

function openCard(id: number): void {
  const position = findCard(board, id);
  if (position) editor.open(board[position.column][position.index], position.column, person);
}

const drag = enableDrag(boardElement, { onDrop: move, onCancel: () => renderBoard(board, person) });

enableKeyboard(boardElement, {
  locate: (id) => findCard(board, id),
  onOpen: openCard,
  onMove(id, target) {
    move(id, target);
    $(cardSelector(id)).focus();
  },
});

boardElement.addEventListener('click', (event) => {
  const target = event.target as Element;
  const add = target.closest<HTMLElement>('[data-add]');
  if (add) return editor.open(null, Number(add.dataset.add), person);
  const card = target.closest<HTMLElement>('.card');
  if (card && !drag.justEnded()) openCard(Number(card.dataset.id));
});

$('#people').addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-person]');
  if (!button) return;
  const selected = Number(button.dataset.person);
  selectPerson(person === selected ? null : selected);
  $(`[data-person="${selected}"]`).focus();
});

$('#reset').addEventListener('click', () => {
  selectPerson(null);
  commit(createSeed());
});

selectPerson(null);
