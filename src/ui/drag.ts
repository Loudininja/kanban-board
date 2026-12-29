import type { CardPosition } from '../domain/board';
import { $, $$, reducedMotion } from './dom';
import { cardSelector } from './render';

const MOVE_THRESHOLD = 7;
const TOUCH_DELAY = 260;
const EDGE = 46;
const SCROLL_STEP = 9;

interface DragOptions {
  onDrop(id: number, position: CardPosition): void;
  onCancel(): void;
}

interface PendingDrag {
  card: HTMLElement;
  x: number;
  y: number;
  touch: boolean;
  timer?: number;
}

interface ActiveDrag extends PendingDrag {
  ghost: HTMLElement;
  placeholder: HTMLElement;
  offsetX: number;
  offsetY: number;
  lastX: number;
  tilt: number;
}

const isActive = (drag: PendingDrag | ActiveDrag | null): drag is ActiveDrag =>
  drag !== null && 'ghost' in drag;

export function enableDrag(board: HTMLElement, { onDrop, onCancel }: DragOptions) {
  let drag: PendingDrag | ActiveDrag | null = null;
  let endedAt = -Infinity;

  function pickUp(pending: PendingDrag): void {
    const { card, x, y } = pending;
    const rect = card.getBoundingClientRect();
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.classList.add('dragging');
    ghost.removeAttribute('data-id');
    ghost.style.width = `${rect.width}px`;
    document.body.append(ghost);

    const placeholder = document.createElement('li');
    placeholder.className = 'placeholder';
    placeholder.style.height = `${rect.height}px`;
    card.before(placeholder);
    card.style.display = 'none';

    const active: ActiveDrag = {
      ...pending,
      ghost,
      placeholder,
      offsetX: x - rect.left,
      offsetY: y - rect.top,
      lastX: x,
      tilt: 0,
    };
    drag = active;
    follow(active);
    requestAnimationFrame(() => tick(active));
  }

  function tick(active: ActiveDrag): void {
    if (drag !== active) return;
    const bounds = board.getBoundingClientRect();
    if (active.x < bounds.left + EDGE) board.scrollLeft -= SCROLL_STEP;
    else if (active.x > bounds.right - EDGE) board.scrollLeft += SCROLL_STEP;
    active.tilt += ((active.x - active.lastX) * 1.4 - active.tilt) * 0.18;
    active.lastX = active.x;
    if (!reducedMotion) {
      active.ghost.style.rotate = `${Math.max(-9, Math.min(9, active.tilt + 2))}deg`;
    }
    requestAnimationFrame(() => tick(active));
  }

  function follow(active: ActiveDrag): void {
    const { ghost, placeholder, card, x, y } = active;
    ghost.style.left = `${x - active.offsetX}px`;
    ghost.style.top = `${y - active.offsetY}px`;

    const column = document.elementFromPoint(x, y)?.closest('.column');
    $$('.column').forEach((item) => item.classList.toggle('is-target', item === column));
    if (!column) return;

    const list = $('ul', column);
    const next = $$('.card:not(.is-filtered)', list).find((item) => {
      if (item === card) return false;
      const rect = item.getBoundingClientRect();
      return y < rect.top + rect.height / 2;
    });
    if (next) {
      if (placeholder.nextElementSibling !== next) next.before(placeholder);
    } else if (list.lastElementChild !== placeholder) {
      list.append(placeholder);
    }
  }

  function release(accepted: boolean): void {
    const current = drag;
    drag = null;
    if (!current) return;
    clearTimeout(current.timer);
    if (!isActive(current)) return;

    const { card, ghost, placeholder } = current;
    const id = Number(card.dataset.id);
    const from = ghost.getBoundingClientRect();
    const column = Number(placeholder.closest<HTMLElement>('.column')?.dataset.column);
    const siblings = [...(placeholder.parentElement?.children ?? [])].filter(
      (item) => item !== card,
    );
    const index = siblings.indexOf(placeholder);
    ghost.remove();
    placeholder.remove();
    card.style.display = '';
    endedAt = performance.now();

    if (accepted) onDrop(id, { column, index });
    else onCancel();
    settle(id, from);
  }

  function settle(id: number, from: DOMRect): void {
    if (reducedMotion) return;
    const element = $(cardSelector(id));
    const to = element.getBoundingClientRect();
    element.animate(
      [
        {
          transform: `translate(${from.left - to.left}px,${from.top - to.top}px) rotate(4deg)`,
          zIndex: 9,
        },
        { transform: 'none', zIndex: 9 },
      ],
      { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.1)' },
    );
  }

  board.addEventListener('pointerdown', (event) => {
    const card = (event.target as Element).closest<HTMLElement>('.card');
    if (!card || event.button) return;
    const pending: PendingDrag = {
      card,
      x: event.clientX,
      y: event.clientY,
      touch: event.pointerType === 'touch',
    };
    drag = pending;
    if (pending.touch) {
      pending.timer = window.setTimeout(() => drag === pending && pickUp(pending), TOUCH_DELAY);
    }
  });

  addEventListener('pointermove', (event) => {
    if (!drag) return;
    if (!isActive(drag)) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < MOVE_THRESHOLD) return;
      if (drag.touch) return release(false);
      pickUp(drag);
    }
    if (!isActive(drag)) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    follow(drag);
  });

  addEventListener('touchmove', (event) => isActive(drag) && event.preventDefault(), {
    passive: false,
  });
  addEventListener('pointerup', () => release(true));
  addEventListener('pointercancel', () => release(false));
  board.addEventListener('contextmenu', (event) => drag && event.preventDefault());

  return { justEnded: () => performance.now() - endedAt < 80 };
}
