import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  // Add other screen params here as needed
};

export type NavigationProps = NativeStackNavigationProp<RootStackParamList>;
