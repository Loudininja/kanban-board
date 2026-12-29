import { COLUMNS, countDone, isOverLimit, type Board, type Card } from '../domain/board';
import { PEOPLE } from '../domain/seed';
import { $, $$, escapeHtml, reducedMotion } from './dom';

export const cardSelector = (id: number) => `.card[data-id="${id}"]`;

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

function cardTemplate(card: Card, person: number | null): string {
  const total = card.checklist.length;
  const done = countDone(card);
  const owner = PEOPLE[card.assignee];
  const progress = total
    ? `<i style="--progress:${(done / total) * 100}%"></i>${done} of ${total}`
    : '';
  const filtered = person !== null && person !== card.assignee ? 'is-filtered' : '';
  return `<li class="card ${filtered}" data-id="${card.id}" tabindex="0" role="button" aria-describedby="card-help">
    <span class="tag ${card.tag}">${card.tag[0].toUpperCase()}${card.tag.slice(1)}</span>
    <h3>${escapeHtml(card.title)}</h3>
    <div class="card-footer">${progress}<b style="background:${owner.color}" title="${owner.name}">${initials(owner.name)}</b></div>
  </li>`;
}

function columnTemplate(board: Board, column: number, person: number | null): string {
  const { name, limit } = COLUMNS[column];
  const cards = board[column];
  const count = limit === null ? `${cards.length}` : `${cards.length} of ${limit}`;
  return `<section class="column ${isOverLimit(board, column) ? 'is-over-limit' : ''}" data-column="${column}" aria-label="${name}">
    <header><h2>${name}</h2><span>${count}</span></header>
    <ul>${cards.map((card) => cardTemplate(card, person)).join('')}</ul>
    <button class="add-card" data-add="${column}">Add card</button>
  </section>`;
}

function animateFrom(previous: Map<string | undefined, DOMRect>): void {
  for (const element of $$('.card')) {
    const before = previous.get(element.dataset.id);
    if (!before?.width) continue;
    const now = element.getBoundingClientRect();
    const x = before.left - now.left;
    const y = before.top - now.top;
    if (!x && !y) continue;
    element.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
      duration: 240,
      easing: 'cubic-bezier(.2,.8,.2,1)',
    });
  }
}

export function renderBoard(board: Board, person: number | null): void {
  const previous = new Map($$('.card').map((el) => [el.dataset.id, el.getBoundingClientRect()]));
  const scroll = $$('.column ul').map((list) => list.scrollTop);
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.id;

  $('#board').innerHTML = COLUMNS.map((_, column) => columnTemplate(board, column, person)).join(
    '',
  );

  $$('.column ul').forEach((list, index) => (list.scrollTop = scroll[index] ?? 0));
  if (focused)
    document.querySelector<HTMLElement>(cardSelector(+focused))?.focus({ preventScroll: true });
  if (!reducedMotion) animateFrom(previous);
}

export function renderPeople(selected: number | null): void {
  $('#people').innerHTML = PEOPLE.map(
    ({ name, color }, index) =>
      `<button style="background:${color}" data-person="${index}" aria-pressed="${index === selected}" aria-label="${name}" title="${name}">${initials(name)}</button>`,
  ).join('');
}
