# Kanban board

[![CI](https://github.com/Loudininja/kanban-board/actions/workflows/ci.yml/badge.svg)](https://github.com/Loudininja/kanban-board/actions/workflows/ci.yml)

A Kanban board with drag and drop, work-in-progress limits and full keyboard support. Written in TypeScript, with no UI framework and no drag-and-drop library.

**[Try it](https://loudininja.github.io/kanban-board/)**

![Board with four columns and a card in each stage](docs/preview.webp)

## Features

- Drag cards with the mouse, or press and hold on a touch screen
- Move cards with the keyboard: Shift and the arrow keys. Enter opens a card
- "In progress" and "In review" show a warning when they go over their limit
- Checklists with progress, filter by person, create, edit and delete
- The board is saved in the browser

## How it is organized

```
src/
  domain/    board rules: move, add, update, limits, completion
  ui/        rendering, dragging, keyboard and the card editor
  storage.ts reads and validates the saved board
  main.ts    connects the rules to the screen
tests/       rules and storage
```

The rules in `src/domain` are pure functions. They receive a board and return a new one, so they are tested without a browser. The mouse, touch and keyboard all call the same `moveCard` function.

Limits warn instead of blocking the move, so an urgent card can still go through and the team sees the overload.

## Run it

Requires Node.js 22 or later.

```
npm install
npm run dev
npm test
```

All people and tasks are fictional.
