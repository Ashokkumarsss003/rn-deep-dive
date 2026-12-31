import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { LoginProvider } from './src/context/LoginContext'
import { ThemeProvider, useThemeContext } from './src/context/ThemeContext'
import { SafeAreaView } from 'react-native-safe-area-context'
import AppNavigator from './src/navigation'
import { createStudentTable } from './src/database/studentTable'
import NetInfo from '@react-native-community/netinfo';
import { syncPendingStudents } from './src/sync/syncManager'

const App = () => {

    return (
        <LoginProvider>
            <ThemeProvider>
                <Main />
            </ThemeProvider>
        </LoginProvider>
    )
}

export default App

const Main = () => {
    const { colors } = useThemeContext()
    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const initializeApp = async () => {
            try {
                // Initialize SQLite first
                await createStudentTable();

                console.log('Database initialized successfully');

                // Listen for internet connectivity
                unsubscribe = NetInfo.addEventListener(state => {
                    const isOnline =
                        state.isConnected === true &&
                        state.isInternetReachable !== false;

                    if (isOnline) {
                        console.log('Internet connected. Starting sync...');

                        syncPendingStudents().catch(error => {
                            console.error('Auto sync failed:', error);
                        });
                    }
                });
            } catch (error) {
                console.error('App initialization failed:', error);
            }
        };

        initializeApp();

        return () => {
            unsubscribe?.();
        };
    }, []);
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            <AppNavigator />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({})