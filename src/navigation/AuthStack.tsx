import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useLoginContext } from '../context/LoginContext'
import Screen from '../components/Screen'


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
    const { loginHandler } = useLoginContext()

    useEffect(() => {
        let intervel = setTimeout(() => {
            loginHandler()
        }, 3000)

        return () => clearImmediate(intervel)
    }, [])
    return (
        <Screen title='Loginscreen'>
            <Text>Loginscreen</Text>
        </Screen>
    )
}

const styles = StyleSheet.create({})