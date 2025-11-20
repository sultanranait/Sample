import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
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
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Animatable from 'react-native-animatable';
import LinearGradient from 'react-native-linear-gradient';
import PhoneInput from '../components/PhoneInput';
import FormInput from '../components/FormInput';
import { PasswordInput } from '../components/PasswordInput';
import { registrationSchema, RegistrationForm } from '../utils/validation';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as Keychain from 'react-native-keychain';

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

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

const RegistrationScreen = ({ navigation }: Props) => {
  const lastNameRef = useRef<TextInput | null>(null);
  const phoneRef = useRef<TextInput | null>(null);
  const emailRef = useRef<TextInput | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [validatedFields, setValidatedFields] = useState<Set<string>>(
    new Set(),
  );

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    trigger,
    formState: { errors, isSubmitting, touchedFields, isValid },
  } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      country: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Clear any existing draft data when component mounts
  useEffect(() => {
    const clearDraft = async () => {
      try {
        await AsyncStorage.removeItem('registrationDraft');
      } catch (error) {
        console.error('Error clearing draft data:', error);
      }
    };

    clearDraft();
  }, []);

  const onSubmit: SubmitHandler<RegistrationForm> = async (
    data,
  ): Promise<boolean> => {
    console.log('Form submission started with data:', data);

    // Additional validation check
    if (data.password !== data.confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match');
      return false;
    }

    try {
      // Save full profile (except password)
      const profile = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() ?? '',
        country: data.country || '',
      };

      // Save credentials securely
      await Keychain.setGenericPassword(profile.email, data.password);

      // Save profile to AsyncStorage
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));

      // Clear any saved draft data
      await AsyncStorage.removeItem('registrationDraft');

      // Reset form
      reset();
      return true; // Indicate success
    } catch (error) {
      console.error('Registration error:', error);
      // Show error to user
      Alert.alert(
        'Registration Failed',
        'An error occurred during registration. Please try again.',
      );
      return false; // Explicitly return false on error
    }
  };

  const handleLoginPress = () => {
    navigation.navigate('Login', {});
  };

  // Calculate password strength (0-4)
  const calculatePasswordStrength = (password: string): number => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return Math.min(4, strength);
  };

  // Helper to determine if field should show error
  const shouldShowError = (fieldName: keyof RegistrationForm) => {
    // Show error if:
    // 1. The field has been touched, OR
    // 2. The field has been validated, OR
    // 3. The form has been submitted and the field is required
    return (
      (touchedFields[fieldName] ||
        validatedFields.has(fieldName) ||
        (Object.keys(errors).length > 0 && errors[fieldName])) &&
      errors[fieldName] &&
      focusedField !== fieldName
    );
  };

  // Helper to determine if field is valid
  const isFieldValid = (fieldName: keyof RegistrationForm) => {
    return validatedFields.has(fieldName) && !errors[fieldName];
  };

  const getPasswordStrengthColor = (strength: number): string => {
    const colors = [COLORS.error, '#ff6b6b', '#ffd93d', '#4CAF50'];
    return colors[Math.min(strength, colors.length - 1)];
  };

  const getPasswordStrengthText = (strength: number): string => {
    const texts = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
    return texts[Math.min(strength, texts.length - 1)];
  };

  // Validate a specific field and update validation state
  const validateField = async (fieldName: keyof RegistrationForm) => {
    const fieldIsValid = await trigger(fieldName);
    setValidatedFields(prev => {
      const newSet = new Set(prev);
      newSet.add(fieldName); // Always add to validated fields when validated
      return newSet;
    });
    return fieldIsValid;
  };

  // Handle field focus
  const handleFieldFocus = (fieldName: string) => {
    setFocusedField(fieldName);
  };

  // Handle field blur with validation
  const handleFieldBlur = async (fieldName: keyof RegistrationForm) => {
    await validateField(fieldName);
    setFocusedField(null);
  };

  // Handle moving to next field
  const handleSubmitEditing = (nextField?: keyof RegistrationForm) => {
    if (nextField) {
      // @ts-ignore - We know the ref exists because we're passing it
      this[nextField]?.focus();
    } else {
      // If no next field, trigger form submission
      handleSubmit(handleSubmitPress);
    }
  };

  const handleSubmitPress: SubmitHandler<RegistrationForm> = async data => {
    console.log('Form submission started with validated data:', data);

    try {
      const success = await onSubmit(data);
      console.log('Form submission result:', success);

      if (success) {
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      Alert.alert('Error', 'Failed to submit form. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join us today and get started</Text>
          </View>

          <Animatable.View
            animation="fadeInUp"
            duration={800}
            style={styles.formContainer}
          >
            <View style={styles.inputRow}>
              <View style={[styles.inputWrapper, { flex: 1, marginRight: 10 }]}>
                <FormInput
                  label="First Name"
                  name="firstName"
                  control={control}
                  placeholder="John"
                  autoCapitalize="words"
                  returnKeyType="next"
                  containerStyle={styles.inputContainer}
                  labelStyle={styles.inputLabel}
                  inputStyle={[
                    styles.input,
                    isFieldValid('firstName') && styles.validInput,
                    shouldShowError('firstName') && styles.errorInput,
                  ]}
                  errorStyle={styles.inputError}
                  error={errors.firstName?.message}
                  onFocus={() => handleFieldFocus('firstName')}
                  onBlur={() => handleFieldBlur('firstName')}
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                  blurOnSubmit={false}
                  ref={lastNameRef}
                />
              </View>
              <View style={[styles.inputWrapper, { flex: 1 }]}>
                <FormInput
                  label="Last Name"
                  name="lastName"
                  control={control}
                  placeholder="Doe"
                  autoCapitalize="words"
                  returnKeyType="next"
                  containerStyle={styles.inputContainer}
                  labelStyle={styles.inputLabel}
                  inputStyle={[
                    styles.input,
                    isFieldValid('lastName') && styles.validInput,
                    shouldShowError('lastName') && styles.errorInput,
                  ]}
                  errorStyle={styles.inputError}
                  error={errors.lastName?.message}
                  onFocus={() => handleFieldFocus('lastName')}
                  onBlur={() => handleFieldBlur('lastName')}
                  onSubmitEditing={() => handleSubmitEditing('email')}
                  blurOnSubmit={false}
                  ref={(ref: TextInput | null) => {
                    if (ref) {
                      emailRef.current = ref;
                    }
                  }}
                />
              </View>
            </View>

            <View style={styles.inputWrapper}>
              <FormInput
                label="Email"
                name="email"
                control={control}
                placeholder="your@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => handleFieldFocus('email')}
                onBlur={() => handleFieldBlur('email')}
                onSubmitEditing={() => handleSubmitEditing('phone')}
                blurOnSubmit={false}
                inputStyle={[
                  styles.input,
                  isFieldValid('email') && styles.validInput,
                  shouldShowError('email') && styles.errorInput,
                ]}
                ref={phoneRef}
                autoComplete="email"
                returnKeyType="next"
                containerStyle={styles.inputContainer}
                labelStyle={styles.inputLabel}
                errorStyle={styles.inputError}
                error={errors.email?.message}
                leftIcon={
                  <Icon
                    name="email"
                    size={20}
                    color={COLORS.placeholder}
                    style={styles.inputIcon}
                  />
                }
              />
            </View>

            <View style={styles.inputWrapper}>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <PhoneInput
                    label="Phone Number"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={() => {
                      onBlur();
                      handleFieldBlur('phone');
                    }}
                    onFocus={() => handleFieldFocus('phone')}
                    onSubmitEditing={() => handleSubmitEditing('password')}
                    error={errors.phone?.message}
                    containerStyle={styles.inputContainer}
                    labelStyle={styles.inputLabel}
                    inputStyle={[
                      styles.input,
                      isFieldValid('phone') && styles.validInput,
                      shouldShowError('phone') && styles.errorInput,
                    ]}
                    errorStyle={styles.inputError}
                    onCountryChange={(country) => {
                      const countryName = country.name || '';
                      // Update form value
                      setValue('country', countryName);
                    }}
                  />
                )}
              />
            </View>

            {/* Hidden country field */}
            <Controller
              control={control}
              name="country"
              defaultValue=""
              render={({ field: { onChange: _onChange } }) => (
                <></>
              )}
            />

            <View style={styles.inputWrapper}>
              <PasswordInput
                control={control}
                name="password"
                label="Password"
                secureTextEntry={!showPassword}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Icon
                      name={showPassword ? 'visibility' : 'visibility-off'}
                      size={22}
                      color={COLORS.placeholder}
                    />
                  </TouchableOpacity>
                }
                containerStyle={styles.inputContainer}
                labelStyle={styles.inputLabel}
                inputStyle={styles.input}
                errorStyle={styles.inputError}
                error={errors.password?.message}
              />

              {/* Password Requirements */}
              {(isPasswordFocused || errors.password) && (
                <View style={styles.requirementsContainer}>
                  <Text style={styles.requirementsTitle}>
                    Password must contain:
                  </Text>
                  <View style={styles.requirementItem}>
                    <Icon
                      name={
                        watch('password')?.length >= 8
                          ? 'check-circle'
                          : 'radio-button-unchecked'
                      }
                      size={16}
                      color={
                        watch('password')?.length >= 8
                          ? COLORS.success
                          : COLORS.textSecondary
                      }
                      style={styles.requirementIcon}
                    />
                    <Text style={styles.requirementText}>
                      At least 8 characters
                    </Text>
                  </View>
                  <View style={styles.requirementItem}>
                    <Icon
                      name={
                        /[A-Z]/.test(watch('password') || '')
                          ? 'check-circle'
                          : 'radio-button-unchecked'
                      }
                      size={16}
                      color={
                        /[A-Z]/.test(watch('password') || '')
                          ? COLORS.success
                          : COLORS.textSecondary
                      }
                      style={styles.requirementIcon}
                    />
                    <Text style={styles.requirementText}>
                      At least one uppercase letter
                    </Text>
                  </View>
                  <View style={styles.requirementItem}>
                    <Icon
                      name={
                        /[0-9]/.test(watch('password') || '')
                          ? 'check-circle'
                          : 'radio-button-unchecked'
                      }
                      size={16}
                      color={
                        /[0-9]/.test(watch('password') || '')
                          ? COLORS.success
                          : COLORS.textSecondary
                      }
                      style={styles.requirementIcon}
                    />
                    <Text style={styles.requirementText}>
                      At least one number
                    </Text>
                  </View>
                </View>
              )}

              {/* Password Strength Indicator */}
              {watch('password') && (
                <View style={styles.strengthMeter}>
                  <View style={styles.strengthBarContainer}>
                    <View
                      style={[
                        styles.strengthBar,
                        {
                          width: `${
                            (calculatePasswordStrength(watch('password')) / 4) *
                            100
                          }%`,
                          backgroundColor: getPasswordStrengthColor(
                            calculatePasswordStrength(watch('password')),
                          ),
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.strengthText}>
                    {getPasswordStrengthText(
                      calculatePasswordStrength(watch('password')),
                    )}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.inputWrapper}>
              <PasswordInput
                control={control}
                name="confirmPassword"
                label="Confirm Password"
                placeholder="Confirm your password"
                secureTextEntry={!showPassword}
                containerStyle={styles.inputContainer}
                labelStyle={styles.inputLabel}
                inputStyle={styles.input}
                errorStyle={styles.inputError}
                error={errors.confirmPassword?.message}
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Icon
                      name={showPassword ? 'visibility' : 'visibility-off'}
                      size={22}
                      color={COLORS.placeholder}
                    />
                  </TouchableOpacity>
                }
              />
            </View>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By registering, you agree to our{' '}
                <Text style={styles.linkText}>Terms of Service</Text> and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (!isValid || isSubmitting) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit(handleSubmitPress)}
              disabled={isSubmitting || !isValid}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[COLORS.primary, COLORS.secondary]}
                style={[styles.gradient, { flex: 1 }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                pointerEvents="none"
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Create Account</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={handleLoginPress}>
                <Text style={styles.loginLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </ScrollView>
      </TouchableWithoutFeedback>

      {/* Success Modal */}
      {showSuccessModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Icon name="check-circle" size={60} color={COLORS.success} />
            </View>
            <Text style={styles.modalTitle}>Registration Successful!</Text>
            <Text style={styles.modalText}>
              Your account has been created successfully. You can now log in
              with your credentials.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowSuccessModal(false);
                navigation.replace('Login', {
                  message: 'Registration successful! Please log in.',
                  email: watch('email'),
                });
              }}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default RegistrationScreen;

const styles = StyleSheet.create({
  validInput: {
    // borderColor: COLORS.success,
    // borderWidth: 1,
  },
  errorInput: {
    // borderColor: COLORS.error,
    // borderWidth: 1,
  },
  // Modal Styles
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    paddingHorizontal: wp('8%'),
    paddingTop: hp('4%'),
    paddingBottom: hp('2%'),
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  title: {
    fontSize: wp('7%'),
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: wp('4%'),
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: wp('6%'),
    paddingTop: hp('4%'),
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 0,
  },
  inputLabel: {
    fontSize: wp('3.8%'),
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    fontSize: wp('4%'),
    color: COLORS.text,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  inputError: {
    color: COLORS.error,
    fontSize: wp('3.5%'),
    marginTop: 4,
    marginLeft: 4,
  },
  requirementsContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  requirementsTitle: {
    fontSize: wp('3.5%'),
    fontWeight: '600',
    marginBottom: 6,
    color: COLORS.text,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  requirementIcon: {
    marginRight: 8,
  },
  requirementText: {
    fontSize: wp('3.3%'),
    color: COLORS.textSecondary,
  },
  strengthMeter: {
    width: '100%',
    marginTop: 8,
    marginBottom: 4,
  },
  strengthBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: '#e9ecef',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  strengthBar: {
    height: '100%',
    minWidth: 1,
    borderRadius: 3,
  },
  strengthText: {
    textAlign: 'right',
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  inputErrorBorder: {
    borderColor: COLORS.error,
  },
  inputIcon: {
    marginRight: 10,
  },
  eyeIcon: {
    padding: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  pickerFocused: {
    borderColor: COLORS.primary,
  },
  picker: {
    width: '100%',
    height: 52,
  },
  errorText: {
    color: COLORS.error,
    fontSize: wp('3.5%'),
    marginTop: 4,
    marginLeft: 4,
  },
  termsContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  termsText: {
    fontSize: wp('3.5%'),
    color: COLORS.textSecondary,
    // textAlign: 'center',
    lineHeight: 20,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  submitButton: {
    height: 56,
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: wp('4.2%'),
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    fontSize: wp('3.8%'),
    color: COLORS.textSecondary,
  },
  loginLink: {
    fontSize: wp('3.8%'),
    color: COLORS.primary,
    fontWeight: '600',
  },
});
