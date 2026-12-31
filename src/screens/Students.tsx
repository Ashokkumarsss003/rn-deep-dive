
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Screen from '../components/Screen';
import studentService from '../services/studentService';
import { Student } from '../api/type';
import CustomBtn from '../components/CustomBtn';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useFocusEffect } from '@react-navigation/native';
import { getAllStudents, StudentINLocalDB } from '../database/studentTable';

const Students = () => {

    const navigation = useAppNavigation()

    const [students, setStudents] = useState<StudentINLocalDB[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    // Fetch all students
    const fetchStudents = useCallback(async (isRefreshing = false) => {
        try {
            if (isRefreshing) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError('');

            const response = await studentService.getStudents();

            // setStudents(response.data);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Unable to fetch students.';

            setError(message);
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);
    const loadStudents = async () => {
        try {
            setLoading(true);

            const data = await getAllStudents();

            setStudents(data);
        } catch (error) {
            console.log('Load local students error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch students when screen loads
    useFocusEffect(
        useCallback(() => {
            loadStudents();
        }, [])
    );

    // Pull to refresh
    const handleRefresh = () => {
        // fetchStudents(true);
    };

    const openStudentInEditMode = (student: StudentINLocalDB) => {
        navigation.navigate("CreateStudent", {...student})
    }

    // Student card
    const renderStudent = ({ item }: { item: StudentINLocalDB }) => {
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {item.name.charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    <View style={styles.nameContainer}>
                        <Text style={styles.studentName}>
                            {item.name}
                        </Text>
                        <Text style={styles.studentId}>
                            Student ID: {item.local_id}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Email</Text>
                    <Text style={styles.value}>{item.email}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Phone</Text>
                    <Text style={styles.value}>{item.phone}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Father's Name</Text>
                    <Text style={styles.value}>{item.father_name}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Age</Text>
                    <Text style={styles.value}>{item.age} years</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Course</Text>
                    <Text style={styles.value}>{item.course}</Text>
                </View>
                <CustomBtn title='Edit' onPress={() => openStudentInEditMode(item)} />
            </View>
        );
    };

    return (
        <Screen title="Students">
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#2563EB" />
                    <Text style={styles.statusText}>
                        Loading students...
                    </Text>
                </View>
            ) : error && students.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : (
                <FlatList
                    data={students}
                    renderItem={renderStudent}
                    keyExtractor={(item) => item.local_id.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={
                        students.length === 0
                            ? styles.emptyContainer
                            : styles.listContainer
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                        />
                    }
                    ListHeaderComponent={
                        <View style={styles.listHeader}>
                            <Text style={styles.heading}>
                                All Students
                            </Text>
                            <Text style={styles.count}>
                                Total Students: {students.length}
                            </Text>
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.centerContainer}>
                            <Text style={styles.emptyText}>
                                No students found.
                            </Text>
                        </View>
                    }
                />
            )}
        </Screen>
    );
};

export default Students;

const styles = StyleSheet.create({
    listContainer: {
        padding: 16,
        paddingBottom: 30,
    },
    emptyContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 16,
    },
    listHeader: {
        marginBottom: 16,
    },
    heading: {
        fontSize: 22,
        fontWeight: '700',
        color: '#111827',
    },
    count: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 5,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#2563EB',
    },
    nameContainer: {
        marginLeft: 12,
        flex: 1,
    },
    studentName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#111827',
    },
    studentId: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 3,
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 14,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 11,
    },
    label: {
        fontSize: 13,
        color: '#6B7280',
        flex: 1,
    },
    value: {
        fontSize: 13,
        fontWeight: '500',
        color: '#111827',
        flex: 1.5,
        textAlign: 'right',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    statusText: {
        marginTop: 10,
        color: '#6B7280',
        fontSize: 14,
    },
    emptyText: {
        fontSize: 16,
        color: '#6B7280',
    },
    errorText: {
        fontSize: 14,
        color: '#DC2626',
        textAlign: 'center',
    },
});
