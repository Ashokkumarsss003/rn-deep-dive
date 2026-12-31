import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { useAppNavigation } from '../hooks/useAppNavigation'
import CustomBtn from '../components/CustomBtn';
import Screen from '../components/Screen';
import { printError, printLogs } from '../utils/HealperFunc';
import studentService from '../services/studentService';

import {
    insertStudent,
    getAllStudents,
} from '../database/studentTable';


const HomeScreen = () => {

    const navigation = useAppNavigation();

    return (
        <Screen title='Home'>
            <Text>HomeScreen</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <CustomBtn btnStyle={{ width: "45%" }} title='Create Student' onPress={() => { navigation.navigate("CreateStudent") }} />
                <CustomBtn btnStyle={{ width: "45%" }} title='Students' onPress={() => { navigation.navigate("Students") }} />
            </View>
            {/* <CustomBtn title='testSQLite' onPress={testSQLite} /> */}
        </Screen >
    )
}

export default HomeScreen

const styles = StyleSheet.create({})


const testSQLite = async () => {
    try {
        await insertStudent({
            name: 'Ashok Kumar',
            email: 'ashok@example.com',
            phone: '9876543210',
            father_name: 'Test Father',
            age: 25,
            course: 'React Native',
        });

        const students = await getAllStudents();

        console.log('Local students:', students);
    } catch (error) {
        console.log('SQLite test failed:', error);
    }
};