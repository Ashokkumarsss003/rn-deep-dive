
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Keyboard,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';

import Screen from '../components/Screen';
import CustomTextInput from '../components/CustomTextInput';
import CustomBtn from '../components/CustomBtn';

import type { CreateStudentPayload, Student } from '../api/type';

import studentService from '../services/studentService';
import { studentSchema } from '../validations/studentSchema';

import { printError, printLogs } from '../utils/HealperFunc';
import { studentDummyData } from '../dummyData/studentsDummyData';

interface Props {
    route: {
        params?: Student;
    };
    navigation: {
        goBack: () => void;
    };
}

const CreateStudent = ({ route, navigation }: Props) => {
    const student = route?.params;

    const isEditMode = Boolean(student);

    const [loading, setLoading] = useState(false);

    // Form states
    const [studentName, setStudentName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [fatherName, setFatherName] = useState('');
    const [age, setAge] = useState('');
    const [course, setCourse] = useState('');

    // Populate form when editing a student
    useEffect(() => {
        if (student) {
            setStudentName(student.name ?? '');
            setEmail(student.email ?? '');
            setPhone(student.phone ?? '');
            setFatherName(student.father_name ?? '');
            setAge(String(student.age ?? ''));
            setCourse(student.course ?? '');
        }
    }, [student]);

    // Create or Update Student
    const handleSubmit = async () => {
        if (loading) return;

        Keyboard.dismiss();

        // Get form data
        const formData = {
            name: studentName,
            email,
            phone,
            father_name: fatherName,
            age,
            course,
        };

        // Zod validation
        const validation = studentSchema.safeParse(formData);

        if (!validation.success) {
            Alert.alert(
                'Validation Error',
                validation.error.issues[0]?.message ||
                'Please check your input.',
            );
            return;
        }

        const payload: CreateStudentPayload = validation.data;

        try {
            setLoading(true);

            let response: Student;

            if (isEditMode && student) {
                // Update existing student
                response = await studentService.updateStudent(
                    student.id,
                    payload,
                );

                Alert.alert(
                    'Success',
                    `${response.name} has been updated successfully.`,
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.goBack(),
                        },
                    ],
                );
            } else {
                // Create new student
                response = await studentService.createStudent(payload);

                Alert.alert(
                    'Success',
                    `${response.name} has been created successfully.`,
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.goBack(),
                        },
                    ],
                );
            }

        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.';

            Alert.alert('Failed', message);

            printError('Student submission error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Upload bulk student data
    const uploadBulkDataHandler = async () => {
        try {
            setLoading(true);

            const response = await studentService.uploadBulkStudents(
                studentDummyData,
            );

            printLogs('Bulk upload response:', response);

            Alert.alert(
                'Success',
                'Bulk student data uploaded successfully.',
            );
        } catch (error) {
            printError('Bulk upload error:', error);

            Alert.alert(
                'Failed',
                'Unable to upload bulk student data.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Screen title={isEditMode ? 'Update Student' : 'Create Student'}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.container}
            >
                <View style={styles.form}>

                    <CustomTextInput
                        placeholder="Student Name"
                        value={studentName}
                        onChangeText={setStudentName}
                    />

                    <CustomTextInput
                        placeholder="Email Address"
                        value={email}
                        onChangeText={setEmail}
                    />

                    <CustomTextInput
                        placeholder="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                    />

                    <CustomTextInput
                        placeholder="Father Name"
                        value={fatherName}
                        onChangeText={setFatherName}
                    />

                    <CustomTextInput
                        placeholder="Age"
                        value={age}
                        onChangeText={setAge}
                    />

                    <CustomTextInput
                        placeholder="Course (e.g. CSE)"
                        value={course}
                        onChangeText={setCourse}
                    />

                    <CustomBtn
                        title={
                            loading
                                ? isEditMode
                                    ? 'Updating Student...'
                                    : 'Creating Student...'
                                : isEditMode
                                    ? 'Update Student'
                                    : 'Create Student'
                        }
                        onPress={handleSubmit}
                    />

                    {!isEditMode && (
                        <CustomBtn
                            title="Upload Bulk Data"
                            onPress={uploadBulkDataHandler}
                        />
                    )}

                </View>
            </ScrollView>
        </Screen>
    );
};

export default CreateStudent;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 16,
    },
    form: {
        gap: 16,
    },
});
