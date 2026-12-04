export type UserProfile = {
  username: string;
  email: string;
  role: string;
  registeredAt: string;
};

export type AuthState = {
  isAuthenticated: boolean;
  user: UserProfile;
};
