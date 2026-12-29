
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    ActivityIndicator,
} from 'react-native';

import React, { useEffect, useState, useCallback } from 'react';

import CustomHeader from '../components/CustomHeader';
import { printError } from '../utils/HealperFunc';
import { getAllStudentAttendanceRecordByID, StudentAttendance } from '../database/services/studentAttendanceSetvice';
import { useThemeContext } from '../context/ThemeContaxt';

interface Props {
    route: {
        params: {
            id: number;
        };
    };
}

const StudentAttendanceRecord: React.FC<Props> = ({ route }) => {

    const { id } = route.params;
    const { colors } = useThemeContext();

    const [attendanceRecords, setAttendanceRecords] = useState<StudentAttendance[]>([]);
    const [loading, setLoading] = useState(false);

    const styles = createStyles(colors);

    // Fetch attendance records
    const fetchStudentAttendanceRecord = useCallback(async () => {
        try {
            if (!id) return;

            setLoading(true);

            const res = await getAllStudentAttendanceRecordByID(id);

            setAttendanceRecords(res);

        } catch (error) {
            printError('Error in fetching Student Attendance Record', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchStudentAttendanceRecord();
    }, [fetchStudentAttendanceRecord]);

    // Format date
    const formatDate = (date: string) => {
        const parsedDate = new Date(
            date.includes('-') && !date.includes('T')
                ? date.split('-').reverse().join('-')
                : date
        );

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Format time
    const formatTime = (time: string | null) => {
        if (!time) return '--';

        const parsedDate = new Date(time);

        if (Number.isNaN(parsedDate.getTime())) {
            return '--';
        }

        return parsedDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    // Calculate attendance duration
    const getDuration = (
        checkIn: string,
        checkOut: string | null
    ) => {
        if (!checkOut) return 'Currently Checked In';

        const start = new Date(checkIn).getTime();
        const end = new Date(checkOut).getTime();

        if (
            Number.isNaN(start) ||
            Number.isNaN(end) ||
            end < start
        ) {
            return '--';
        }

        const totalMinutes = Math.floor((end - start) / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return `${hours}h ${minutes}m`;
    };

    // Attendance card
    const renderAttendanceItem = ({
        item,
    }: {
        item: StudentAttendance;
    }) => {

        const isCompleted = item.check_out !== null;

        return (
            <View style={styles.card}>

                {/* Card Header */}
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.dateText}>
                            {formatDate(item.attendance_date)}
                        </Text>

                        <Text style={styles.idText}>
                            Attendance #{item.id}
                        </Text>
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

                {/* Check In */}
                <View style={styles.detailRow}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Check In</Text>
                    </View>

                    <Text style={styles.value}>
                        {formatTime(item.check_in)}
                    </Text>
                </View>

                {/* Check Out */}
                <View style={styles.detailRow}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Check Out</Text>
                    </View>

                    <Text style={styles.value}>
                        {formatTime(item.check_out)}
                    </Text>
                </View>

                {/* Duration */}
                <View style={styles.detailRow}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Total Duration</Text>
                    </View>

                    <Text style={styles.duration}>
                        {getDuration(item.check_in, item.check_out)}
                    </Text>
                </View>

                <View style={styles.divider} />

                {/* Submitted By */}
                <View style={styles.detailRow}>
                    <Text style={styles.label}>Submitted By</Text>

                    <View style={styles.submittedBadge}>
                        <Text style={styles.submittedText}>
                            {item.submited_by}
                        </Text>
                    </View>
                </View>

            </View>
        );
    };

    return (
        <View style={styles.container}>

            <CustomHeader title="Student Attendance Record" />

            {loading ? (

                <View style={styles.loader}>
                    <ActivityIndicator
                        size="large"
                        color={colors.primaryColor}
                    />

                    <Text style={styles.loadingText}>
                        Loading attendance records...
                    </Text>
                </View>

            ) : (

                <FlatList
                    data={attendanceRecords}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderAttendanceItem}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshing={loading}
                    onRefresh={fetchStudentAttendanceRecord}
                    ListHeaderComponent={
                        attendanceRecords.length > 0 ? (
                            <View style={styles.summary}>
                                <Text style={styles.summaryTitle}>
                                    Attendance Summary
                                </Text>

                                <Text style={styles.summaryValue}>
                                    Total Records: {attendanceRecords.length}
                                </Text>

                                <Text style={styles.summaryValue}>
                                    Completed: {
                                        attendanceRecords.filter(
                                            item => item.check_out !== null
                                        ).length
                                    }
                                </Text>

                                <Text style={styles.summaryValue}>
                                    Pending Checkout: {
                                        attendanceRecords.filter(
                                            item => item.check_out === null
                                        ).length
                                    }
                                </Text>
                            </View>
                        ) : <></>
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyTitle}>
                                No Attendance Records Found
                            </Text>

                            <Text style={styles.emptySubtitle}>
                                No attendance history is available for this student.
                            </Text>
                        </View>
                    }
                />

            )}

        </View>
    );
};

export default StudentAttendanceRecord;


// Theme-based styles
const createStyles = (colors: any) => StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.pageBgColor,
    },

    list: {
        padding: 16,
        paddingBottom: 30,
        flexGrow: 1,
    },

    // Summary
    summary: {
        backgroundColor: colors.surfaceBgColor,
        borderWidth: 1,
        borderColor: colors.cardBorderColor,
        borderRadius: 12,
        padding: 15,
        marginBottom: 16,
    },

    summaryTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.sectionTitleColor,
        marginBottom: 12,
    },

    summaryValue: {
        fontSize: 13,
        color: colors.secondaryTextColor,
        marginBottom: 7,
    },

    // Attendance Card
    card: {
        backgroundColor: colors.cardBgColor,
        borderWidth: 1,
        borderColor: colors.cardBorderColor,
        borderRadius: 14,
        padding: 16,
        marginBottom: 15,
        elevation: 2,
        shadowColor: colors.shadowColor,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },

    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    dateText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.primaryTextColor,
    },

    idText: {
        fontSize: 12,
        color: colors.secondaryTextColor,
        marginTop: 5,
    },

    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 7,
    },

    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },

    divider: {
        height: 1,
        backgroundColor: colors.dividerColor,
        marginVertical: 14,
    },

    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 13,
    },

    labelContainer: {
        flex: 1,
    },

    label: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.labelTextColor,
    },

    value: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primaryTextColor,
    },

    duration: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.primaryColor,
    },

    submittedBadge: {
        backgroundColor: colors.badgeBgColor,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
    },

    submittedText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.badgeTextColor,
    },

    // Loading
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    loadingText: {
        marginTop: 10,
        fontSize: 13,
        color: colors.secondaryTextColor,
    },

    // Empty State
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingTop: 100,
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.primaryTextColor,
        textAlign: 'center',
    },

    emptySubtitle: {
        fontSize: 13,
        color: colors.secondaryTextColor,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },

});
