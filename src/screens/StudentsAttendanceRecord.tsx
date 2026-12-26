import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import CustomHeader from '../components/CustomHeader'

const StudentsAttendanceRecord = () => {
    return (
        <View style={{ flex: 1, }}>
            <CustomHeader title='Students Attendance Record' />
            <Text>StudentsAttendanceRecord</Text>
        </View>
    )
}

export default StudentsAttendanceRecord

const styles = StyleSheet.create({})