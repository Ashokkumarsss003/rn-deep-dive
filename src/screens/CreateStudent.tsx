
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

import type { CreateStudentPayload } from '../api/type';

import { studentSchema } from '../validations/studentSchema';
import {
    insertStudent,
    updateStudentLocal,
    type StudentINLocalDB,
} from '../database/studentTable';

import { printError, printLogs } from '../utils/HealperFunc';
import { studentDummyData } from '../dummyData/studentsDummyData';

interface Props {
    route: {
        params?: StudentINLocalDB;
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

    // Populate form when editing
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

    // Save or update student locally
    const handleSubmit = async () => {
        if (loading) return;

        Keyboard.dismiss();

        const formData = {
            name: studentName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            father_name: fatherName.trim(),
            age: age.trim(),
            course: course.trim(),
        };

        // Validate form using Zod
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

            if (isEditMode && student) {
                // Update existing SQLite record
                await updateStudentLocal(student.local_id, payload);

                Alert.alert(
                    'Success',
                    `${payload.name} has been updated locally.`,
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.goBack(),
                        },
                    ],
                );
            } else {
                // Insert new SQLite record
                await insertStudent(payload);

                Alert.alert(
                    'Success',
                    `${payload.name} has been saved locally.`,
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

            printError('Local student submission error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Save bulk dummy data into SQLite
    const uploadBulkDataHandler = async () => {
        if (loading) return;

        try {
            setLoading(true);

            for (const student of studentDummyData) {
                await insertStudent(student);
            }

            printLogs('Bulk students saved locally:', studentDummyData);

            Alert.alert(
                'Success',
                'Bulk student data saved in local database.',
            );
        } catch (error) {
            printError('Local bulk insert error:', error);

            Alert.alert(
                'Failed',
                'Unable to save bulk student data locally.',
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
                                    : 'Saving Student...'
                                : isEditMode
                                    ? 'Update Student'
                                    : 'Create Student'
                        }
                        onPress={handleSubmit}
                    />

                    {!isEditMode && (
                        <CustomBtn
                            title="Save Bulk Data Locally"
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
