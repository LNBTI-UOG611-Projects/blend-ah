export type RootStackParamList = {
  Auth: undefined;

  Dashboard: {
    userId: string;
    fullName: string;
    email: string;
    role: 'NORMAL_USER' | 'ADMIN';
  };
};