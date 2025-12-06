export enum MessageType {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
  PRIVATE = 'PRIVATE',
}

export interface User {
  id: string;
  username: string;
  room: string;
  avatar: string;
}

export interface Message {
  id: string;
  type: MessageType;
  text: string;
  username: string;
  timestamp: number;
  senderId?: string;
  recipientId?: string;
  avatar?: string;
}

export interface RoomData {
  room: string;
  users: User[];
}

export interface JoinRoomPayload {
  username: string;
  room: string;
  avatar: string;
}

export interface TypingPayload {
  username: string;
  isTyping: boolean;
}