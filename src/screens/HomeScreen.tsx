import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { useAppNavigation } from '../hooks/useAppNavigation'
import CustomBtn from '../components/CustomBtn';
import Screen from '../components/Screen';
import { printError, printLogs } from '../utils/HealperFunc';
import axiosInstance from '../api/axiosInstance';
import ENDPOINTS from '../api/endpoints';

const HomeScreen = () => {

    const navigation = useAppNavigation();

    useEffect(() => {
        const test = async () => {
            try {
                const res = await axiosInstance.get(ENDPOINTS.STUDENTS.GET_ALL);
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
            <CustomBtn title='Create Student' onPress={() => { navigation.navigate("CreateStudent") }} />
            <CustomBtn title='Students' onPress={() => { navigation.navigate("Students") }} />
        </Screen>
    )
}

export default HomeScreen

const styles = StyleSheet.create({})