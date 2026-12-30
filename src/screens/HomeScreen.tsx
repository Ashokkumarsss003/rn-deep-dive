import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { useAppNavigation } from '../hooks/useAppNavigation'
import CustomBtn from '../components/CustomBtn';
import Screen from '../components/Screen';
import { printError, printLogs } from '../utils/HealperFunc';
import studentService from '../services/studentService';

const HomeScreen = () => {

    const navigation = useAppNavigation();

    useEffect(() => {
        const test = async () => {
            try {
                const res = await studentService.getStudents();
                printLogs("res.data", res.data)
            } catch (error) {
                printError("error", error)
            }
        }
        test()
    }, [])

    return (
        <Screen title='Home'>
            <Text>HomeScreen</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <CustomBtn btnStyle={{ width: "45%" }} title='Create Student' onPress={() => { navigation.navigate("CreateStudent") }} />
                <CustomBtn btnStyle={{ width: "45%" }} title='Students' onPress={() => { navigation.navigate("Students") }} />
            </View>
        </Screen >
    )
}

export default HomeScreen

const styles = StyleSheet.create({})