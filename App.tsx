import { StatusBar, StyleSheet } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppProvider } from './src/components/AppContext'
import Main from './Main'
import { ThemeProvider } from './src/components/ThemeContaxt'
const App = () => {
    return (
        <AppProvider>
            <ThemeProvider>
                <Main />
            </ThemeProvider>
        </AppProvider>
    )
}

export default App

const styles = StyleSheet.create({})