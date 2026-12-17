import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useMemo } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import Regis from './src/screens/Regis';
import { useApp } from './src/components/AppContext';
import { useTheme } from './src/components/ThemeContaxt';
import ErrorBoundary from './src/components/ErrorBoundary';
import Profile from './src/screens/Profile';
import SecondaryScreen from './src/screens/SecondaryScreen';

const Main = () => {
    const { isAuthorized, isRegistered, fetchRegistrationStatus, showScreen } = useApp();
    const { theme, colors } = useTheme();

    useEffect(() => {
        fetchRegistrationStatus();
    }, [])

    const screen = useMemo(() => {
        switch (isRegistered) {
            case null:
                return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <ActivityIndicator size={"large"} />
                </View>
            case false:
                return <Regis />;
        }
        switch (isAuthorized) {
            case true:
                switch (showScreen) {
                    case "profile":
                        return (<ErrorBoundary>
                            <Profile />
                        </ErrorBoundary>);
                    case "secondaryScreen":
                        return (<ErrorBoundary>
                            <SecondaryScreen />
                        </ErrorBoundary>)
                    default:
                        return (<ErrorBoundary>
                            <Home />
                        </ErrorBoundary>);
                }
            // return <Home />
            default:
                return <Login />
        }
    }, [isRegistered, isAuthorized])

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.pageBgColor }} >
            <StatusBar barStyle={theme === "dark" ? 'light-content' : 'dark-content'} />
            {screen}
        </SafeAreaView>
    )
}

export default Main

const styles = StyleSheet.create({})