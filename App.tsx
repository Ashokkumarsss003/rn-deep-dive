import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { LoginProvider } from './src/context/LoginContext'
import { ThemeProvider, useThemeContext } from './src/context/ThemeContext'
import { SafeAreaView } from 'react-native-safe-area-context'
import AppNavigator from './src/navigation'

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

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            <AppNavigator />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({})