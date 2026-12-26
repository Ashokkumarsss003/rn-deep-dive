import { SQLiteDatabase } from "react-native-sqlite-storage";
import { getDataBase } from ".."
import { getStudentByHisId } from "./studentService";
export interface StudentFees {
    id: number;
    student_primary_id: number;
    student_name: string;
    amount: number;
    payment_mode: "Online" | "Cash";
    payment_time: string;
    valid_from: string;
    valid_to: string;
    remarks: string;
    created_at: string;
}



export const getAllStudentFees = async () => {
    const db = await getDataBase();

    const [result] = await db.executeSql(`
        SELECT * FROM student_fees
    `)

    const studentFees: StudentFees[] = [];
    for (let i = 0; i < result.rows.length; i++) {
        let fee = result.rows.item(i);
        const student = await getStudentByHisId(db, fee.id)
        studentFees.push({
            ...fee,
            student_name: student?.student_name ?? null
        });
    }
    return studentFees;
}

export const getStudentFeesByStudentID = async (studentID: number) => {
    if (!studentID || typeof studentID !== "number") {
        throw new Error("Student is invalid");
    }

    const db = await getDataBase();

    const [studentResult] = await db.executeSql(
        `SELECT status, student_name FROM students where id = ?`,
        [studentID]
    )
    if (studentResult.rows.length === 0) {
        throw new Error("Student Not Found!");
    }
    if (studentResult.rows.item(0).status === "inactive") {
        throw new Error("Student is inactive!");
    }
    const [feesResult] = await db.executeSql(
        `SELECT * FROM student_fees where student_primary_id = ?`,
        [studentID]
    )

    let studentName = studentResult.rows.item(0).student_name
    const studentFees: StudentFees[] = []
    for (let i = 0; i < feesResult.rows.length; i++) {
        studentFees.push({
            ...feesResult.rows.item(i),
            student_name: studentName
        });
    }
    return studentFees;
}