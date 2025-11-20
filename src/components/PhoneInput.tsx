import React, { forwardRef, useState, useImperativeHandle } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CountryPicker from 'react-native-country-picker-modal';
import { Country, CountryCode } from 'react-native-country-picker-modal';

interface PhoneInputProps extends Omit<TextInputProps, 'onChangeText'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onCountryChange?: (country: Country) => void;
  defaultCode?: CountryCode;
  error?: string;
  containerStyle?: object;
  labelStyle?: object;
  inputStyle?: object;
  errorStyle?: object;
}

// Define the ref type that only includes the methods we want to expose
type PhoneInputRef = {
  focus: () => void;
  blur: () => void;
  clear: () => void;
  isFocused: () => boolean;
};

const PhoneInput = forwardRef<PhoneInputRef, PhoneInputProps>(
  (
    {
      label,
      value,
      onChangeText,
      onCountryChange,
      defaultCode = 'US',
      error,
      containerStyle,
      labelStyle,
      inputStyle,
      errorStyle,
      ...props
    },
    ref,
  ) => {
    const [countryCode, setCountryCode] = useState<CountryCode>(
      defaultCode || 'US',
    );
    const [countryCallingCode, setCountryCallingCode] = useState('1');
    const [isCountryPickerVisible, setCountryPickerVisible] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const inputRef = React.useRef<TextInput>(null);

    // Expose only necessary methods to parent
    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      blur: () => inputRef.current?.blur(),
      clear: () => inputRef.current?.clear(),
      isFocused: () => inputRef.current?.isFocused() || false,
    }));

    const handleCountrySelect = (country: Country) => {
      setCountryCode(country.cca2);
      setCountryCallingCode(`+${country.callingCode[0]}`);
      onCountryChange?.(country);
      setCountryPickerVisible(false);
    };

    const handleFocus = () => {
      setIsFocused(true);
      props.onFocus?.(null as any);
    };

    const handleBlur = () => {
      setIsFocused(false);
      props.onBlur?.(null as any);
    };

    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={[styles.label, labelStyle]}>{label}</Text>
        <View
          style={[
            styles.inputContainer,
            isFocused && styles.inputFocused,
            error && styles.inputError,
          ]}
        >
          <TouchableOpacity
            style={styles.countryCodeButton}
            onPress={() => setCountryPickerVisible(true)}
          >
            <Text style={styles.countryCodeText}>{countryCallingCode}</Text>
            <Icon name="arrow-drop-down" size={20} color="#333" />
          </TouchableOpacity>

          <TextInput
            ref={inputRef}
            style={[styles.input, inputStyle]}
            value={value}
            onChangeText={onChangeText}
            keyboardType="phone-pad"
            placeholder="Phone number"
            placeholderTextColor="#999"
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />

          <SafeAreaView>
            <CountryPicker
              visible={isCountryPickerVisible}
              withFilter
              withFlag
              withCallingCode
              withAlphaFilter
              withCallingCodeButton
              withEmoji
              countryCode={countryCode}
              onSelect={handleCountrySelect}
              onClose={() => setCountryPickerVisible(false)}
              containerButtonStyle={styles.countryPickerButton}
            />
          </SafeAreaView>
        </View>
        {error && <Text style={[styles.errorText, errorStyle]}>{error}</Text>}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    height: 50,
  },
  inputFocused: {
    borderColor: '#4361EE',
  },
  inputError: {
    borderColor: '#FF3333',
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: '100%',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  countryCodeText: {
    fontSize: 16,
    color: '#333',
    marginRight: 4,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    // color: '#FF3333',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  countryPickerButton: {
    width: 0,
    height: 0,
    opacity: 0,
  },
});

export default PhoneInput;
