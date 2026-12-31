
import studentService from '../services/studentService';

import {
    getPendingStudents,
    markStudentAsSynced,
} from '../database/studentTable';
import { printLogs } from '../utils/HealperFunc';

let isSyncing = false;

export const syncPendingStudents = async () => {
    if (isSyncing) {
        console.log('Sync already running...');
        return;
    }

    try {
        isSyncing = true;

        console.log('Starting student synchronization...');

        const pendingStudents = await getPendingStudents();
        printLogs("pendingStudents", pendingStudents)

        if (pendingStudents.length === 0) {
            console.log('No pending students to sync.');
            return;
        }

        console.log('Pending students:', pendingStudents.length);

        let successCount = 0;
        let failedCount = 0;

        for (const student of pendingStudents) {
            try {
                const payload = {
                    name: student.name,
                    email: student.email,
                    phone: student.phone,
                    father_name: student.father_name,
                    age: student.age,
                    course: student.course,
                };

                if (student.server_id !== null) {
                    // Existing server student: update PostgreSQL
                    await studentService.updateStudent(
                        student.server_id,
                        payload,
                    );

                    await markStudentAsSynced(
                        student.local_id,
                        student.server_id,
                    );
                } else {
                    // New local student: create in PostgreSQL
                    const response = await studentService.createStudent(
                        payload,
                    );

                    if (!response?.id) {
                        throw new Error(
                            'Server did not return a valid student ID.',
                        );
                    }

                    await markStudentAsSynced(
                        student.local_id,
                        response.id,
                    );
                }

                successCount++;

                console.log(
                    `Student ${student.local_id} synced successfully`,
                );
            } catch (error) {
                failedCount++;

                console.error(
                    `Student ${student.local_id} sync failed:`,
                    error,
                );

                // Keep sync_status as pending.
                // It will be retried when sync runs again.
            }
        }

        console.log('Synchronization completed:', {
            successCount,
            failedCount,
        });

        return {
            successCount,
            failedCount,
        };
    } catch (error) {
        console.error('Synchronization error:', error);
        throw error;
    } finally {
        isSyncing = false;
    }
};
