export interface ApiUser {
  id: string;
  username: string;
  createdAt: number;
}

export interface ApiMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface ApiRoom {
  id: string;
  name: string;
  creatorId: string;
  creatorName: string;
  members: string[];
  messages: ApiMessage[];
  createdAt: number;
}

export interface AuthState {
  user: ApiUser | null;
  token: string | null;
  loading: boolean;
}
