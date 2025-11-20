import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  Alert,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Animatable from 'react-native-animatable';
import LinearGradient from 'react-native-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

// Theme
const COLORS = {
  primary: '#4361EE',
  secondary: '#3A0CA3',
  success: '#4BB543',
  error: '#FF3333',
  background: '#F8F9FA',
  card: '#FFFFFF',
  text: '#212529',
  textSecondary: '#6C757D',
  border: '#DEE2E6',
  placeholder: '#ADB5BD',
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// Add user type interface
interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  dateOfBirth?: string;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkSession = useCallback(async (): Promise<void> => {
    try {
      const sessionActive = await AsyncStorage.getItem('session_active');
      console.log('Session active:', sessionActive); // Debug log
    } catch (error) {
      console.error('Error checking session:', error);
    }
  }, []);

  useEffect(() => {
    const loadUserAsync = async () => {
      try {
        const userJson = await AsyncStorage.getItem('userProfile');
        console.log('Raw user data from AsyncStorage:', userJson); // Debug log
        if (userJson) {
          const userData = JSON.parse(userJson);
          console.log('Parsed user data:', userData); // Debug log
          setUser(userData);
        } else {
          console.log('No user profile found in AsyncStorage'); // Debug log
        }
      } catch (error) {
        console.error('Failed to load user data', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserAsync();
    checkSession();
  }, [checkSession]);

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('session_active');
      navigation.replace('Login', {});
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const handleBackPress = useCallback(() => {
    Alert.alert(
      'Exit App',
      'Are you sure you want to exit the app?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => BackHandler.exitApp(),
        },
      ],
      { cancelable: false }
    );
    return true; // Prevent default back button behavior
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, [handleBackPress]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          No user data found. Please login again.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.replace('Login', {})}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#F8F9FA', '#E9ECEF']}
        style={styles.backgroundGradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollView}
          keyboardShouldPersistTaps="handled"
        >
          <Animatable.View
            animation="fadeInUp"
            duration={800}
            style={styles.container}
          >
            <View style={styles.header}>
              <Text style={styles.title}>Welcome Back!</Text>
              <Text style={styles.subtitle}>Your profile information</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <View style={styles.infoRow}>
                  <Icon
                    name="person"
                    size={20}
                    color={COLORS.primary}
                    style={styles.icon}
                  />
                  <View>
                    <Text style={styles.label}>Full Name</Text>
                    <Text style={styles.value}>
                      {user.firstName} {user.lastName}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon
                    name="email"
                    size={20}
                    color={COLORS.primary}
                    style={styles.icon}
                  />
                  <View>
                    <Text style={styles.label}>Email Address</Text>
                    <Text style={styles.value}>{user.email}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon
                    name="phone"
                    size={20}
                    color={COLORS.primary}
                    style={styles.icon}
                  />
                  <View>
                    <Text style={styles.label}>Phone Number</Text>
                    <Text style={styles.value}>
                      {user.phone || 'Not specified'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon
                    name="calendar-today"
                    size={20}
                    color={COLORS.primary}
                    style={styles.icon}
                  />
                  <View>
                    <Text style={styles.label}>Date of Birth</Text>
                    <Text style={styles.value}>
                      {user.dateOfBirth
                        ? formatDate(user.dateOfBirth)
                        : 'Not specified'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon
                    name="location-on"
                    size={20}
                    color={COLORS.primary}
                    style={styles.icon}
                  />
                  <View>
                    <Text style={styles.label}>Country</Text>
                    <Text style={styles.value}>
                      {user.country || 'Not specified'}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={logout}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  container: {
    flex: 1,
    paddingHorizontal: wp('5%'),
    paddingTop: Platform.OS === 'ios' ? hp('5%') : hp('3%'),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: hp('3%'),
    alignItems: 'center',
  },
  title: {
    fontSize: hp('3.5%'),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: hp('1%'),
  },
  subtitle: {
    fontSize: hp('1.8%'),
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: wp('5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoSection: {
    marginBottom: hp('4%'),
  },
  sectionTitle: {
    fontSize: hp('2.2%'),
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: hp('2%'),
    paddingBottom: hp('1%'),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('2%'),
    paddingBottom: hp('1.5%'),
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.border}50`,
  },
  icon: {
    width: 30,
    textAlign: 'center',
    marginRight: 10,
  },
  label: {
    fontSize: hp('1.6%'),
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  value: {
    fontSize: hp('1.8%'),
    color: COLORS.text,
    fontWeight: '500',
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: hp('1.8%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp('2%'),
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: hp('1.8%'),
    fontWeight: '600',
  },
  errorText: {
    fontSize: hp('1.8%'),
    color: COLORS.error,
    textAlign: 'center',
    marginBottom: hp('3%'),
  },
});
