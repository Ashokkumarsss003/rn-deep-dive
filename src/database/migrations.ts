import SQLite, { SQLiteDatabase } from "react-native-sqlite-storage";
import { printLogs } from "../utils/HealperFunc";

export const migrateDatabase = async (db: SQLiteDatabase) => {
    const [result] = await db.executeSql(
        `PRAGMA table_info(students)`,
    );

    printLogs("result", result.rows)
    const columns = [];

    for (let i = 0; i < result.rows.length; i++) {
        columns.push(result.rows.item(i).name);
    }
    printLogs("columns", columns)

    if (!columns.includes('status')) {
        await db.executeSql(`
      ALTER TABLE students
      ADD COLUMN status TEXT DEFAULT 'active'
    `);
    }

    if (!columns.includes("password")) {
        await db.executeSql(
            `ALTER TABLE students
            ADD COLUMN password TEXT DEFAULT '1234'`
        )
    }

    await db.executeSql(`
        CREATE UNIQUE INDEX IF NOT EXISTS
        idx_student_attendance_unique
        ON student_attendance (student_primary_id, attendance_date)
    `);
}