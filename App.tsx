import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDb } from './src/db/database';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import PrimaryButton from './src/components/PrimaryButton';
import { COLORS } from './src/utils/constants';

type DbState = 'loading' | 'ready' | 'error';

export default function App() {
  const [dbState, setDbState] = useState<DbState>('loading');

  const initDb = useCallback(async () => {
    setDbState('loading');
    try {
      await getDb(); // opens the DB and runs pending migrations
      setDbState('ready');
    } catch (e) {
      console.error('Database initialisation failed', e);
      setDbState('error');
    }
  }, []);

  useEffect(() => { initDb(); }, [initDb]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {dbState === 'loading' && (
        <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      )}
      {dbState === 'error' && (
        <View style={styles.center}>
          <Text style={styles.title}>Could not open the local database</Text>
          <Text style={styles.msg}>Please try again. If the problem continues, restart the app.</Text>
          <PrimaryButton title="Retry" onPress={initDb} style={styles.btn} />
        </View>
      )}
      {dbState === 'ready' && (
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  msg: { marginTop: 8, color: COLORS.muted, textAlign: 'center' },
  btn: { marginTop: 20, alignSelf: 'stretch' },
});