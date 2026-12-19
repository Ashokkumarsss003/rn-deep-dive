import { StatusBar, StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { ThemeProvider, useThemeContext } from './src/utils/ThemeContext'
import { LoginProvider, useLoginContext } from './src/utils/LoginContaxt'
import Login from './src/screens/Login'
import Home from './src/screens/Home'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import LoadingScreen from './src/components/LoadingScreen'
import Toast from 'react-native-toast-message';
import { ToastContainer } from './src/components/ToastManager'

GoogleSignin.configure({
    webClientId: '978189973519-cuf62ruiqs86h0t97tn5ai5aauepo4tm.apps.googleusercontent.com',
});

const App = () => {
    return (
        <ThemeProvider>
            <LoginProvider>
                <Main />
            </LoginProvider>
        </ThemeProvider>
    )
}

export default App

const styles = StyleSheet.create({})

const Main = () => {
    const { colors, isDarkMode } = useThemeContext();
    const { isLogin, isLoading, loginUserData } = useLoginContext();

    const showScreen = useMemo(() => {
        if (isLoading) return <LoadingScreen isLoading />

        if (!(isLogin && loginUserData)) return <Login />
        else return <Home />
    }, [isLoading, isLogin, loginUserData])

    return (
        <SafeAreaProvider style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }}>

                <StatusBar animated barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
                {showScreen}
                <ToastContainer />
                {/* <Toast /> */}
            </SafeAreaView>
        </SafeAreaProvider>
    )
}
