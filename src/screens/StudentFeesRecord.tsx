
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    ActivityIndicator,
} from 'react-native';

import React, { useEffect, useState, useCallback } from 'react';

import CustomHeader from '../components/CustomHeader';
import { getStudentFeesByStudentID, StudentFees } from '../database/services/studentFeesService';
import { printError } from '../utils/HealperFunc';
import { useThemeContext } from '../context/ThemeContaxt';

interface Props {
    route: {
        params: {
            id: number;
        };
    };
}

const StudentFeesRecord: React.FC<Props> = ({ route }) => {

    const { id } = route.params;
    const { colors } = useThemeContext();

    const [feesRecords, setFeesRecords] = useState<StudentFees[]>([]);
    const [loading, setLoading] = useState(false);

    const styles = createStyles(colors);

    const getStudentFeesHandler = useCallback(async () => {
        try {
            setLoading(true);

            const allFeesResult = await getStudentFeesByStudentID(id);

            setFeesRecords(allFeesResult);

        } catch (error) {
            printError('Error in fetching student fees record', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            getStudentFeesHandler();
        }
    }, [id, getStudentFeesHandler]);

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

    const renderFeesItem = ({ item }: { item: StudentFees }) => {
        return (
            <View style={styles.card}>

                {/* Payment Header */}
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.paymentId}>
                            Payment #{item.id}
                        </Text>
                        <Text style={styles.paymentDate}>
                            {new Date(item.payment_time).toLocaleString()}
                        </Text>
                    </View>

                    <View style={styles.amountBadge}>
                        <Text style={styles.amount}>
                            ₹{item.amount}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Payment Details */}
                <View style={styles.detailRow}>
                    <Text style={styles.label}>Student Name</Text>
                    <Text style={styles.value}>{item.student_name}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Payment Mode</Text>
                    <View style={styles.modeBadge}>
                        <Text style={styles.modeText}>
                            {item.payment_mode}
                        </Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Valid From</Text>
                    <Text style={styles.value}>{formatDate(item.valid_from)}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>Valid To</Text>
                    <Text style={styles.value}>{formatDate(item.valid_to)}</Text>
                </View>

                {item.remarks ? (
                    <>
                        <View style={styles.divider} />
                        <Text style={styles.label}>Remarks</Text>
                        <Text style={styles.remarks}>
                            {item.remarks}
                        </Text>
                    </>
                ) : null}

            </View>
        );
    };

    return (
        <View style={styles.container}>

            <CustomHeader title="Student Fees Record" />

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator
                        size="large"
                        color={colors.primaryColor}
                    />
                    <Text style={styles.loadingText}>
                        Loading fees records...
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={feesRecords}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderFeesItem}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyTitle}>
                                No Fees Records Found
                            </Text>
                            <Text style={styles.emptySubtitle}>
                                There are no payment records available for this student.
                            </Text>
                        </View>
                    }
                />
            )}

        </View>
    );
};

export default StudentFeesRecord;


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

    card: {
        backgroundColor: colors.cardBgColor,
        borderWidth: 1,
        borderColor: colors.cardBorderColor,
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: colors.shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },

    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },

    paymentId: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.primaryTextColor,
    },

    paymentDate: {
        fontSize: 12,
        color: colors.secondaryTextColor,
        marginTop: 5,
    },

    amountBadge: {
        backgroundColor: colors.successBgColor,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },

    amount: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.successTextColor,
    },

    divider: {
        height: 1,
        backgroundColor: colors.dividerColor,
        marginVertical: 12,
    },

    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },

    label: {
        fontSize: 13,
        color: colors.labelTextColor,
        fontWeight: '500',
    },

    value: {
        fontSize: 14,
        color: colors.primaryTextColor,
        fontWeight: '600',
    },

    modeBadge: {
        backgroundColor: colors.badgeBgColor,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 6,
    },

    modeText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.badgeTextColor,
    },

    remarks: {
        fontSize: 13,
        color: colors.secondaryTextColor,
        marginTop: 7,
        lineHeight: 20,
    },

    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    loadingText: {
        marginTop: 10,
        color: colors.secondaryTextColor,
        fontSize: 13,
    },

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
    },

    emptySubtitle: {
        fontSize: 13,
        color: colors.secondaryTextColor,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },

});
