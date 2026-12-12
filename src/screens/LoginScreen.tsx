import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS, LOCKOUT_SECONDS, MAX_PIN_ATTEMPTS, PIN_LENGTH } from '../utils/constants';

export default function LoginScreen() {
  const { login } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());

  // Countdown while locked out
  useEffect(() => {
    if (!lockedUntil) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockedUntil) {
        setLockedUntil(null);
        setAttempts(0);
        setError('');
      }
    }, 500);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const secondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
  const locked = secondsLeft > 0;

  const handleSubmit = () => {
    if (locked) return;
    if (pin.length !== PIN_LENGTH) {
      setError(`Enter the ${PIN_LENGTH}-digit PIN`);
      return;
    }
    if (login(pin)) return; // navigator switches to Dashboard automatically

    const next = attempts + 1;
    setAttempts(next);
    setPin('');
    if (next >= MAX_PIN_ATTEMPTS) {
      const t = Date.now();
      setNow(t);
      setLockedUntil(t + LOCKOUT_SECONDS * 1000);
      setError('');
    } else {
      setError(`Incorrect PIN. ${MAX_PIN_ATTEMPTS - next} attempt(s) left.`);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.title}>Visitor Registration</Text>
        <Text style={styles.subtitle}>Admin access</Text>

        <TextInput
          value={pin}
          onChangeText={t => { setPin(t.replace(/\D/g, '')); setError(''); }}
          placeholder="Enter PIN"
          placeholderTextColor={COLORS.muted}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={PIN_LENGTH}
          editable={!locked}
          onSubmitEditing={handleSubmit}
          style={[styles.input, !!error && styles.inputError]}
          accessibilityLabel="Admin PIN"
        />

        {locked ? (
          <Text style={styles.error}>Too many attempts. Try again in {secondsLeft}s.</Text>
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : null}

        <PrimaryButton title="Unlock" onPress={handleSubmit} disabled={locked} style={styles.btn} />
        <Text style={styles.hint}>Demo build: see the README for the demo PIN.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 24, elevation: 3 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  subtitle: { color: COLORS.muted, textAlign: 'center', marginBottom: 20, marginTop: 4 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14,
    height: 52, fontSize: 22, letterSpacing: 8, textAlign: 'center', color: COLORS.text,
  },
  inputError: { borderColor: COLORS.danger },
  error: { color: COLORS.danger, marginTop: 8, textAlign: 'center' },
  btn: { marginTop: 16 },
  hint: { marginTop: 14, color: COLORS.muted, fontSize: 12, textAlign: 'center' },
});