export type MainTabParamList = {
  Home: undefined;
  Dashboard: undefined;
  Store: undefined;
  AppSpace: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Dashboard: undefined;
  MainTabs: undefined;
  AppDetails: { appId: number };
};