import type { Board, Card, Tag } from './board';

export interface Person {
  name: string;
  color: string;
}

export const PEOPLE: readonly Person[] = [
  { name: 'Ana Prado', color: '#b4481a' },
  { name: 'Carla Nunes', color: '#7a4b94' },
  { name: 'Diego Faria', color: '#2c5fa8' },
  { name: 'Fabio Reis', color: '#4c6b1f' },
];

function card(
  id: number,
  title: string,
  tag: Tag,
  assignee: number,
  items: string[] = [],
  done = 0,
): Card {
  return {
    id,
    title,
    tag,
    assignee,
    checklist: items.map((text, index) => ({ text, done: index < done })),
  };
}

export function createSeed(): Board {
  return [
    [
      card(1, 'Write the home page copy', 'content', 0, ['Headline', 'Services', 'Contact'], 1),
      card(2, 'Choose the team photos', 'design', 1),
      card(3, 'Set up the contact form', 'code', 2, ['Fields', 'E-mail notice']),
      card(4, 'Test the site on a phone', 'test', 3),
    ],
    [
      card(5, 'Build the header and menu', 'code', 2, ['Desktop', 'Mobile'], 1),
      card(6, 'Draw the service icons', 'design', 1, ['Sketch', 'Final version', 'Export'], 2),
    ],
    [card(7, 'Check colors against the brand', 'design', 0, ['Contrast', 'Buttons'], 2)],
    [card(8, 'Register the domain', 'code', 3, ['Buy', 'Point DNS'], 2)],
  ];
}
