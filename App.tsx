import { StatusBar, StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
import { withStallion } from 'react-native-stallion';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Login from './src/screens/Login';
import { LoginProvider, useLoginContext } from './src/utils/LoginContext';
import Home from './src/screens/Home';
import { ThemeProvider, useThemeContext } from './src/utils/ThemeContext';


const App = () => {
    return (
        <ThemeProvider>
            <LoginProvider>
                <Main />
            </LoginProvider>
        </ThemeProvider>
    )
}

const Main = () => {
    const { isAuthorizeUser } = useLoginContext()
    const { colors, isDarkMode } = useThemeContext()
    const showScreen = useMemo(() => {
        switch (isAuthorizeUser) {
            case null:
                return <Login />
            default:
                return <Home />
        }
    }, [isAuthorizeUser])

    return (
        <SafeAreaProvider>
            <StatusBar animated barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor, paddingHorizontal: 10 }}>
                {showScreen}
            </SafeAreaView>
        </SafeAreaProvider>
    )
}

export default withStallion(App)

const styles = StyleSheet.create({})