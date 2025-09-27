export type BoardMessage = {
  id: string;
  author: string;
  text: string;
  timestamp: number;
};

export type ClientToServerEvents = {
  'board:message': (payload: Pick<BoardMessage, 'author' | 'text'>) => void;
  'board:clear': () => void;
};

export type ServerToClientEvents = {
  'board:initial_state': (messages: BoardMessage[]) => void;
  'board:message': (message: BoardMessage) => void;
  'board:cleared': () => void;
};

export type InterServerEvents = Record<string, never>;
export type SocketData = Record<string, never>;

export const BOARD_ROOM = 'board';
