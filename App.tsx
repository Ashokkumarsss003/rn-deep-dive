import { BackHandler, StatusBar, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useMemo } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import Main from './src/screens/Main'
import { ThemeContaxtProvider, useTheme } from './src/components/ThemeContaxt'
import Profile from './src/screens/Profile'
import Error from './src/screens/Error'
import Other from './src/screens/Other'

const App = () => {
    return (
        <ThemeContaxtProvider>
            <HelperComponent />
        </ThemeContaxtProvider>
    )
}

export default App

const HelperComponent = () => {
    const { colors, theme, hideStatusBar, currentScreen, goBack } = useTheme()
    const barStyle = useMemo(() => (theme === "dark" ? "light-content" : "dark-content"), [theme])
    console.log("currentScreen currentScreen", currentScreen);
    const showUpdatedScreen: React.ReactElement = useMemo(() => {
        if (currentScreen["HomeScreen"]) {
            return <Main />
        } else if (currentScreen["Profile"]) {
            return <Profile props={currentScreen["Profile"]} />
        } else if (currentScreen["Other"]) {
            return <Other props={currentScreen["Other"]} />
        } else {
            return <Error />
        }
    }, [currentScreen]);

    useEffect(() => {
        const suscription = BackHandler.addEventListener("hardwareBackPress", () => {
            goBack();
            return true;
        })
        return () => {
            suscription.remove()
        }
    }, [])

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            <StatusBar barStyle={barStyle} animated hidden={hideStatusBar} />
            {showUpdatedScreen}
        </SafeAreaView>
    )
}