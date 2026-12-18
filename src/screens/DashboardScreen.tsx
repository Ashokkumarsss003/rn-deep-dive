import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { countVisitors } from '../db/visitorRepository';
import { useAuth } from '../context/AuthContext';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../utils/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export default function DashboardScreen({ navigation }: Props) {
  const { logout } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // Refresh the count every time the screen regains focus (e.g. after saving a visitor)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      countVisitors()
        .then(c => { if (active) { setCount(c); setLoadFailed(false); } })
        .catch(() => { if (active) setLoadFailed(true); });
      return () => { active = false; };
    }, []),
  );

  const confirmLogout = () =>
    Alert.alert('Log out', 'Return to the PIN screen?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <View style={styles.container}>
      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Total visitors</Text>
        <Text style={styles.statValue}>{loadFailed ? '-' : count ?? '...'}</Text>
        {loadFailed && <Text style={styles.error}>Could not load the count.</Text>}
      </View>

      <PrimaryButton title="Add Visitor" onPress={() => navigation.navigate('AddVisitor')} style={styles.btn} />
      <PrimaryButton title="Visitor List" variant="secondary" onPress={() => navigation.navigate('VisitorList')} style={styles.btn} />
      <PrimaryButton title="Log out" variant="danger" onPress={confirmLogout} style={styles.logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: COLORS.background },
  statCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 24, elevation: 2 },
  statLabel: { color: COLORS.muted, fontSize: 14 },
  statValue: { fontSize: 44, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  error: { color: COLORS.danger, marginTop: 6 },
  btn: { marginBottom: 12 },
  logout: { marginTop: 'auto' },
});