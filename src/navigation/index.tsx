import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { useLoginContext } from '../context/LoginContext'
import HomeStack from './HomeStack'
import AuthStack from './AuthStack'

const AppNavigator = () => {
    const { isLogin } = useLoginContext()
    return (
        <NavigationContainer>
            {isLogin ? <HomeStack /> : <AuthStack />}
        </NavigationContainer>
    )
}

export default AppNavigator

const styles = StyleSheet.create({})