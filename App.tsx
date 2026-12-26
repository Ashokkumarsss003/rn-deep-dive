import { ActivityIndicator, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { initDatabase } from './src/database'
import { LoginProvider } from './src/context/LoginContext'
import { ThemeProvider, useThemeContext } from './src/context/ThemeContaxt'
import AppNavigator from './src/navigation'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'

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
    const [isReady, setIsReady] = useState(false);
    const { colors } = useThemeContext()
    useEffect(() => {
        const initialize = async () => {
            try {
                await initDatabase()
                setIsReady(true);
            } catch (error) {
                console.error("Database initialization failed:", error)
            }
        };
        initialize()
    }, [])

    if (!isReady) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        )
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            <AppNavigator />
        </SafeAreaView>
    )
}