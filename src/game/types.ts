export type CardType = 'Treasure' | 'Victory' | 'Action' | 'Curse';

export interface Card {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  description: string;
  value?: number; // For Treasure
  points?: number; // For Victory
  actions?: number;
  buys?: number;
  treasure?: number;
  draw?: number;
  color: string;
}

export interface PlayerState {
  id: string;
  name: string;
  hand: Card[];
  deck: Card[];
  discard: Card[];
  actions: number;
  buys: number;
  treasure: number;
}

export type GamePhase = 'Action' | 'Buy' | 'Cleanup';

export interface GameState {
  players: PlayerState[];
  currentPlayerIndex: number;
  phase: GamePhase;
  supply: Record<string, { card: Card; count: number }>;
  trash: Card[];
  log: string[];
  isGameOver: boolean;
}
