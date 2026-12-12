import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS } from '../utils/constants';

interface Props extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string;
}

export default function FormField({ label, required, error, style, ...inputProps }: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.star}> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={COLORS.muted}
        accessibilityLabel={label}
        {...inputProps}
        style={[styles.input, !!error && styles.inputError, style]}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  star: { color: COLORS.danger },
  input: {
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, minHeight: 48, fontSize: 16, color: COLORS.text,
  },
  inputError: { borderColor: COLORS.danger },
  error: { color: COLORS.danger, marginTop: 4, fontSize: 12 },
});