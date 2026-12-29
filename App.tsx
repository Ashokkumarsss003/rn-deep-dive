import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const App = () => {
    return (
        <Main />
    )
}

export default App

const styles = StyleSheet.create({})

const Main = () => {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "lightgray" }}>
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                <Text>Helllo</Text>
            </View>
        </SafeAreaView>
    )
}