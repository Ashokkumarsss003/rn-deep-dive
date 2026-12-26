
import React, { useMemo, useCallback, useState, useEffect } from 'react'
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ScrollView,
    Alert,
} from 'react-native'

import Screen from '../components/Screen'
import { useLoginContext } from '../context/LoginContext'
import { useThemeContext } from '../context/ThemeContaxt'
import { checkIn, checkOut, StudentAttendance, getStudentAttendance, getAllStudentAttendanceRecord, deleteAllStudentAttendanceEntery } from '../database/services/studentAttendanceSetvice'
import { formatTime, printError, printLogs } from '../utils/HealperFunc'
import CustomBtn from '../components/CustomBtn'

interface ModuleItem {
    title: string
    subtitle: string
    icon: string
    route: string
}

const HomeScreen = ({ navigation }: any) => {
    const { studentInfo: studentData, isLibrerean: isLibrarian } = useLoginContext()
    const { colors } = useThemeContext();

    const [studentAttendance, setStudentAttendance] = useState<StudentAttendance | null>(null)

    const checkStudentAttendance = async () => {
        try {
            if (!studentData || isLibrarian) return;
            let data = await getStudentAttendance(studentData.id);
            setStudentAttendance(data)
        } catch (error) {
            printError("Error in fetching student attendance", error)
        }
    }

    useEffect(() => {
        if (!isLibrarian) {
            checkStudentAttendance()
        }
    }, [isLibrarian])
    useEffect(() => {
        if (studentAttendance) {
            printLogs("studentAttendance", studentAttendance)
        }
    }, [studentAttendance])
    const handleCheckIn = async () => {
        try {
            if (!studentData || isLibrarian) return;
            let attendanceId = await checkIn(studentData?.id, "Student");
            Alert.alert("Successfuly", `Check in marked!${attendanceId}`)
        } catch (error) {
            printError("Error in check in api", error)
        } finally {
            checkStudentAttendance()
        }
    }
    const handleCheckOut = async () => {
        try {
            if (!studentData || isLibrarian) return;
            let attendanceId = await checkOut(studentData?.id);
            Alert.alert("Successfuly", `Check out marked!${attendanceId}`)
        } catch (error) {
            printError("Error in check out api", error)
        } finally {
            checkStudentAttendance()
        }
    }

    const librarianModules: ModuleItem[] = [
        {
            title: 'Students Record',
            subtitle: 'View and manage students',
            icon: '👨‍🎓',
            route: 'Students Record',
        },
        {
            title: 'Student Creation',
            subtitle: 'Register a new student',
            icon: '➕',
            route: 'Student Creation',
        },
        {
            title: 'Fees Records',
            subtitle: 'Manage student payments',
            icon: '💰',
            route: 'Students Fees Record',
        },
        {
            title: 'Attendance Records',
            subtitle: 'View student attendance',
            icon: '📅',
            route: 'Students Attendance Record',
        },
    ]

    const studentModules: ModuleItem[] = [
        {
            title: 'Check In',
            subtitle: `${formatTime(studentAttendance?.check_in ?? null) || "Mark your daily entry"}`,
            icon: '🟢',
            route: 'Student Check In',
        },
        {
            title: 'Check Out',
            subtitle: `${formatTime(studentAttendance?.check_out ?? null) || 'Mark your daily exit'}`,
            icon: '🔴',
            route: 'Student Check Out',
        },
        {
            title: 'My Fees',
            subtitle: 'View your submitted fees',
            icon: '💳',
            route: 'Student Fees Record',
        },
        {
            title: 'My Attendance',
            subtitle: 'View your daily attendance',
            icon: '📅',
            route: 'Student Attendance Record',
        },
    ]

    const modules = useMemo(
        () => isLibrarian ? librarianModules : studentModules,
        [isLibrarian, studentAttendance]
    )

    const handleModulePress = useCallback((item: ModuleItem) => {
        if (item.route === "Student Check In") {
            handleCheckIn()
            return;
        }
        if (item.route === "Student Check Out") {
            handleCheckOut()
            return;
        }
        navigation.navigate(item.route, {
            id: studentData?.id,
        })
    }, [navigation, studentData])

    return (
        <Screen title="Home">
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Welcome Section */}
                <View
                    style={[
                        styles.welcomeCard,
                        { backgroundColor: colors.primaryColor },
                    ]}
                >
                    <Text style={styles.welcomeLabel}>
                        Welcome back,
                    </Text>

                    <Text style={styles.userName}>
                        {isLibrarian
                            ? 'Librarian'
                            : studentData?.student_name || 'Student'}
                    </Text>

                    <Text style={styles.welcomeDescription}>
                        {isLibrarian
                            ? 'Manage your library and students from here.'
                            : 'Manage your library activities from here.'}
                    </Text>

                    <View style={styles.roleBadge}>
                        <Text style={styles.roleBadgeText}>
                            {isLibrarian ? 'LIBRARIAN' : 'STUDENT'}
                        </Text>
                    </View>
                </View>

                {/* Modules Heading */}
                <View style={styles.sectionHeader}>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: colors.pageTextColor },
                        ]}
                    >
                        {isLibrarian ? 'Library Management' : 'My Activities'}
                    </Text>

                    <Text
                        style={[
                            styles.sectionSubtitle,
                            { color: colors.secondaryTextColor },
                        ]}
                    >
                        {isLibrarian
                            ? 'Choose a module to manage your library.'
                            : 'Choose an activity to continue.'}
                    </Text>
                </View>

                {/* Module Grid */}
                <View style={styles.moduleContainer}>
                    {modules.map((item, index) => (
                        <TouchableOpacity
                            key={item.route}
                            activeOpacity={0.75}
                            onPress={() => handleModulePress(item)}
                            style={[
                                styles.moduleCard,
                                {
                                    backgroundColor: colors.cardBgColor,
                                    borderColor: colors.cardBorderColor,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.iconContainer,
                                    { backgroundColor: colors.selectedBgColor },
                                ]}
                            >
                                <Text style={styles.moduleIcon}>
                                    {item.icon}
                                </Text>
                            </View>

                            <Text
                                style={[
                                    styles.moduleTitle,
                                    { color: colors.pageTextColor },
                                ]}
                            >
                                {item.title}
                            </Text>

                            <Text
                                style={[
                                    styles.moduleSubtitle,
                                    { color: colors.secondaryTextColor },
                                ]}
                            >
                                {item.subtitle}
                            </Text>

                            <Text
                                style={[
                                    styles.arrow,
                                    { color: colors.primaryColor },
                                ]}
                            >
                                View →
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Student ID */}
                {!isLibrarian && studentData?.student_id && (
                    <View
                        style={[
                            styles.studentInfo,
                            {
                                backgroundColor: colors.cardBgColor,
                                borderColor: colors.cardBorderColor,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.studentInfoLabel,
                                { color: colors.secondaryTextColor },
                            ]}
                        >
                            Your Student ID
                        </Text>

                        <Text
                            style={[
                                styles.studentInfoValue,
                                { color: colors.primaryColor },
                            ]}
                        >
                            {studentData.student_id}
                        </Text>
                    </View>
                )}
                <CustomBtn
                    title='Delete All Attendance Record'
                    onPress={deleteAllStudentAttendanceEntery}
                />
                <CustomBtn
                    title='Get All Attendance Record'
                    onPress={getAllStudentAttendanceRecord}
                />
            </ScrollView>
        </Screen>
    )
}

export default HomeScreen

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 25,
    },
    welcomeCard: {
        borderRadius: 18,
        padding: 22,
        marginTop: 12,
        marginBottom: 28,
    },
    welcomeLabel: {
        color: '#FFFFFF',
        fontSize: 14,
        opacity: 0.9,
    },
    userName: {
        color: '#FFFFFF',
        fontSize: 25,
        fontWeight: '800',
        marginTop: 5,
    },
    welcomeDescription: {
        color: '#FFFFFF',
        fontSize: 13,
        opacity: 0.9,
        marginTop: 8,
    },
    roleBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 16,
    },
    roleBadgeText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.7,
    },
    sectionHeader: {
        marginBottom: 18,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: '800',
    },
    sectionSubtitle: {
        fontSize: 13,
        marginTop: 5,
    },
    moduleContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 14,
    },
    moduleCard: {
        width: '48%',
        minHeight: 165,
        borderRadius: 15,
        borderWidth: 1,
        padding: 14,
        justifyContent: 'flex-start',
    },
    iconContainer: {
        width: 45,
        height: 45,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    moduleIcon: {
        fontSize: 23,
    },
    moduleTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    moduleSubtitle: {
        fontSize: 11,
        marginTop: 5,
        lineHeight: 16,
    },
    arrow: {
        fontSize: 12,
        fontWeight: '700',
        marginTop: 12,
    },
    studentInfo: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginTop: 22,
    },
    studentInfoLabel: {
        fontSize: 12,
    },
    studentInfoValue: {
        fontSize: 18,
        fontWeight: '800',
        marginTop: 5,
    },
})
