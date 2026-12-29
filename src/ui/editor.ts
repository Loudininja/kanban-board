import {
  COLUMNS,
  TAGS,
  type Card,
  type CardDraft,
  type ChecklistItem,
  type Tag,
} from '../domain/board';
import { PEOPLE } from '../domain/seed';
import { $, escapeHtml } from './dom';

export interface EditorResult {
  id: number | null;
  column: number;
  draft: CardDraft;
}

interface EditorOptions {
  onSave(result: EditorResult): void;
  onDelete(id: number): void;
}

const options = (labels: readonly string[]) =>
  labels.map((label, index) => `<option value="${index}">${label}</option>`).join('');

export function createEditor({ onSave, onDelete }: EditorOptions) {
  const dialog = $<HTMLDialogElement>('#editor');
  const form = $<HTMLFormElement>('#editor-form');
  const newItem = $<HTMLInputElement>('#new-item');
  const title = $<HTMLInputElement>('[name=title]', form);
  const tag = $<HTMLSelectElement>('[name=tag]', form);
  const assignee = $<HTMLSelectElement>('[name=assignee]', form);
  const column = $<HTMLSelectElement>('[name=column]', form);
  let id: number | null = null;
  let checklist: ChecklistItem[] = [];

  tag.innerHTML = TAGS.map(
    (value) => `<option value="${value}">${value[0].toUpperCase()}${value.slice(1)}</option>`,
  ).join('');
  assignee.innerHTML = options(PEOPLE.map((person) => person.name));
  column.innerHTML = options(COLUMNS.map((item) => item.name));

  function renderChecklist(): void {
    $('#checklist').innerHTML = checklist
      .map(
        (item, index) =>
          `<label><input type="checkbox" data-item="${index}" ${item.done ? 'checked' : ''}>${escapeHtml(item.text)}</label>`,
      )
      .join('');
  }

  function addItem(): void {
    const text = newItem.value.trim();
    if (text) {
      checklist = [...checklist, { text, done: false }];
      newItem.value = '';
      renderChecklist();
    }
    newItem.focus();
  }

  $('#checklist').addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    checklist = checklist.map((item, index) =>
      index === Number(input.dataset.item) ? { ...item, done: input.checked } : item,
    );
  });
  $('#add-item').addEventListener('click', addItem);
  newItem.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addItem();
  });
  $('#cancel').addEventListener('click', () => dialog.close());
  $('#delete').addEventListener('click', () => {
    dialog.close();
    if (id !== null) onDelete(id);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = title.value.trim();
    if (!text) return;
    dialog.close();
    onSave({
      id,
      column: Number(column.value),
      draft: { title: text, tag: tag.value as Tag, assignee: Number(assignee.value), checklist },
    });
  });

  return {
    open(card: Card | null, columnIndex: number, person: number | null): void {
      id = card?.id ?? null;
      checklist = card?.checklist ?? [];
      $('#editor-title').textContent = card ? 'Edit card' : 'New card';
      title.value = card?.title ?? '';
      tag.value = card?.tag ?? 'code';
      assignee.value = String(card?.assignee ?? person ?? 0);
      column.value = String(columnIndex);
      newItem.value = '';
      $('#delete').hidden = !card;
      renderChecklist();
      dialog.showModal();
    },
  };
}
