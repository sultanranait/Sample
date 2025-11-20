import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';

type PasswordInputProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  error?: string;
  returnKeyType?:
    | 'done'
    | 'go'
    | 'next'
    | 'search'
    | 'send'
    | 'none'
    | 'previous'
    | 'default'
    | 'join'
    | 'route'
    | 'yahoo'
    | 'emergency-call'
    | 'google';
  onSubmitEditing?: () => void;
  blurOnSubmit?: boolean;
  containerStyle?: object;
  labelStyle?: object;
  inputStyle?: object;
  errorStyle?: object;
  secureTextEntry?: boolean;
  rightIcon?: React.ReactNode;
  onFocus?: () => void;
  onBlur?: () => void;
};

export function PasswordInput<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = 'Password',
  error,
  returnKeyType = 'done',
  onSubmitEditing,
  blurOnSubmit = true,
  containerStyle = {},
  labelStyle = {},
  inputStyle = {},
  errorStyle = {},
  secureTextEntry,
  rightIcon,
  onFocus,
  onBlur: onBlurProp,
}: PasswordInputProps<T>) {
  const [show, setShow] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange, onBlur } }) => (
          <>
            <View
              style={[styles.inputContainer, error ? styles.inputError : null]}
            >
              <TextInput
                style={[styles.input, inputStyle]}
                value={value as string}
                onChangeText={onChange}
                onBlur={() => {
                  onBlur();
                  onBlurProp?.();
                }}
                onFocus={onFocus}
                secureTextEntry={
                  secureTextEntry !== undefined ? secureTextEntry : !show
                }
                placeholder={placeholder}
                placeholderTextColor="#999"
                returnKeyType={returnKeyType}
                onSubmitEditing={onSubmitEditing}
                blurOnSubmit={blurOnSubmit}
              />
              {rightIcon ? (
                rightIcon
              ) : (
                <TouchableOpacity
                  onPress={() => setShow(prev => !prev)}
                  style={styles.toggleButton}
                >
                  <Text style={styles.toggleText}>
                    {show ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            {error && (
              <Text style={[styles.errorText, errorStyle]}>{error}</Text>
            )}
          </>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    marginBottom: 4,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 6,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: '#333',
  },
  toggleButton: {
    padding: 8,
  },
  toggleText: {
    fontWeight: 'bold',
    color: '#007AFF',
  },
  inputError: {
    borderColor: 'red',
    borderRadius: 6,
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});
