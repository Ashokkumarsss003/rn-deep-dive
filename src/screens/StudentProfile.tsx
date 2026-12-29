
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';

import Screen from '../components/Screen';
import { printError, printLogs } from '../utils/HealperFunc';
import {
    getAllRefferedStudentById,
    getStudentByHisId,
    Student,
    updateStudentStatusByHisID,
} from '../database/services/studentService';
import { getDataBase } from '../database';
import { useThemeContext } from '../context/ThemeContaxt';
import { useLoginContext } from '../context/LoginContext';
import { useNavigation } from '@react-navigation/native';
import CustomBtn from '../components/CustomBtn';

type StudentStatus = 'active' | 'inactive';

const StudentProfile = (props: any) => {
    const { id } = props.route.params;
    const { isLibrerean, logoutHandler } = useLoginContext()

    const navigation = useNavigation();
    const state = navigation.getState();
    const currentIndex = state?.index ?? 0;
    const previousScreen = state?.routes?.[currentIndex - 1];

    const isValidLogout = useMemo(() => {
        if (isLibrerean) return false;
        return previousScreen?.name === 'Home';
    }, [isLibrerean, previousScreen?.name]);

    const { colors } = useThemeContext();
    const { role } = useLoginContext();

    const [studentInfo, setStudentInfo] = useState<Student | null>(null);
    const [refferedStudentList, setRefferedStudentList] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const formatDate = (date: string | null) => {
        if (!date) return 'N/A';

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) return 'N/A';

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Fetch student details
    const findStudentHandler = useCallback(async (studentId: number) => {
        try {
            const res = await getStudentByHisId(null, studentId);

            printLogs('Student Info', res);
            setStudentInfo(res);
        } catch (error) {
            printError('Error fetching student details:', error);
        }
    }, []);

    // Fetch referred students
    const findRefferedStudentDataHandler = useCallback(async (studentId: number) => {
        try {
            const res = await getAllRefferedStudentById(studentId);
            setRefferedStudentList(res);
        } catch (error) {
            printError('Error fetching referred students:', error);
        }
    }, []);

    // Fetch profile data
    const loadStudentProfile = useCallback(async () => {
        try {
            setLoading(true);

            await Promise.all([
                findStudentHandler(id),
                findRefferedStudentDataHandler(id),
            ]);
        } finally {
            setLoading(false);
        }
    }, [id, findStudentHandler, findRefferedStudentDataHandler]);

    useEffect(() => {
        if (id) {
            loadStudentProfile();
        }
    }, [id, loadStudentProfile]);

    // Change student status in SQLite
    const changeStudentStatus = async (newStatus: StudentStatus) => {
        if (role !== 'Lib' || !studentInfo || updatingStatus) {
            return;
        }

        try {
            setUpdatingStatus(true);

            await updateStudentStatusByHisID(newStatus, id);

            setStudentInfo(previous =>
                previous ? { ...previous, status: newStatus } : null
            );

            printLogs('Student status updated:', newStatus);
        } catch (error) {
            printError('Error updating student status:', error);
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Reusable information row
    const InfoRow = ({
        label,
        value,
    }: {
        label: string;
        value: string | number | null | undefined;
    }) => (
        <View
            style={[
                styles.infoRow,
                { borderBottomColor: colors.dividerColor },
            ]}
        >
            <Text style={[styles.infoLabel, { color: colors.secondaryTextColor }]}>
                {label}
            </Text>

            <Text style={[styles.infoValue, { color: colors.pageTextColor }]}>
                {value !== null && value !== undefined && value !== ''
                    ? String(value)
                    : 'N/A'}
            </Text>
        </View>
    );

    return (
        <Screen
            title="Student Profile"
            viewStyle={{ backgroundColor: colors.pageBgColor }}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
            >
                {loading ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator
                            size="large"
                            color={colors.primaryColor}
                        />

                        <Text style={[styles.loaderText, { color: colors.secondaryTextColor }]}>
                            Loading student profile...
                        </Text>
                    </View>
                ) : !studentInfo ? (
                    <View style={styles.emptyContainer}>
                        <Text style={[styles.emptyText, { color: colors.secondaryTextColor }]}>
                            Student details not found.
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Student Basic Information */}
                        <View style={[styles.profileHeader, { backgroundColor: colors.cardBgColor }]}>
                            <View style={[styles.avatar, { backgroundColor: colors.avatarBgColor }]}>
                                <Text style={[styles.avatarText, { color: colors.avatarTextColor }]}>
                                    {studentInfo.student_name?.charAt(0)?.toUpperCase() || 'S'}
                                </Text>
                            </View>

                            <Text style={[styles.studentName, { color: colors.pageTextColor }]}>
                                {studentInfo.student_name}
                            </Text>

                            <Text style={[styles.studentId, { color: colors.secondaryTextColor }]}>
                                {studentInfo.student_id}
                            </Text>

                            {/* Current Student Status */}
                            <View
                                style={[
                                    styles.statusBadge,
                                    {
                                        backgroundColor:
                                            studentInfo.status === 'active'
                                                ? colors.activeBgColor
                                                : colors.expiredBgColor,
                                    },
                                ]}
                            >
                                <Text
                                    style={{
                                        color:
                                            studentInfo.status === 'active'
                                                ? colors.activeTextColor
                                                : colors.expiredTextColor,
                                        fontWeight: '700',
                                        fontSize: 12,
                                    }}
                                >
                                    {studentInfo.status?.toUpperCase() || 'UNKNOWN'}
                                </Text>
                            </View>
                        </View>

                        {/* Librarian Status Control */}
                        {role === 'Lib' && (
                            <View
                                style={[
                                    styles.statusCard,
                                    {
                                        backgroundColor: colors.cardBgColor,
                                        borderColor: colors.cardBorderColor,
                                    },
                                ]}
                            >
                                <View style={styles.statusInfo}>
                                    <Text style={[styles.statusTitle, { color: colors.pageTextColor }]}>
                                        Student Status
                                    </Text>

                                    <Text style={[styles.statusDescription, { color: colors.secondaryTextColor }]}>
                                        {studentInfo.status === 'active'
                                            ? 'This student is currently active.'
                                            : 'This student is currently inactive.'}
                                    </Text>
                                </View>

                                {updatingStatus ? (
                                    <ActivityIndicator color={colors.primaryColor} />
                                ) : (
                                    <Switch
                                        value={studentInfo.status === 'active'}
                                        onValueChange={(value) =>
                                            changeStudentStatus(
                                                value ? 'active' : 'inactive'
                                            )
                                        }
                                        trackColor={{
                                            false: colors.expiredBgColor,
                                            true: colors.activeBgColor,
                                        }}
                                        thumbColor={
                                            studentInfo.status === 'active'
                                                ? colors.activeTextColor
                                                : colors.expiredTextColor
                                        }
                                    />
                                )}
                            </View>
                        )}

                        {/* Personal Information */}
                        <View style={[styles.card, { backgroundColor: colors.cardBgColor, borderColor: colors.cardBorderColor }]}>
                            <Text style={[styles.sectionTitle, { color: colors.pageTextColor }]}>
                                Personal Information
                            </Text>

                            <InfoRow label="Student Name" value={studentInfo.student_name} />
                            <InfoRow label="Father Name" value={studentInfo.father_name} />
                            <InfoRow label="Student Phone" value={studentInfo.student_phone} />
                            <InfoRow label="Father Phone" value={studentInfo.father_phone} />
                            <InfoRow label="Address" value={studentInfo.address} />
                            <InfoRow label="Aadhaar Number" value={studentInfo.aadhaar_number} />
                        </View>

                        {/* Membership Information */}
                        <View style={[styles.card, { backgroundColor: colors.cardBgColor, borderColor: colors.cardBorderColor }]}>
                            <Text style={[styles.sectionTitle, { color: colors.pageTextColor }]}>
                                Membership Information
                            </Text>

                            <InfoRow label="Student ID" value={studentInfo.student_id} />
                            <InfoRow label="Monthly Fees" value={`₹ ${studentInfo.fees}`} />
                            <InfoRow label="Registration Date" value={formatDate(studentInfo.registration_date)} />
                            <InfoRow label="Membership Start" value={formatDate(studentInfo.membership_start_date)} />
                            <InfoRow label="Membership Expiry" value={formatDate(studentInfo.membership_expiry_date)} />
                        </View>

                        {/* Referral Information */}
                        <View style={[styles.card, { backgroundColor: colors.cardBgColor, borderColor: colors.cardBorderColor }]}>
                            <Text style={[styles.sectionTitle, { color: colors.pageTextColor }]}>
                                Referral Information
                            </Text>

                            <InfoRow
                                label="Referred By"
                                value={studentInfo.referral_student_name || 'Direct Admission'}
                            />
                        </View>

                        {/* Referred Students */}
                        <View style={[styles.card, { backgroundColor: colors.cardBgColor, borderColor: colors.cardBorderColor }]}>
                            <View style={styles.referredHeader}>
                                <Text style={[styles.sectionTitle, { color: colors.pageTextColor }]}>
                                    Referred Students
                                </Text>

                                <View style={[styles.countBadge, { backgroundColor: colors.badgeBgColor }]}>
                                    <Text style={[styles.countText, { color: colors.badgeTextColor }]}>
                                        {refferedStudentList.length}
                                    </Text>
                                </View>
                            </View>

                            {refferedStudentList.length === 0 ? (
                                <View style={styles.noReferralContainer}>
                                    <Text style={[styles.noReferralText, { color: colors.secondaryTextColor }]}>
                                        No students referred yet.
                                    </Text>
                                </View>
                            ) : (
                                refferedStudentList.map((student, index) => (
                                    <View
                                        key={student.id}
                                        style={[
                                            styles.referredStudentItem,
                                            { borderBottomColor: colors.dividerColor },
                                            index === refferedStudentList.length - 1 && styles.lastItem,
                                        ]}
                                    >
                                        <View style={[styles.studentAvatar, { backgroundColor: colors.avatarBgColor }]}>
                                            <Text style={[styles.studentAvatarText, { color: colors.avatarTextColor }]}>
                                                {student.student_name?.charAt(0)?.toUpperCase() || 'S'}
                                            </Text>
                                        </View>

                                        <View style={styles.referredStudentDetails}>
                                            <Text style={[styles.referredStudentName, { color: colors.pageTextColor }]}>
                                                {student.student_name}
                                            </Text>

                                            <Text style={[styles.referredStudentId, { color: colors.secondaryTextColor }]}>
                                                ID: {student.student_id}
                                            </Text>
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                    </>
                )}

                {isValidLogout &&
                    <CustomBtn
                        title='Logout'
                        onPress={logoutHandler}
                    />
                }
            </ScrollView>
        </Screen>
    );
};

export default StudentProfile;

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 30,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 100,
    },
    loaderText: {
        marginTop: 12,
        fontSize: 14,
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 15,
    },
    profileHeader: {
        alignItems: 'center',
        paddingVertical: 25,
        marginBottom: 15,
        borderRadius: 12,
    },
    avatar: {
        width: 75,
        height: 75,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarText: {
        fontSize: 30,
        fontWeight: '700',
    },
    studentName: {
        fontSize: 21,
        fontWeight: '700',
    },
    studentId: {
        fontSize: 14,
        marginTop: 5,
    },
    statusBadge: {
        marginTop: 12,
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
    },
    statusInfo: {
        flex: 1,
        marginRight: 10,
    },
    statusTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    statusDescription: {
        fontSize: 12,
        marginTop: 5,
    },
    card: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: 15,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 11,
        borderBottomWidth: 0.7,
        gap: 12,
    },
    infoLabel: {
        fontSize: 14,
        flex: 1,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        flex: 1.2,
        textAlign: 'right',
    },
    referredHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    countBadge: {
        minWidth: 28,
        height: 28,
        paddingHorizontal: 8,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    countText: {
        fontSize: 13,
        fontWeight: '700',
    },
    noReferralContainer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    noReferralText: {
        fontSize: 14,
    },
    referredStudentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 13,
        borderBottomWidth: 0.7,
    },
    lastItem: {
        borderBottomWidth: 0,
    },
    studentAvatar: {
        width: 42,
        height: 42,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    studentAvatarText: {
        fontSize: 17,
        fontWeight: '700',
    },
    referredStudentDetails: {
        marginLeft: 12,
        flex: 1,
    },
    referredStudentName: {
        fontSize: 15,
        fontWeight: '600',
    },
    referredStudentId: {
        fontSize: 12,
        marginTop: 4,
    },
});
