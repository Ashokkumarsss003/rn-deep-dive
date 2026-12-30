import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'


const Stack = createNativeStackNavigator()
const AuthStack = () => {

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name='Login' component={LoginScreen} />
        </Stack.Navigator>
    )
}

export default AuthStack

const LoginScreen = () => {
    return (
        <View>
            <Text>Loginscreen</Text>
        </View>
    )
}

const styles = StyleSheet.create({})