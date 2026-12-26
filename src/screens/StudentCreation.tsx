
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native'

import Screen from '../components/Screen'
import CustomTextInput from '../components/CustomTextInput'
import { printError, printLogs } from '../utils/HealperFunc'
import {
    createStudentWithFees,
    generateStudentId,
    getAllStudent,
    Student,
} from '../database/services/studentService'
import { useThemeContext } from '../context/ThemeContaxt'

const StudentCreation = () => {
    const { colors } = useThemeContext()

    const [allStudents, setAllStudents] = useState<Student[]>([])
    const [showStudentModal, setShowStudentModal] = useState(false)
    const [selectedReferrer, setSelectedReferrer] = useState<Student | null>(null)
    const [searchStudent, setSearchStudent] = useState('')
    const [studentId, setStudentId] = useState('')
    const [loading, setLoading] = useState(false)

    // Student details
    const studentNameRef = useRef('')
    const fatherNameRef = useRef('')
    const studentPhoneRef = useRef('')
    const fatherPhoneRef = useRef('')
    const addressRef = useRef('')
    const aadhaarRef = useRef('')
    const studentFeesRef = useRef('')
    const referralStudentIdRef = useRef('')

    // Fee details
    const paymentModeRef = useRef<'Cash' | 'Online'>('Cash')
    const remarksRef = useRef('')

    const getAllStudentHandler = async () => {
        try {
            const generatedId = await generateStudentId()
            setStudentId(generatedId)

            const response = await getAllStudent()
            setAllStudents(response)
        } catch (error) {
            printError('Error in student fetching', error)
        }
    }

    useEffect(() => {
        getAllStudentHandler()
    }, [])

    const filteredStudents = useMemo(() => {
        const search = searchStudent.toLowerCase().trim()

        return allStudents.filter(student =>
            student.student_name.toLowerCase().includes(search) ||
            student.student_id.toLowerCase().includes(search)
        )
    }, [allStudents, searchStudent])

    const handleStudentCreation = async () => {
        try {
            const studentName = studentNameRef.current.trim()
            const fatherName = fatherNameRef.current.trim()
            const studentPhone = studentPhoneRef.current.trim()
            const fatherPhone = fatherPhoneRef.current.trim()
            const address = addressRef.current.trim()
            const fees = Number(studentFeesRef.current)

            if (
                !studentId ||
                !studentName ||
                !fatherName ||
                !studentPhone ||
                !fatherPhone ||
                !address ||
                !studentFeesRef.current.trim()
            ) {
                Alert.alert('Validation Error', 'Please fill all required fields.')
                return
            }

            if (studentPhone.length !== 10 || fatherPhone.length !== 10) {
                Alert.alert(
                    'Validation Error',
                    'Please enter valid 10-digit phone numbers.'
                )
                return
            }

            if (!Number.isFinite(fees) || fees <= 0) {
                Alert.alert('Validation Error', 'Please enter a valid fee amount.')
                return
            }

            setLoading(true)

            const todayDate = new Date()
            const startDate = todayDate.toISOString()

            const expiryDate = new Date(
                todayDate.getFullYear(),
                todayDate.getMonth() + 1,
                todayDate.getDate()
            ).toISOString()

            const response = await createStudentWithFees({
                student: {
                    student_name: studentName,
                    father_name: fatherName,
                    student_phone: studentPhone,
                    father_phone: fatherPhone,
                    address,
                    fees,
                    referral_student_id: selectedReferrer?.id ?? null,
                    membership_start_date: startDate,
                    membership_expiry_date: expiryDate,
                    photo_uri: null,
                    aadhaar_number: aadhaarRef.current.trim(),
                    registration_date: startDate,
                },
                fees: {
                    amount: fees,
                    payment_mode: paymentModeRef.current,
                    payment_time: startDate,
                    remarks: remarksRef.current.trim(),
                    valid_from: startDate,
                    valid_to: expiryDate,
                },
            })

            printLogs('Create student response:', response)

            Alert.alert('Success', 'Student created successfully!')

            // Clear form
            studentNameRef.current = ''
            fatherNameRef.current = ''
            studentPhoneRef.current = ''
            fatherPhoneRef.current = ''
            addressRef.current = ''
            aadhaarRef.current = ''
            studentFeesRef.current = ''
            referralStudentIdRef.current = ''
            remarksRef.current = ''
            paymentModeRef.current = 'Cash'

            setSelectedReferrer(null)

            await getAllStudentHandler()
        } catch (error) {
            printError('Error in student creation:', error)
            Alert.alert('Error', 'Unable to create student. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const closeStudentModal = () => {
        setShowStudentModal(false)
        setSearchStudent('')
    }

    return (
        <Screen title="Student Creation">
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Student ID */}
                    <View
                        style={[
                            styles.studentIdCard,
                            { backgroundColor: colors.buttonBgColor },
                        ]}
                    >
                        <View style={styles.studentIdInfo}>
                            <Text
                                style={[
                                    styles.studentIdLabel,
                                    { color: colors.buttonTextColor },
                                ]}
                            >
                                GENERATED STUDENT ID
                            </Text>

                            <Text
                                style={[
                                    styles.studentIdValue,
                                    { color: colors.buttonTextColor },
                                ]}
                            >
                                {studentId || 'Generating...'}
                            </Text>
                        </View>

                        <Text style={{ color: colors.buttonTextColor, fontSize: 25 }}>
                            #
                        </Text>
                    </View>

                    {/* Student Information */}
                    <View
                        style={[
                            styles.sectionCard,
                            { backgroundColor: colors.textInputBackgroundColor },
                        ]}
                    >
                        <SectionHeader
                            title="Student Information"
                            subtitle="Enter student's personal details"
                            textColor={colors.pageTextColor}
                        />

                        <CustomTextInput
                            placeholder="Student Name"
                            valueRef={studentNameRef}
                        />

                        <CustomTextInput
                            placeholder="Father Name"
                            valueRef={fatherNameRef}
                        />

                        <CustomTextInput
                            placeholder="Student Phone"
                            valueRef={studentPhoneRef}
                        />

                        <CustomTextInput
                            placeholder="Father Phone"
                            valueRef={fatherPhoneRef}
                        />

                        <CustomTextInput
                            placeholder="Address"
                            valueRef={addressRef}
                        />

                        <CustomTextInput
                            placeholder="Aadhaar Number (Optional)"
                            valueRef={aadhaarRef}
                        />
                    </View>

                    {/* Referral Information */}
                    <View
                        style={[
                            styles.sectionCard,
                            { backgroundColor: colors.textInputBackgroundColor },
                        ]}
                    >
                        <SectionHeader
                            title="Referral Information"
                            subtitle="Select the student who referred this student"
                            textColor={colors.pageTextColor}
                        />

                        <Text
                            style={[
                                styles.fieldLabel,
                                { color: colors.pageTextColor },
                            ]}
                        >
                            Referred By (Optional)
                        </Text>

                        <TouchableOpacity
                            activeOpacity={0.7}
                            style={[
                                styles.selectStudentButton,
                                {
                                    backgroundColor: colors.pageBgColor,
                                    borderColor: colors.pageTextColor,
                                },
                            ]}
                            onPress={() => setShowStudentModal(true)}
                        >
                            <View style={styles.referralContent}>
                                <View
                                    style={[
                                        styles.referralIcon,
                                        { backgroundColor: colors.buttonBgColor },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.referralIconText,
                                            { color: colors.buttonTextColor },
                                        ]}
                                    >
                                        {selectedReferrer
                                            ? selectedReferrer.student_name.charAt(0).toUpperCase()
                                            : '+'}
                                    </Text>
                                </View>

                                <View style={styles.referralTextContainer}>
                                    <Text
                                        numberOfLines={1}
                                        style={[
                                            styles.selectStudentText,
                                            { color: colors.textInputTextColor },
                                        ]}
                                    >
                                        {selectedReferrer
                                            ? selectedReferrer.student_name
                                            : 'Select Referring Student'}
                                    </Text>

                                    <Text
                                        style={[
                                            styles.referralSubText,
                                            { color: colors.placeholderTextColor },
                                        ]}
                                    >
                                        {selectedReferrer
                                            ? selectedReferrer.student_id
                                            : 'Tap to select a student'}
                                    </Text>
                                </View>
                            </View>

                            <Text style={{ color: colors.pageTextColor, fontSize: 18 }}>
                                ›
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Fee Information */}
                    <View
                        style={[
                            styles.sectionCard,
                            { backgroundColor: colors.textInputBackgroundColor },
                        ]}
                    >
                        <SectionHeader
                            title="Fee Information"
                            subtitle="Enter membership payment details"
                            textColor={colors.pageTextColor}
                        />

                        <CustomTextInput
                            placeholder="Monthly Fees"
                            valueRef={studentFeesRef}
                        />

                        <CustomTextInput
                            placeholder="Payment Mode (Cash)"
                            valueRef={paymentModeRef}
                        />

                        <CustomTextInput
                            placeholder="Remarks (Optional)"
                            valueRef={remarksRef}
                        />
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        style={[
                            styles.submitButton,
                            { backgroundColor: colors.buttonBgColor },
                            loading && styles.disabledButton,
                        ]}
                        onPress={handleStudentCreation}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={colors.buttonTextColor} />
                        ) : (
                            <Text
                                style={[
                                    styles.submitButtonText,
                                    { color: colors.buttonTextColor },
                                ]}
                            >
                                Create Student
                            </Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Referral Student Modal */}
            <Modal
                visible={showStudentModal}
                transparent
                animationType="slide"
                onRequestClose={closeStudentModal}
            >
                <View style={styles.modalOverlay}>
                    <View
                        style={[
                            styles.modalContainer,
                            { backgroundColor: colors.pageBgColor },
                        ]}
                    >
                        <View style={styles.modalHeader}>
                            <View style={styles.modalHeadingContainer}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: colors.pageTextColor },
                                    ]}
                                >
                                    Select Referring Student
                                </Text>

                                <Text
                                    style={[
                                        styles.modalSubtitle,
                                        { color: colors.placeholderTextColor },
                                    ]}
                                >
                                    Choose a student from the list
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={closeStudentModal}
                                style={[
                                    styles.closeButton,
                                    { backgroundColor: colors.textInputBackgroundColor },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.closeButtonText,
                                        { color: colors.pageTextColor },
                                    ]}
                                >
                                    ✕
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Search */}
                        <View
                            style={[
                                styles.searchContainer,
                                { backgroundColor: colors.textInputBackgroundColor },
                            ]}
                        >
                            <Text style={{ color: colors.placeholderTextColor }}>
                                ⌕
                            </Text>

                            <TextInput
                                style={[
                                    styles.searchInput,
                                    { color: colors.textInputTextColor },
                                ]}
                                placeholder="Search by student name or ID"
                                placeholderTextColor={colors.placeholderTextColor}
                                value={searchStudent}
                                onChangeText={setSearchStudent}
                            />
                        </View>

                        <Text
                            style={[
                                styles.resultCount,
                                { color: colors.placeholderTextColor },
                            ]}
                        >
                            {filteredStudents.length} students found
                        </Text>

                        <FlatList
                            data={filteredStudents}
                            keyExtractor={item => item.id.toString()}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <Text
                                    style={[
                                        styles.emptyText,
                                        { color: colors.placeholderTextColor },
                                    ]}
                                >
                                    No students found.
                                </Text>
                            }
                            renderItem={({ item }) => {
                                const isSelected = selectedReferrer?.id === item.id

                                return (
                                    <Pressable
                                        style={[
                                            styles.studentItem,
                                            {
                                                backgroundColor: isSelected
                                                    ? colors.textInputBackgroundColor
                                                    : 'transparent',
                                            },
                                        ]}
                                        onPress={() => {
                                            setSelectedReferrer(item)
                                            closeStudentModal()
                                        }}
                                    >
                                        <View
                                            style={[
                                                styles.studentAvatar,
                                                { backgroundColor: colors.buttonBgColor },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.avatarText,
                                                    { color: colors.buttonTextColor },
                                                ]}
                                            >
                                                {item.student_name.charAt(0).toUpperCase()}
                                            </Text>
                                        </View>

                                        <View style={styles.studentDetails}>
                                            <Text
                                                style={[
                                                    styles.studentName,
                                                    { color: colors.pageTextColor },
                                                ]}
                                            >
                                                {item.student_name}
                                            </Text>

                                            <Text
                                                style={[
                                                    styles.studentId,
                                                    { color: colors.placeholderTextColor },
                                                ]}
                                            >
                                                ID: {item.student_id}
                                            </Text>
                                        </View>

                                        {isSelected && (
                                            <Text
                                                style={[
                                                    styles.selectedIcon,
                                                    { color: colors.buttonBgColor },
                                                ]}
                                            >
                                                ✓
                                            </Text>
                                        )}
                                    </Pressable>
                                )
                            }}
                        />

                        <TouchableOpacity
                            style={[
                                styles.cancelButton,
                                { backgroundColor: colors.buttonBgColor },
                            ]}
                            onPress={closeStudentModal}
                        >
                            <Text
                                style={[
                                    styles.cancelText,
                                    { color: colors.buttonTextColor },
                                ]}
                            >
                                Close
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </Screen>
    )
}

const SectionHeader = ({
    title,
    subtitle,
    textColor,
}: {
    title: string
    subtitle: string
    textColor: string
}) => {
    return (
        <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
                {title}
            </Text>

            <Text style={[styles.sectionSubtitle, { color: textColor }]}>
                {subtitle}
            </Text>
        </View>
    )
}

export default StudentCreation

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    scrollContent: {
        paddingTop: 12,
        paddingBottom: 35,
        gap: 16,
    },

    studentIdCard: {
        padding: 18,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    studentIdInfo: {
        gap: 5,
    },

    studentIdLabel: {
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 1,
    },

    studentIdValue: {
        fontSize: 23,
        fontWeight: '800',
        letterSpacing: 1,
    },

    sectionCard: {
        padding: 15,
        borderRadius: 14,
        gap: 12,
    },

    sectionHeader: {
        marginBottom: 5,
        gap: 4,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },

    sectionSubtitle: {
        fontSize: 12,
        opacity: 0.7,
    },

    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: -5,
    },

    selectStudentButton: {
        minHeight: 65,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    referralContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    referralIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    referralIconText: {
        fontSize: 17,
        fontWeight: '700',
    },

    referralTextContainer: {
        flex: 1,
        gap: 4,
    },

    selectStudentText: {
        fontSize: 14,
        fontWeight: '600',
    },

    referralSubText: {
        fontSize: 11,
    },

    submitButton: {
        minHeight: 52,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 3,
    },

    disabledButton: {
        opacity: 0.6,
    },

    submitButtonText: {
        fontSize: 16,
        fontWeight: '700',
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'flex-end',
    },

    modalContainer: {
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 18,
        paddingBottom: 25,
        height: '75%',
    },

    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
    },

    modalHeadingContainer: {
        flex: 1,
        gap: 5,
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
    },

    modalSubtitle: {
        fontSize: 12,
    },

    closeButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },

    closeButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },

    searchContainer: {
        minHeight: 48,
        borderRadius: 10,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 10,
    },

    resultCount: {
        fontSize: 12,
        marginTop: 14,
        marginBottom: 5,
    },

    studentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 11,
        borderRadius: 10,
        marginBottom: 5,
        gap: 12,
    },

    studentAvatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 17,
        fontWeight: '700',
    },

    studentDetails: {
        flex: 1,
        gap: 4,
    },

    studentName: {
        fontSize: 14,
        fontWeight: '600',
    },

    studentId: {
        fontSize: 11,
    },

    selectedIcon: {
        fontSize: 20,
        fontWeight: '700',
        paddingHorizontal: 5,
    },

    emptyText: {
        textAlign: 'center',
        padding: 25,
        fontSize: 14,
    },

    cancelButton: {
        minHeight: 45,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },

    cancelText: {
        fontSize: 14,
        fontWeight: '700',
    },
})
