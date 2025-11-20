import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type AuthNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const useAuth = () => {
  const navigation = useNavigation<AuthNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<{ email: string } | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      // TODO: Implement actual login logic
      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      setUser({ email });
      navigation.replace('Home');
    } catch (error) {
      Alert.alert('Login Error', 'Failed to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [navigation]);

  const register = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      // TODO: Implement actual registration logic
      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      setUser({ email });
      navigation.replace('Home');
    } catch (error) {
      Alert.alert('Registration Error', 'Failed to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [navigation]);

  const logout = useCallback(() => {
    setUser(null);
    navigation.replace('Login');
  }, [navigation]);

  return {
    user,
    isLoading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };
};
