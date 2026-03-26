import { Card, CardType } from './types';

export const CARDS: Record<string, Card> = {
  // Treasure
  COPPER: {
    id: 'COPPER',
    name: 'Copper',
    cost: 0,
    type: 'Treasure',
    value: 1,
    description: '+1 Treasure',
    color: 'bg-amber-600'
  },
  SILVER: {
    id: 'SILVER',
    name: 'Silver',
    cost: 3,
    type: 'Treasure',
    value: 2,
    description: '+2 Treasure',
    color: 'bg-slate-300'
  },
  GOLD: {
    id: 'GOLD',
    name: 'Gold',
    cost: 6,
    type: 'Treasure',
    value: 3,
    description: '+3 Treasure',
    color: 'bg-yellow-400'
  },
  // Victory
  ESTATE: {
    id: 'ESTATE',
    name: 'Estate',
    cost: 2,
    type: 'Victory',
    points: 1,
    description: '1 Victory Point',
    color: 'bg-green-600'
  },
  DUCHY: {
    id: 'DUCHY',
    name: 'Duchy',
    cost: 5,
    type: 'Victory',
    points: 3,
    description: '3 Victory Points',
    color: 'bg-green-700'
  },
  PROVINCE: {
    id: 'PROVINCE',
    name: 'Province',
    cost: 8,
    type: 'Victory',
    points: 6,
    description: '6 Victory Points',
    color: 'bg-green-800'
  },
  CURSE: {
    id: 'CURSE',
    name: 'Curse',
    cost: 0,
    type: 'Curse',
    points: -1,
    description: '-1 Victory Point',
    color: 'bg-purple-900'
  },
  // Kingdom Cards
  VILLAGE: {
    id: 'VILLAGE',
    name: 'Village',
    cost: 3,
    type: 'Action',
    actions: 2,
    draw: 1,
    description: '+1 Card, +2 Actions',
    color: 'bg-blue-500'
  },
  SMITHY: {
    id: 'SMITHY',
    name: 'Smithy',
    cost: 4,
    type: 'Action',
    draw: 3,
    description: '+3 Cards',
    color: 'bg-blue-600'
  },
  MARKET: {
    id: 'MARKET',
    name: 'Market',
    cost: 5,
    type: 'Action',
    draw: 1,
    actions: 1,
    buys: 1,
    treasure: 1,
    description: '+1 Card, +1 Action, +1 Buy, +1 Treasure',
    color: 'bg-blue-700'
  },
  WOODCUTTER: {
    id: 'WOODCUTTER',
    name: 'Woodcutter',
    cost: 3,
    type: 'Action',
    buys: 1,
    treasure: 2,
    description: '+1 Buy, +2 Treasure',
    color: 'bg-blue-400'
  },
  CELLAR: {
    id: 'CELLAR',
    name: 'Cellar',
    cost: 2,
    type: 'Action',
    actions: 1,
    description: '+1 Action, Discard any number of cards, then draw that many.',
    color: 'bg-blue-300'
  }
};

export const INITIAL_DECK = [
  ...Array(7).fill(CARDS.COPPER),
  ...Array(3).fill(CARDS.ESTATE)
];

export const shuffle = (array: any[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};
