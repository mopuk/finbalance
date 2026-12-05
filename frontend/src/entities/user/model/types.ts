export type UserProfile = {
  id: number;
  email: string;
  dateJoined: string;
};

export type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  error: string | null;
};
