import { FlatList, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import CustomHeader from '../components/CustomHeader'
import Screen from '../components/Screen'
import { printError, printLogs } from '../utils/HealperFunc'
import { getAllStudentFees, StudentFees } from '../database/services/studentFeesService'

const StudentsFeesRecord = () => {
    const [studentsFeesRecord, setStudentsFeesRecord] = useState<StudentFees[]>([])
    const getStudentFeesRecordHandler = async () => {
        try {
            const res = await getAllStudentFees();
            printLogs("fees logs", res)
            setStudentsFeesRecord(res);
        } catch (error) {
            printError("Error in fetching student fees record", error)
        }
    }
    useEffect(() => {
        getStudentFeesRecordHandler()
    }, [])

    const renderItem = useCallback(({ item }: { item: StudentFees, index: number }) => {
        return <RenderStudentFeesCard item={item} key={item.id} />;
    }, []);
    const itemSeparatorComponent = useCallback(() => {
        return <View style={{ height: 20 }} />
    }, [])

    return (
        <Screen title='Students Fees Record'>
            <FlatList
                data={studentsFeesRecord}
                renderItem={renderItem}
                ItemSeparatorComponent={itemSeparatorComponent}
            />
        </Screen>
    )
}

export default StudentsFeesRecord

const styles = StyleSheet.create({})

const RenderStudentFeesCard = React.memo(({ item }: { item: StudentFees }) => {

    const formetDate = (date: string | Date) => {
        let str = "";
        str += new Date(date).getDate() + "-";
        str += new Date(date).getMonth() + 1 + "-";
        str += new Date(date).getFullYear();
        return str
    }

    return (
        <View style={{
            borderWidth: 0.5,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 15,
            backgroundColor: "#ded3d3",
            gap: 10.
        }}>
            <Text style={{ fontSize: 16, }}>Name: <Text style={{ fontWeight: "600" }}>{item.student_name}</Text></Text>
            <Text style={{ fontSize: 16, }}>Payment Mode: <Text style={{ fontWeight: "600" }}>{item.payment_mode}</Text></Text>
            <Text style={{ fontSize: 16, }}>Amount: <Text style={{ fontWeight: "600" }}>{item.amount}</Text></Text>
            <Text style={{ fontSize: 16, }}>Date: <Text style={{ fontWeight: "600" }}>{formetDate(item.payment_time)}</Text></Text>
            <Text style={{ fontSize: 16, }}>Valid From: <Text style={{ fontWeight: "600" }}>{formetDate(item.valid_from)}</Text></Text>
            <Text style={{ fontSize: 16, }}>Valid Till: <Text style={{ fontWeight: "600" }}>{formetDate(item.valid_to)}</Text></Text>
            {item.remarks && <Text style={{ fontSize: 16, }}>Remark: <Text style={{ fontWeight: "600" }}>{item.remarks}</Text></Text>}
        </View>
    )
})