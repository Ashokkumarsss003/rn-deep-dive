
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Screen from '../components/Screen';
import { getAllStudent, Student } from '../database/services/studentService';
import { printError } from '../utils/HealperFunc';
import { useThemeContext } from '../context/ThemeContaxt';

const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return dateString;

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
};

const getMembershipStatus = (expiryDate: string) => {
    if (!expiryDate) return 'Unknown';

    const expiry = new Date(expiryDate);
    if (Number.isNaN(expiry.getTime())) return 'Unknown';

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);

    return expiry >= today ? 'Active' : 'Expired';
};

const StudentsRecord = () => {
    const navigation = useNavigation<any>();
    const { colors } = useThemeContext();

    const [studentsRecord, setStudentsRecord] = useState<Student[]>([]);
    const [searchText, setSearchText] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStudentRecord = useCallback(async () => {
        try {
            const response = await getAllStudent();
            setStudentsRecord(response);
        } catch (error) {
            printError('Error in fetching student record:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchStudentRecord();
    }, [fetchStudentRecord]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchStudentRecord();
    }, [fetchStudentRecord]);

    const filteredStudents = useMemo(() => {
        const search = searchText.trim().toLowerCase();

        if (!search) return studentsRecord;

        return studentsRecord.filter(student =>
            student.student_name?.toLowerCase().includes(search) ||
            student.student_id?.toLowerCase().includes(search) ||
            student.father_name?.toLowerCase().includes(search) ||
            student.student_phone?.includes(search)
        );
    }, [studentsRecord, searchText]);

    const openStudentProfile = useCallback((student: Student) => {
        navigation.navigate('Student Profile', {
            id: student.id,
            name: student.student_name,
        });
    }, [navigation]);

    const renderStudentCard = useCallback(({ item }: { item: Student }) => {
        const membershipStatus = getMembershipStatus(
            item.membership_expiry_date
        );

        const isActive = membershipStatus === 'Active';

        return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => openStudentProfile(item)}
                style={[
                    styles.card,
                    {
                        backgroundColor: colors.cardBgColor,
                        borderColor: colors.cardBorderColor,
                    },
                ]}
            >
                {/* Student Header */}
                <View style={styles.cardHeader}>
                    <View
                        style={[
                            styles.avatar,
                            { backgroundColor: colors.avatarBgColor },
                        ]}
                    >
                        <Text
                            style={[
                                styles.avatarText,
                                { color: colors.avatarTextColor },
                            ]}
                        >
                            {item.student_name?.charAt(0)?.toUpperCase() || 'S'}
                        </Text>
                    </View>

                    <View style={styles.nameContainer}>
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
                                { color: colors.secondaryTextColor },
                            ]}
                        >
                            ID: {item.student_id}
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor: isActive
                                    ? colors.activeBgColor
                                    : colors.expiredBgColor,
                            },
                        ]}
                    >
                        <Text
                            style={{
                                color: isActive
                                    ? colors.activeTextColor
                                    : colors.expiredTextColor,
                                fontSize: 11,
                                fontWeight: '600',
                            }}
                        >
                            {membershipStatus}
                        </Text>
                    </View>
                </View>

                <View
                    style={[
                        styles.divider,
                        { backgroundColor: colors.dividerColor },
                    ]}
                />

                {/* Student Details */}
                <View style={styles.detailsContainer}>
                    <InfoRow
                        label="Father Name"
                        value={item.father_name}
                        colors={colors}
                    />

                    <InfoRow
                        label="Phone"
                        value={item.student_phone}
                        colors={colors}
                    />

                    <InfoRow
                        label="Registration"
                        value={formatDate(item.registration_date)}
                        colors={colors}
                    />

                    <InfoRow
                        label="Membership Start"
                        value={formatDate(item.membership_start_date)}
                        colors={colors}
                    />

                    <InfoRow
                        label="Membership Expiry"
                        value={formatDate(item.membership_expiry_date)}
                        colors={colors}
                    />

                    <InfoRow
                        label="Fees"
                        value={`₹${item.fees ?? 0}`}
                        colors={colors}
                    />

                    {item.referral_student_name ? (
                        <InfoRow
                            label="Referred By"
                            value={item.referral_student_name}
                            colors={colors}
                        />
                    ) : null}
                </View>

                <View
                    style={[
                        styles.cardFooter,
                        { borderTopColor: colors.dividerColor },
                    ]}
                >
                    <Text
                        style={[
                            styles.viewProfileText,
                            { color: colors.primaryColor },
                        ]}
                    >
                        View Profile →
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }, [colors, openStudentProfile]);

    const renderEmptyList = () => (
        <View style={styles.emptyContainer}>
            <Text
                style={[
                    styles.emptyTitle,
                    { color: colors.pageTextColor },
                ]}
            >
                No students found
            </Text>

            <Text
                style={[
                    styles.emptySubtitle,
                    { color: colors.secondaryTextColor },
                ]}
            >
                {searchText
                    ? 'Try searching with a different name or student ID.'
                    : 'No student records are available yet.'}
            </Text>
        </View>
    );

    return (
        <Screen
            title="Students Record"
            viewStyle={{
                paddingVertical: 10,
                backgroundColor: colors.pageBgColor,
            }}
        >
            <View style={styles.container}>
                {/* Search Input */}
                <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="Search by name, ID, phone..."
                    placeholderTextColor={colors.placeholderTextColor}
                    style={[
                        styles.searchInput,
                        {
                            backgroundColor: colors.searchBgColor,
                            color: colors.textInputTextColor,
                            borderColor: colors.textInputBorderColor,
                        },
                    ]}
                />

                {/* Total Students */}
                <View style={styles.countContainer}>
                    <Text
                        style={[
                            styles.countText,
                            { color: colors.pageTextColor },
                        ]}
                    >
                        Total Students: {studentsRecord.length}
                    </Text>

                    <Text
                        style={[
                            styles.countText,
                            { color: colors.secondaryTextColor },
                        ]}
                    >
                        Showing: {filteredStudents.length}
                    </Text>
                </View>

                {loading ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator
                            size="large"
                            color={colors.primaryColor}
                        />
                        <Text
                            style={[
                                styles.loaderText,
                                { color: colors.secondaryTextColor },
                            ]}
                        >
                            Loading students...
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredStudents}
                        keyExtractor={item => item.id.toString()}
                        renderItem={renderStudentCard}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={
                            filteredStudents.length === 0
                                ? styles.emptyList
                                : styles.listContent
                        }
                        ItemSeparatorComponent={() => (
                            <View style={{ height: 14 }} />
                        )}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor={colors.primaryColor}
                            />
                        }
                        ListEmptyComponent={renderEmptyList}
                    />
                )}
            </View>
        </Screen>
    );
};

const InfoRow = ({
    label,
    value,
    colors,
}: {
    label: string;
    value: string | number | null | undefined;
    colors: ReturnType<typeof useThemeContext>['colors'];
}) => {
    return (
        <View style={styles.infoRow}>
            <Text
                style={[
                    styles.infoLabel,
                    { color: colors.secondaryTextColor },
                ]}
            >
                {label}
            </Text>

            <Text
                style={[
                    styles.infoValue,
                    { color: colors.pageTextColor },
                ]}
            >
                {value || 'N/A'}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    searchInput: {
        height: 48,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 14,
        marginBottom: 15,
    },
    countContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    countText: {
        fontSize: 13,
        fontWeight: '600',
    },
    listContent: {
        paddingBottom: 20,
    },
    emptyList: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    card: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 43,
        height: 43,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '700',
    },
    nameContainer: {
        flex: 1,
        marginLeft: 10,
    },
    studentName: {
        fontSize: 16,
        fontWeight: '700',
    },
    studentId: {
        fontSize: 12,
        marginTop: 3,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    divider: {
        height: 1,
        marginVertical: 13,
    },
    detailsContainer: {
        gap: 11,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    infoLabel: {
        fontSize: 12,
        flex: 1,
    },
    infoValue: {
        fontSize: 12,
        fontWeight: '600',
        flex: 1,
        textAlign: 'right',
    },
    cardFooter: {
        borderTopWidth: 1,
        marginTop: 13,
        paddingTop: 10,
        alignItems: 'flex-end',
    },
    viewProfileText: {
        fontSize: 13,
        fontWeight: '600',
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderText: {
        marginTop: 10,
        fontSize: 13,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 7,
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default StudentsRecord;
 