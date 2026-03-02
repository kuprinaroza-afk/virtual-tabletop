export interface Room {
  id: number;
  name: string;
  color: string;
  maxPlayers: number;
  currentPlayers: number;
}

export type GameObjectType = 'board' | 'card' | 'piece' | 'dice' | 'token' | 'tile' | 'box' | 'custom';

// Объект в редакторе
export interface GameObject {
  id: string;
  type: GameObjectType;
  name: string;
  color: string;
  imageUrl?: string;
  scale: [number, number, number];
  position: [number, number, number];
  rotation: [number, number, number];
  shape?: 'circle' | 'square' | 'hexagon';
  sides?: number;
}

// Объект размещённый на столе (интерактивный)
export interface PlacedObject {
  id: string;
  templateId: string;
  type: GameObjectType;
  name: string;
  color: string;
  imageUrl?: string;
  scale: [number, number, number];
  position: [number, number, number];
  rotation: [number, number, number];
  shape?: 'circle' | 'square' | 'hexagon';
  sides?: number;
  isFlipped: boolean;
  isLocked: boolean;
  diceValue?: number;
  inHand?: boolean;
  ownerId?: string | null;
  zIndex?: number;
}

// Карта в руке игрока
export interface HandCard {
  id: string;
  object: PlacedObject;
  order: number;
}

// Игра в коллекции
export interface GameData {
  id: string;
  name: string;
  description: string;
  objects: GameObject[];
  createdAt: number;
}

// Состояние игровой сессии
export interface GameSession {
  gameId: string;
  placedObjects: PlacedObject[];
}

// Игрок
export interface Player {
  id: string;
  position: [number, number, number];
  rotation: number;
  color: string;
  sittingAt: number | null;
  hand: HandCard[];
}

// Стул
export interface Chair {
  id: number;
  position: [number, number, number];
  rotation: number;
  occupied: boolean;
  playerId: string | null;
}

// Состояние игры в конкретной комнате
export interface RoomGameState {
  game: GameData | null;
  objects: PlacedObject[];
  playerHands: { [playerId: string]: HandCard[] };
}

// Все игры по комнатам
export interface RoomGamesMap {
  [roomId: number]: RoomGameState;
}
