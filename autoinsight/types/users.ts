export interface User {
  id: number;
  name: string | null;
  email: string | null;
}

export interface UsersResponse {
  users: User[];
}

export interface ApiError {
  error: string;
}