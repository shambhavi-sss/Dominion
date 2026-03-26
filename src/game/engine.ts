import { GameState, PlayerState, Card, GamePhase } from './types';
import { CARDS, INITIAL_DECK, shuffle } from './cards';

export const createInitialPlayer = (name: string, id: string): PlayerState => {
  const deck = shuffle([...INITIAL_DECK]);
  const hand = deck.splice(0, 5);
  return {
    id,
    name,
    hand,
    deck,
    discard: [],
    actions: 1,
    buys: 1,
    treasure: 0
  };
};

export const createInitialGameState = (players: { name: string, id: string }[]): GameState => {
  const supply: Record<string, { card: Card; count: number }> = {
    COPPER: { card: CARDS.COPPER, count: 60 },
    SILVER: { card: CARDS.SILVER, count: 40 },
    GOLD: { card: CARDS.GOLD, count: 30 },
    ESTATE: { card: CARDS.ESTATE, count: 8 },
    DUCHY: { card: CARDS.DUCHY, count: 8 },
    PROVINCE: { card: CARDS.PROVINCE, count: 8 },
    CURSE: { card: CARDS.CURSE, count: 10 },
    VILLAGE: { card: CARDS.VILLAGE, count: 10 },
    SMITHY: { card: CARDS.SMITHY, count: 10 },
    MARKET: { card: CARDS.MARKET, count: 10 },
    WOODCUTTER: { card: CARDS.WOODCUTTER, count: 10 },
    CELLAR: { card: CARDS.CELLAR, count: 10 }
  };

  return {
    players: players.map(p => createInitialPlayer(p.name, p.id)),
    currentPlayerIndex: 0,
    phase: 'Action',
    supply,
    trash: [],
    log: ['Game started!'],
    isGameOver: false
  };
};

export const drawCards = (player: PlayerState, count: number): PlayerState => {
  let { hand, deck, discard } = player;
  const newHand = [...hand];
  const newDeck = [...deck];
  const newDiscard = [...discard];

  for (let i = 0; i < count; i++) {
    if (newDeck.length === 0) {
      if (newDiscard.length === 0) break;
      newDeck.push(...shuffle(newDiscard));
      newDiscard.length = 0;
    }
    const card = newDeck.pop();
    if (card) newHand.push(card);
  }

  return { ...player, hand: newHand, deck: newDeck, discard: newDiscard };
};

export const playCard = (state: GameState, cardId: string): GameState => {
  const player = state.players[state.currentPlayerIndex];
  const cardIndex = player.hand.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return state;

  const card = player.hand[cardIndex];
  
  // Validation
  if (state.phase === 'Action' && card.type !== 'Action') return state;
  if (state.phase === 'Action' && player.actions <= 0) return state;
  if (state.phase === 'Buy' && card.type !== 'Treasure') return state;

  const newHand = [...player.hand];
  newHand.splice(cardIndex, 1);
  const newDiscard = [...player.discard, card];

  let newPlayer = { ...player, hand: newHand, discard: newDiscard };

  if (card.type === 'Action') {
    newPlayer.actions -= 1;
    newPlayer.actions += card.actions || 0;
    newPlayer.buys += card.buys || 0;
    newPlayer.treasure += card.treasure || 0;
    if (card.draw) {
      newPlayer = drawCards(newPlayer, card.draw);
    }
  } else if (card.type === 'Treasure') {
    newPlayer.treasure += card.value || 0;
  }

  const newPlayers = [...state.players];
  newPlayers[state.currentPlayerIndex] = newPlayer;

  return {
    ...state,
    players: newPlayers,
    log: [...state.log, `${player.name} played ${card.name}`]
  };
};

export const buyCard = (state: GameState, cardId: string): GameState => {
  if (state.phase !== 'Buy') return state;
  const player = state.players[state.currentPlayerIndex];
  const supplyItem = state.supply[cardId];

  if (!supplyItem || supplyItem.count <= 0) return state;
  if (player.buys <= 0) return state;
  if (player.treasure < supplyItem.card.cost) return state;

  const newSupply = { ...state.supply };
  newSupply[cardId] = { ...supplyItem, count: supplyItem.count - 1 };

  const newPlayer = {
    ...player,
    buys: player.buys - 1,
    treasure: player.treasure - supplyItem.card.cost,
    discard: [...player.discard, supplyItem.card]
  };

  const newPlayers = [...state.players];
  newPlayers[state.currentPlayerIndex] = newPlayer;

  // Check game over
  const emptyPiles = Object.values(newSupply).filter(s => s.count === 0).length;
  const isGameOver = newSupply.PROVINCE.count === 0 || emptyPiles >= 3;

  return {
    ...state,
    players: newPlayers,
    supply: newSupply,
    isGameOver,
    log: [...state.log, `${player.name} bought ${supplyItem.card.name}`]
  };
};

export const endPhase = (state: GameState): GameState => {
  if (state.phase === 'Action') {
    return { ...state, phase: 'Buy' };
  } else if (state.phase === 'Buy') {
    // Cleanup
    const player = state.players[state.currentPlayerIndex];
    const newDiscard = [...player.discard, ...player.hand];
    let newPlayer = {
      ...player,
      hand: [],
      discard: newDiscard,
      actions: 1,
      buys: 1,
      treasure: 0
    };
    newPlayer = drawCards(newPlayer, 5);

    const newPlayers = [...state.players];
    newPlayers[state.currentPlayerIndex] = newPlayer;

    const nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;

    return {
      ...state,
      players: newPlayers,
      currentPlayerIndex: nextPlayerIndex,
      phase: 'Action',
      log: [...state.log, `--- ${newPlayers[nextPlayerIndex].name}'s turn ---`]
    };
  }
  return state;
};
