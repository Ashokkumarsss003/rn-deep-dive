import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import HomeScreen from '../screens/HomeScreen';
import StudentsFeesRecord from '../screens/StudentsFeesRecord';
import StudentsAttendanceRecord from '../screens/StudentsAttendanceRecord';
import StudentsRecord from '../screens/StudentsRecord';
import StudentProfile from '../screens/StudentProfile';
import StudentFeesRecord from '../screens/StudentFeesRecord';
import StudentAttendanceRecord from '../screens/StudentAttendanceRecord';
import StudentCreation from '../screens/StudentCreation';

const Stack = createNativeStackNavigator();
const HomeStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name='Home' component={HomeScreen} />
            <Stack.Screen name='Student Creation' component={StudentCreation} />
            <Stack.Screen name='Students Record' component={StudentsRecord} />
            <Stack.Screen name='Students Fees Record' component={StudentsFeesRecord} />
            <Stack.Screen name='Students Attendance Record' component={StudentsAttendanceRecord} />
            <Stack.Screen name='Student Profile' component={StudentProfile} />
            <Stack.Screen name='Student Fees Record' component={StudentFeesRecord} />
            <Stack.Screen name='Student Attendance Record' component={StudentAttendanceRecord} />
        </Stack.Navigator>
    )
}

export default HomeStack

const styles = StyleSheet.create({})