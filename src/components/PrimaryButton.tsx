import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { COLORS } from '../utils/constants';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function PrimaryButton({
  title, onPress, variant = 'primary', loading = false, disabled = false, style,
}: Props) {
  const inactive = disabled || loading;
  const isSecondary = variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'danger' && styles.danger,
        isSecondary && styles.secondary,
        (pressed || inactive) && styles.dim,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={isSecondary ? COLORS.primary : '#fff'} />
      ) : (
        <Text style={[styles.text, isSecondary && styles.textSecondary]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: COLORS.primary },
  danger: { backgroundColor: COLORS.danger },
  secondary: { backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.primary },
  dim: { opacity: 0.6 },
  text: { color: '#fff', fontSize: 16, fontWeight: '600' },
  textSecondary: { color: COLORS.primary },
});