import { getDataBase } from ".."
import { printLogs } from "../../utils/HealperFunc";
import { Student } from "./studentService";

export interface StudentAttendance {
    id: number;
    student_primary_id: number;
    attendance_date: string;
    check_in: string;
    check_out: string | null;
    submited_by: 'Student' | 'Librerean';
    created_at: string;
}

export const getStudentAttendance = async (studentId: number): Promise<StudentAttendance> => {
    if (!studentId || typeof studentId !== "number") {
        throw new Error("Invalid student ID!");
    }

    const db = await getDataBase();

    const date = new Date()

    const dateStr = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;

    const [result] = await db.executeSql(
        `SELECT * FROM student_attendance 
         WHERE student_primary_id = ? 
         AND attendance_date = ?`,
        [studentId, dateStr]
    );

    if (result.rows.length === 0) {
        throw new Error("Attendance not found!");
    }

    return result.rows.item(0);
}

export const checkIn = async (studentId: number, submited_by: 'Student' | 'Librerean'): Promise<number> => {

    const db = await getDataBase();

    if (!Number.isInteger(studentId) || studentId <= 0) {
        throw new Error("Invalid Student ID!");
    }

    const date = new Date();

    const dateStr = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;

    // 1. Check whether student exists
    const [studentResult] = await db.executeSql(
        `SELECT * FROM students WHERE id = ?`,
        [studentId]
    );

    if (studentResult.rows.length === 0) {
        throw new Error("Student Not Found!");
    }

    const student: Student = studentResult.rows.item(0);

    // 2. Check student status
    if (student.status === "inactive") {
        throw new Error("Student is Inactive!");
    }

    // 3. Check today's attendance
    const [attendanceResult] = await db.executeSql(
        `SELECT * FROM student_attendance
         WHERE student_primary_id = ?
         AND attendance_date = ?`,
        [studentId, dateStr]
    );

    if (attendanceResult.rows.length > 0) {
        throw new Error("Check-in Already Marked!");
    }

    // 4. Insert attendance record
    try {
        const [insertResult] = await db.executeSql(
            `INSERT INTO student_attendance (
                student_primary_id,
                attendance_date,
                check_in,
                submited_by
            ) VALUES (?, ?, ?, ?)`,
            [
                studentId,
                dateStr,
                date.toISOString(),
                submited_by
            ]
        );

        if (!insertResult.insertId) {
            throw new Error("Attendance could not be marked!");
        }

        printLogs("Attendance", "Check-in marked successfully!");

        return insertResult.insertId;

    } catch (error) {

        const errorMessage = String(error);

        if (errorMessage.includes("UNIQUE constraint failed")) {
            throw new Error("Check-in Already Marked!");
        }

        throw new Error("Error while marking attendance!");
    }
};

export const checkOut = async (studentId: number) => {
    const db = await getDataBase();

    const date = new Date()

    const dateStr = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;

    let [result] = await db.executeSql(
        `SELECT * FROM student_attendance WHERE student_primary_id = ? AND attendance_date = ?`,
        [
            studentId,
            dateStr
        ]
    )
    if (result.rows.length === 0) {
        throw new Error("Attendance Record Not Found!");
    }

    let attendanceResult: StudentAttendance = result.rows.item(0);

    if (attendanceResult.check_out !== null) {
        throw new Error("Check out already marked!")
    }

    let [updateResult] = await db.executeSql(
        `UPDATE student_attendance SET check_out = ? WHERE id = ? AND check_out IS NULL`,
        [
            date.toISOString(),
            attendanceResult.id
        ]
    )

    if (updateResult.rowsAffected === 0) {
        throw new Error("Unable to checkout! Attendance record not found.");
    }

    return updateResult.rowsAffected;
}

export const getAllStudentAttendanceRecord = async () => {
    const db = await getDataBase();

    const [result] = await db.executeSql(`SELECT * FROM student_attendance`);
    const attendanceRecord = [];
    for (let i = 0; i < result.rows.length; i++) {
        attendanceRecord.push(result.rows.item(i));
    }
    printLogs("student attendance record", attendanceRecord, attendanceRecord.length);
    return attendanceRecord;
}

export const getAllStudentAttendanceRecordByID = async (id: number) => {
    if (!id || typeof id !== "number") {
        throw new Error("Invalid student ID!");
    }

    const db = await getDataBase();

    const [result] = await db.executeSql(
        `SELECT * FROM student_attendance WHERE student_primary_id = ?`,
        [id]
    )

    let studentAttendance: StudentAttendance[] = []

    for (let i = 0; i < result.rows.length; i++) {
        studentAttendance.push(result.rows.item(i));
    }
    return studentAttendance;

}

export const deleteStudentAttendanceEntery = async (attendance_id: number) => {
    const db = await getDataBase();
    const [result] = await db.executeSql(
        `DELETE * from student_attendance WHERE id = ?`,
        [attendance_id]
    )

    if (result.rows.length === 0) {
        throw new Error("Attendance Record not found!")
    }

    return result.rows.length;
}
export const deleteAllStudentAttendanceEntery = async () => {
    const db = await getDataBase();
    const [result] = await db.executeSql(
        `DELETE FROM student_attendance`
    )

    if (result.rowsAffected === 0) {
        throw new Error("Attendance Record not deleted!")
    }

    return result.rowsAffected;
}