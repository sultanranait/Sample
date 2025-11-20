import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Animatable from 'react-native-animatable';
import LinearGradient from 'react-native-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as Keychain from 'react-native-keychain';
import FormInput from '../components/FormInput';
import { PasswordInput } from '../components/PasswordInput';
import { loginSchema } from '../utils/validation';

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

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

type LoginForm = {
  email: string;
  password: string;
};

const LoginScreen = ({ navigation }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  // Load lockout state
  useEffect(() => {
    (async () => {
      const lock = await AsyncStorage.getItem('login_lockout');
      if (lock) {
        const parsed = JSON.parse(lock);
        setLockedUntil(parsed.lockedUntil);
      }
    })();
  }, []);

  const checkLockout = () => {
    if (lockedUntil && Date.now() < lockedUntil) {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      Alert.alert(
        'Account Locked',
        `Too many failed attempts. Please try again in ${minutes}m ${seconds}s.`,
      );
      return true;
    }
    return false;
  };

  const incrementFailedAttempts = async () => {
    const data = await AsyncStorage.getItem('login_attempts');
    let attempts = data ? parseInt(data) : 0;
    attempts++;

    await AsyncStorage.setItem('login_attempts', attempts.toString());

    if (attempts >= 5) {
      const blockTime = Date.now() + 2 * 60 * 1000; // 2 min lock
      await AsyncStorage.setItem(
        'login_lockout',
        JSON.stringify({ lockedUntil: blockTime }),
      );
      setLockedUntil(blockTime);
    }
  };

  const clearAttempts = async () => {
    await AsyncStorage.removeItem('login_attempts');
    await AsyncStorage.removeItem('login_lockout');
  };

  const onSubmit: SubmitHandler<LoginForm> = async data => {
    if (checkLockout()) return;
    setIsLoading(true);

    try {
      // Retrieve credentials from Keychain
      const credentials = await Keychain.getGenericPassword();

      if (!credentials) {
        Alert.alert('Error', 'No registered account found.');
        setIsLoading(false);
        return;
      }

      if (
        credentials.username.toLowerCase() ===
          data.email.trim().toLowerCase() &&
        credentials.password === data.password
      ) {
        await clearAttempts();
        await AsyncStorage.setItem('session_active', 'true');
        navigation.replace('Home');
      } else {
        await incrementFailedAttempts();
        Alert.alert('Error', 'Incorrect email or password.');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterPress = () => {
    navigation.navigate('Registration');
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? hp('5%') : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          <Animatable.View
            animation="fadeInUp"
            duration={800}
            style={styles.formContainer}
          >
            <View style={styles.inputWrapper}>
              <FormInput
                control={control}
                name="email"
                label="Email"
                placeholder="your.email@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="next"
                containerStyle={styles.inputContainer}
                labelStyle={styles.inputLabel}
                inputStyle={[
                  styles.input,
                  errors.email && styles.errorInput,
                ]}
                errorStyle={styles.inputError}
                error={errors.email?.message}
                leftIcon={
                  <Icon
                    name="email"
                    size={wp('5%')}
                    color={errors.email ? COLORS.error : COLORS.placeholder}
                    style={styles.inputIcon}
                  />
                }
              />
            </View>

            <View style={styles.inputWrapper}>
              <PasswordInput
                control={control}
                name="password"
                label="Password"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                containerStyle={styles.inputContainer}
                labelStyle={styles.inputLabel}
                inputStyle={[
                  styles.input,
                  errors.password && styles.errorInput,
                ]}
                errorStyle={styles.inputError}
                error={errors.password?.message}
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Icon
                      name={showPassword ? 'visibility' : 'visibility-off'}
                      size={wp('5.5%')}
                      color={
                        errors.password ? COLORS.error : COLORS.placeholder
                      }
                    />
                  </TouchableOpacity>
                }
              />
              <TouchableOpacity style={styles.forgotPasswordButton}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (isLoading || !isValid) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading || !isValid}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[COLORS.primary, COLORS.secondary]}
                style={[styles.gradient, { flex: 1 }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                pointerEvents="none"
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Sign In</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleRegisterPress}>
                <Text style={styles.registerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: hp('5%'),
  },
  header: {
    paddingHorizontal: wp('8%'),
    paddingTop: hp('8%'),
    paddingBottom: hp('2%'),
  },
  title: {
    fontSize: wp('8%'),
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: hp('1%'),
  },
  subtitle: {
    fontSize: wp('4.2%'),
    color: COLORS.textSecondary,
    marginBottom: hp('1%'),
  },
  formContainer: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: wp('10%'),
    borderTopRightRadius: wp('10%'),
    paddingHorizontal: wp('8%'),
    paddingTop: hp('4%'),
    paddingBottom: hp('3%'),
    marginTop: hp('4%'),
    flex: 1,
  },
  inputWrapper: {
    marginBottom: hp('2%'),
  },
  inputContainer: {
    marginBottom: hp('1%'),
  },
  inputLabel: {
    fontSize: wp('3.8%'),
    color: COLORS.text,
    marginBottom: hp('0.8%'),
    fontWeight: '500',
  },
  input: {
    fontSize: wp('4%'),
    color: COLORS.text,
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('2%'),
    borderRadius: wp('2%'),
  },
  inputIcon: {
    marginRight: wp('3%'),
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: wp('3.5%'),
    marginTop: hp('0.5%'),
    marginLeft: wp('1%'),
  },
  validInput: {
    // borderColor: COLORS.success,
    // borderWidth: 1,
  },
  errorInput: {
    borderColor: COLORS.error,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: hp('1%'),
  },
  forgotPasswordText: {
    color: COLORS.primary,
    fontSize: wp('3.8%'),
    fontWeight: '500',
  },
  submitButton: {
    height: hp('6.5%'),
    borderRadius: wp('2%'),
    marginTop: hp('3%'),
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: wp('4.2%'),
    fontWeight: '600',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: hp('4%'),
  },
  registerText: {
    color: COLORS.textSecondary,
    fontSize: wp('3.8%'),
  },
  registerLink: {
    color: COLORS.primary,
    fontSize: wp('3.8%'),
    fontWeight: '600',
  },
});
