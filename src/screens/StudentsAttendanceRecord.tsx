import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View,
    RefreshControl,
} from 'react-native';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import CustomHeader from '../components/CustomHeader';
import { printError } from '../utils/HealperFunc';
import { getAllStudentAttendanceRecord, StudentAttendance } from '../database/services/studentAttendanceSetvice';
import { useThemeContext } from '../context/ThemeContaxt';

const StudentsAttendanceRecord = () => {
    const { colors } = useThemeContext();

    const [attendanceRecords, setAttendanceRecords] = useState<StudentAttendance[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    // Fetch all attendance records
    const fetchAllStudentAttendanceRecord = useCallback(async () => {
        try {
            setLoading(true);

            const res = await getAllStudentAttendanceRecord();

            setAttendanceRecords(res);
        } catch (error) {
            printError('Error in fetching Student Attendance Record', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllStudentAttendanceRecord();
    }, [fetchAllStudentAttendanceRecord]);

    // Filter attendance records
    const filteredRecords = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        if (!searchText) return attendanceRecords;

        return attendanceRecords.filter(item =>
            String(item.student_primary_id).toLowerCase().includes(searchText) ||
            item.attendance_date?.toLowerCase().includes(searchText) ||
            item.submited_by?.toLowerCase().includes(searchText)
        );
    }, [attendanceRecords, search]);

    // Format attendance date
    const formatDate = (date: string) => {
        if (!date) return 'N/A';

        if (date.includes('-') && !date.includes('T')) {
            const parts = date.split('-');

            if (parts.length === 3) {
                const [day, month, year] = parts;
                return `${day.padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
            }
        }

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Format check-in / check-out time
    const formatTime = (time: string | null) => {
        if (!time) return 'Not marked';

        const parsedDate = new Date(time);

        if (isNaN(parsedDate.getTime())) return time;

        return parsedDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    // Calculate attendance duration
    const getDuration = (checkIn: string, checkOut: string | null) => {
        if (!checkIn || !checkOut) return 'In Progress';

        const start = new Date(checkIn).getTime();
        const end = new Date(checkOut).getTime();

        if (isNaN(start) || isNaN(end) || end < start) return 'N/A';

        const totalMinutes = Math.floor((end - start) / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return `${hours}h ${minutes}m`;
    };

    // Summary counts
    const completedCount = attendanceRecords.filter(
        item => item.check_out !== null
    ).length;

    const pendingCount = attendanceRecords.length - completedCount;

    const styles = createStyles(colors);

    // Attendance card
    const renderAttendanceItem = ({ item }: { item: StudentAttendance }) => {
        const isCompleted = item.check_out !== null;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.studentLabel}>Student ID</Text>
                        <Text style={styles.studentId}>#{item.student_primary_id}</Text>
                    </View>

                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: isCompleted
                                    ? colors.successBgColor
                                    : colors.warningBgColor,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                {
                                    color: isCompleted
                                        ? colors.successTextColor
                                        : colors.warningTextColor,
                                },
                            ]}
                        >
                            {isCompleted ? 'Completed' : 'Checked In'}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.dateContainer}>
                    <Text style={styles.label}>Attendance Date</Text>
                    <Text style={styles.value}>
                        {formatDate(item.attendance_date)}
                    </Text>
                </View>

                <View style={styles.timeContainer}>
                    <View style={styles.timeBox}>
                        <Text style={styles.label}>Check In</Text>
                        <Text style={styles.timeValue}>
                            {formatTime(item.check_in)}
                        </Text>
                    </View>

                    <View style={styles.timeBox}>
                        <Text style={styles.label}>Check Out</Text>
                        <Text style={styles.timeValue}>
                            {formatTime(item.check_out)}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.footer}>
                    <View>
                        <Text style={styles.label}>Duration</Text>
                        <Text style={styles.value}>
                            {getDuration(item.check_in, item.check_out)}
                        </Text>
                    </View>

                    <View style={styles.submittedContainer}>
                        <Text style={styles.label}>Submitted By</Text>
                        <Text style={styles.value}>{item.submited_by}</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <CustomHeader title="Students Attendance Record" />

            {/* Summary */}
            <View style={styles.summaryContainer}>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryNumber}>
                        {attendanceRecords.length}
                    </Text>
                    <Text style={styles.summaryLabel}>Total Records</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Text style={[styles.summaryNumber, { color: colors.successTextColor }]}>
                        {completedCount}
                    </Text>
                    <Text style={styles.summaryLabel}>Completed</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Text style={[styles.summaryNumber, { color: colors.warningTextColor }]}>
                        {pendingCount}
                    </Text>
                    <Text style={styles.summaryLabel}>Pending</Text>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>⌕</Text>

                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by student ID, date or submitted by..."
                    placeholderTextColor={colors.placeholderTextColor}
                    value={search}
                    onChangeText={setSearch}
                />

                {search.length > 0 && (
                    <Text
                        style={styles.clearSearch}
                        onPress={() => setSearch('')}
                    >
                        Clear
                    </Text>
                )}
            </View>

            {/* Attendance List */}
            {loading && attendanceRecords.length === 0 ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primaryColor} />
                    <Text style={styles.emptyText}>Loading attendance records...</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredRecords}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderAttendanceItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={fetchAllStudentAttendanceRecord}
                            tintColor={colors.primaryColor}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyTitle}>
                                {search ? 'No Records Found' : 'No Attendance Records'}
                            </Text>

                            <Text style={styles.emptyText}>
                                {search
                                    ? 'Try searching with another student ID or date.'
                                    : 'Attendance records will appear here once students check in.'}
                            </Text>
                        </View>
                    }
                    ListHeaderComponent={
                        filteredRecords.length > 0 ? (
                            <Text style={styles.resultCount}>
                                Showing {filteredRecords.length} records
                            </Text>
                        ) : <></>
                    }
                />
            )}
        </View>
    );
};

export default StudentsAttendanceRecord;

const createStyles = (colors: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.pageBgColor,
        },

        summaryContainer: {
            flexDirection: 'row',
            paddingHorizontal: 15,
            paddingTop: 15,
            gap: 10,
        },

        summaryCard: {
            flex: 1,
            paddingVertical: 15,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.cardBgColor,
            borderWidth: 1,
            borderColor: colors.cardBorderColor,
            borderRadius: 12,
        },

        summaryNumber: {
            fontSize: 22,
            fontWeight: '700',
            color: colors.primaryTextColor,
        },

        summaryLabel: {
            fontSize: 11,
            marginTop: 5,
            color: colors.secondaryTextColor,
            textAlign: 'center',
        },

        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginHorizontal: 15,
            marginVertical: 15,
            paddingHorizontal: 12,
            height: 48,
            backgroundColor: colors.searchBgColor,
            borderWidth: 1,
            borderColor: colors.searchBorderColor,
            borderRadius: 10,
        },

        searchIcon: {
            fontSize: 23,
            color: colors.iconColor,
            marginRight: 8,
        },

        searchInput: {
            flex: 1,
            fontSize: 13,
            color: colors.textInputTextColor,
            paddingVertical: 0,
        },

        clearSearch: {
            color: colors.primaryColor,
            fontSize: 12,
            fontWeight: '600',
            paddingLeft: 8,
        },

        listContent: {
            paddingHorizontal: 15,
            paddingBottom: 25,
        },

        resultCount: {
            fontSize: 12,
            color: colors.secondaryTextColor,
            marginBottom: 10,
        },

        card: {
            padding: 15,
            marginBottom: 12,
            borderRadius: 12,
            backgroundColor: colors.cardBgColor,
            borderWidth: 1,
            borderColor: colors.cardBorderColor,
        },

        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        studentLabel: {
            fontSize: 11,
            color: colors.secondaryTextColor,
        },

        studentId: {
            fontSize: 17,
            fontWeight: '700',
            color: colors.primaryTextColor,
            marginTop: 3,
        },

        statusBadge: {
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 20,
        },

        statusText: {
            fontSize: 11,
            fontWeight: '600',
        },

        divider: {
            height: 1,
            backgroundColor: colors.dividerColor,
            marginVertical: 13,
        },

        dateContainer: {
            marginBottom: 13,
        },

        label: {
            fontSize: 11,
            color: colors.labelTextColor,
            marginBottom: 5,
        },

        value: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primaryTextColor,
        },

        timeContainer: {
            flexDirection: 'row',
            gap: 15,
        },

        timeBox: {
            flex: 1,
            padding: 12,
            borderRadius: 9,
            backgroundColor: colors.surfaceBgColor,
        },

        timeValue: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primaryTextColor,
        },

        footer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        submittedContainer: {
            alignItems: 'flex-end',
        },

        loaderContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
        },

        emptyContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 25,
            paddingVertical: 60,
        },

        emptyTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.primaryTextColor,
            marginBottom: 8,
        },

        emptyText: {
            fontSize: 13,
            color: colors.secondaryTextColor,
            textAlign: 'center',
            marginTop: 8,
            lineHeight: 20,
        },
    });