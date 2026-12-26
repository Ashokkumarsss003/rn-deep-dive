import { SQLiteDatabase } from "react-native-sqlite-storage";
import { getDataBase } from "..";
import { printLogs } from "../../utils/HealperFunc";
import { StudentFees } from "./studentFeesService";


export interface Student {
    status: 'active' | 'inactive';
    id: number;
    student_id: string;
    student_name: string;
    father_name: string;
    student_phone: string;
    father_phone: string;
    address: string;
    registration_date: string;
    fees: number;
    referral_student_id: number | null;
    referral_student_name: string | null;

    membership_start_date: string;
    membership_expiry_date: string;
    photo_uri: string | null;
    aadhaar_number: string;
    password: string;
}

interface CreateStudentWithFeesType {
    student: Omit<Student, "id" | "student_id" | "referral_student_name" | "password" | "status">;
    fees: Omit<StudentFees, "id" | "student_primary_id" | "created_at" | "student_name">,
}



export const createStudent = async (studentData: Omit<Student, "id">) => {
    let db = await getDataBase();

    const query = `INSERT INTO students(
        student_id,
        student_name,
        father_name,
        student_phone,
        father_phone,
        address,
        registration_date,
        fees,
        referral_student_id,
        membership_start_date,
        membership_expiry_date,
        photo_uri,
        aadhaar_number
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

    const params = [
        studentData.student_id,
        studentData.student_name,
        studentData.father_name,
        studentData.student_phone,
        studentData.father_phone,
        studentData.registration_date,
        studentData.address,
        studentData.fees,
        studentData.referral_student_id,
        studentData.membership_start_date,
        studentData.membership_expiry_date,
        studentData.photo_uri,
        studentData.aadhaar_number,
    ]

    const [result] = await db.executeSql(query, params)
    return result.insertId;
}

export const getStudentByHisId = async (db: SQLiteDatabase | null, id: number | null): Promise<Student | null> => {
    if (!id) return null;
    if (!db) {
        db = await getDataBase()
    }
    const [result] = await db.executeSql(
        `SELECT * FROM students WHERE id = ?`,
        [id]
    )
    if (result.rows.length > 0) {
        let studentInfo: Student = result.rows.item(0);
        let refferedStudentName: string | null = null;
        if (studentInfo.referral_student_id) {
            let [result] = await db.executeSql(
                `SELECT student_name FROM students WHERE id = ?`,
                [studentInfo.referral_student_id]
            )
            if (result.rows.length > 0) {
                refferedStudentName = result.rows.item(0).student_name
            }
        }
        return { ...studentInfo, referral_student_name: refferedStudentName }
    }
    return null;
}

export const getAllRefferedStudentById = async (id: number): Promise<Student[]> => {
    const db = await getDataBase();
    let [result] = await db.executeSql(
        `SELECT * from students WHERE referral_student_id = ?`,
        [id]
    );
    let student: Student[] = [];
    for (let i = 0; i < result.rows.length; i++) {
        student.push(result.rows.item(i));
    }
    return student;
}

export const updateStudentStatusByHisID = async (newStatus: string, id: number) => {
    const db = await getDataBase();
    db.executeSql(
        `UPDATE students SET status = ? WHERE id = ?`,
        [newStatus, id]
    )
}

export const createStudentWithFees2 = async (data: CreateStudentWithFeesType) => {
    let db = await getDataBase();

    const studentId = await generateStudentId();


    let studentPrimaryId = 0;
    let feeId = 0;

    const [studentResult] = await db.executeSql(
        `INSERT INTO students (
            student_id,
            student_name,
            father_name,
            student_phone,
            father_phone,
            address,
            registration_date,
            fees,
            referral_student_id,
            membership_start_date,
            membership_expiry_date,
            photo_uri,
            aadhaar_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            studentId,
            data.student.student_name,
            data.student.father_name,
            data.student.student_phone,
            data.student.father_phone,
            data.student.address,
            data.student.registration_date,
            data.student.fees,
            data.student.referral_student_id,
            data.student.membership_start_date,
            data.student.membership_expiry_date,
            data.student.photo_uri,
            data.student.aadhaar_number,
        ]
    )
    studentPrimaryId = studentResult.insertId;

    const [studentFees] = await db.executeSql(
        `INSERT INTO student_fees (
            student_primary_id,
            amount,
            payment_mode,
            payment_time,
            valid_from,
            valid_to,
            remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            studentPrimaryId,
            data.fees.amount,
            data.fees.payment_mode,
            data.fees.payment_time,
            data.fees.valid_from,
            data.fees.valid_to,
            data.fees.remarks
        ]
    )
    feeId = studentFees.insertId

    return { studentPrimaryId, feeId }
}

export const generateStudentId = async (): Promise<string> => {
    const db = await getDataBase();

    const [result] = await db.executeSql(`
        SELECT student_id
        FROM students
        WHERE student_id LIKE 'LIB-%'
        ORDER BY CAST(
            SUBSTR(student_id, 5) AS INTEGER
        ) DESC
        LIMIT 1
    `);

    let nextNumber = 1;

    if (result.rows.length > 0) {
        const lastStudentId = result.rows.item(0).student_id;

        const lastNumber = parseInt(
            lastStudentId.replace('LIB-', ''),
            10
        );

        nextNumber = lastNumber + 1;
    }

    return `LIB-${String(nextNumber).padStart(3, '0')}`;
};
export const createStudentWithFees = async (data: CreateStudentWithFeesType) => {
    let db = await getDataBase();

    const studentId = await generateStudentId();


    let studentPrimaryId = 0;
    let feeId = 0;

    db.transaction((tx) => {
        tx.executeSql(
            `INSERT INTO students (
                student_id,
                student_name,
                father_name,
                student_phone,
                father_phone,
                address,
                registration_date,
                fees,
                referral_student_id,
                membership_start_date,
                membership_expiry_date,
                photo_uri,
                aadhaar_number
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                studentId,
                data.student.student_name,
                data.student.father_name,
                data.student.student_phone,
                data.student.father_phone,
                data.student.address,
                data.student.registration_date,
                data.student.fees,
                data.student.referral_student_id,
                data.student.membership_start_date,
                data.student.membership_expiry_date,
                data.student.photo_uri,
                data.student.aadhaar_number,
            ],
            (tx, studentResult) => {
                studentPrimaryId = studentResult.insertId;
                tx.executeSql(
                    `INSERT INTO student_fees (
                        student_primary_id,
                        amount,
                        payment_mode,
                        payment_time,
                        valid_from,
                        valid_to,
                        remarks
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        studentPrimaryId,
                        data.fees.amount,
                        data.fees.payment_mode,
                        data.fees.payment_time,
                        data.fees.valid_from,
                        data.fees.valid_to,
                        data.fees.remarks
                    ],
                    (_, studentFeesResult) => {
                        feeId = studentFeesResult.insertId;
                    }
                )
            },
        )
    })

    return { studentPrimaryId, feeId }
}

export const checkUserIdAndPassword = async (userId: string, password: string): Promise<Student> => {
    const db = await getDataBase();

    let [result] = await db.executeSql(
        `SELECT * FROM students WHERE student_id = ?`,
        [userId]
    )
    if (result.rows.length > 0) {
        let student: Student = result.rows.item(0);
        if (student.password === password) {
            return student;
        } else {
            throw new Error("Password not metch")
        }
    } else {
        throw new Error("User Not found")
    }
}

export const getAllStudent = async (): Promise<Student[]> => {
    let db = await getDataBase();

    const [result] = await db.executeSql(
        `SELECT * FROM students`
    )

    const students: Student[] = [];

    for (let i = 0; i < result.rows.length; i++) {
        const student: Student = result.rows.item(i);
        const findStudent = await getStudentByHisId(db, student.referral_student_id)
        students.push({
            ...student,
            referral_student_name: findStudent?.student_name ?? null
        });
    }
    return students;
}

export const clearAllData = async () => {
    const db = await getDataBase();

    await db.transaction((tx) => {
        tx.executeSql('DELETE FROM student_attendance;');
        tx.executeSql('DELETE FROM student_fees;');
        tx.executeSql('DELETE FROM students;');

        tx.executeSql(
            "DELETE FROM sqlite_sequence WHERE name IN ('students', 'student_fees', 'student_attendance');"
        );
    })
}

export const dropAllTables = async (): Promise<void> => {
    const db = await getDataBase();

    await db.executeSql('DROP TABLE IF EXISTS student_attendance;');
    await db.executeSql('DROP TABLE IF EXISTS student_fees;');
    await db.executeSql('DROP TABLE IF EXISTS students;');

    console.log('All tables dropped successfully');
};