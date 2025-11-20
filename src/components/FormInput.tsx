import React, { forwardRef } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';

type FormInputProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?:
    | 'default'
    | 'number-pad'
    | 'decimal-pad'
    | 'numeric'
    | 'email-address'
    | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  autoComplete?:
    | 'off'
    | 'username'
    | 'password'
    | 'email'
    | 'name'
    | 'tel'
    | 'street-address'
    | 'postal-code'
    | 'cc-number'
    | 'cc-csc'
    | 'cc-exp'
    | 'cc-exp-month'
    | 'cc-exp-year';
  returnKeyType?:
    | 'done'
    | 'go'
    | 'next'
    | 'search'
    | 'send'
    | 'none'
    | 'previous'
    | 'default';
  error?: string;
  errorStyle?: any;
  containerStyle?: any;
  labelStyle?: any;
  inputStyle?: any;
  leftIcon?: React.ReactNode;
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  blurOnSubmit?: boolean;
};

const FormInput = forwardRef<TextInput, FormInputProps<any>>(
  (
    {
      control,
      name,
      label,
      placeholder,
      secureTextEntry,
      keyboardType,
      autoCapitalize,
      autoCorrect,
      autoComplete,
      returnKeyType,
      error,
      errorStyle,
      containerStyle,
      labelStyle,
      inputStyle,
      leftIcon,
      onSubmitEditing,
      onFocus,
      onBlur: onBlurProp,
      blurOnSubmit,
    },
    ref,
  ) => {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={[styles.label, labelStyle]}>{label}</Text>
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            {leftIcon && <View style={styles.iconContainer}>{leftIcon}</View>}
            <Controller
              control={control}
              name={name}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  ref={ref}
                  style={[
                    styles.input,
                    leftIcon && styles.inputWithIcon,
                    error && styles.inputError,
                    inputStyle,
                  ]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={_e => {
                    onBlur?.();
                    onBlurProp?.();
                  }}
                  onFocus={onFocus}
                  placeholder={placeholder}
                  secureTextEntry={secureTextEntry}
                  keyboardType={keyboardType}
                  autoCapitalize={autoCapitalize}
                  autoCorrect={autoCorrect}
                  autoComplete={autoComplete}
                  returnKeyType={returnKeyType}
                  onSubmitEditing={onSubmitEditing}
                  placeholderTextColor="#999"
                  blurOnSubmit={blurOnSubmit}
                />
              )}
            />
          </View>
          {error && <Text style={[styles.errorText, errorStyle]}>{error}</Text>}
        </View>
      </View>
    );
  },
);

// Add display name for debugging
FormInput.displayName = 'FormInput';

export default FormInput;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: '#333',
  },
  inputContainer: {
    width: '100%',
  },
  iconContainer: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputWithIcon: {
    paddingLeft: 40,
  },
  inputError: {
    borderColor: 'red',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
});
