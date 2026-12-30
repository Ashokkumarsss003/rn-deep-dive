import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import HomeScreen from '../screens/HomeScreen';
import CreateStudent from '../screens/CreateStudent';
import Students from '../screens/Students';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const HomeStack = () => {
    return (
        <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{ headerShown: false }}
        >
            <Stack.Screen name='Home' component={HomeScreen} />
            <Stack.Screen name='CreateStudent' component={CreateStudent} />
            <Stack.Screen name='Students' component={Students} />
        </Stack.Navigator>
    )
}

export default HomeStack;
const styles = StyleSheet.create({})