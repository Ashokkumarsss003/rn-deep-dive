
import { getDataBase } from './database';
import type { CreateStudentPayload } from '../api/type';

export interface StudentINLocalDB extends CreateStudentPayload {
    local_id: number;
    server_id: number | null;
    sync_status: 'pending' | 'synced';
    is_deleted: number;
    created_at: string;
    updated_at: string;
}

export const createStudentTable = async () => {
    try {
        const db = await getDataBase();

        const query = `
            CREATE TABLE IF NOT EXISTS students (
                local_id INTEGER PRIMARY KEY AUTOINCREMENT,
                server_id INTEGER UNIQUE,

                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                father_name TEXT NOT NULL,
                age INTEGER NOT NULL,
                course TEXT NOT NULL,

                sync_status TEXT NOT NULL DEFAULT 'pending',
                is_deleted INTEGER NOT NULL DEFAULT 0,

                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            );
        `;

        await db.executeSql(query);

        console.log('Students table created successfully');
    } catch (error) {
        console.error('Students table creation error:', error);
        throw error;
    }
};


// Insert a new student into SQLite
export const insertStudent = async (
    student: CreateStudentPayload,
): Promise<number> => {
    const db = await getDataBase();

    const query = `
        INSERT INTO students (
            name,
            email,
            phone,
            father_name,
            age,
            course,
            sync_status
        )
        VALUES (?, ?, ?, ?, ?, ?, 'pending');
    `;

    const [result] = await db.executeSql(query, [
        student.name,
        student.email,
        student.phone,
        student.father_name,
        student.age,
        student.course,
    ]);

    console.log('Student saved locally:', result.insertId);

    return result.insertId;
};

// Update an existing local student
export const updateStudentLocal = async (
    localId: number,
    student: CreateStudentPayload,
): Promise<void> => {
    const db = await getDataBase();

    const query = `
        UPDATE students
        SET
            name = ?,
            email = ?,
            phone = ?,
            father_name = ?,
            age = ?,
            course = ?,
            sync_status = 'pending',
            updated_at = CURRENT_TIMESTAMP
        WHERE local_id = ? AND is_deleted = 0;
    `;

    const [result] = await db.executeSql(query, [
        student.name,
        student.email,
        student.phone,
        student.father_name,
        student.age,
        student.course,
        localId,
    ]);

    if (result.rowsAffected === 0) {
        throw new Error('Student not found in local database.');
    }

    console.log('Student updated locally:', localId);
};

// Fetch all non-deleted students
export const getAllStudents = async (): Promise<StudentINLocalDB[]> => {
    const db = await getDataBase();

    const query = `
        SELECT *
        FROM students
        WHERE is_deleted = 0
        ORDER BY local_id DESC;
    `;

    const [results] = await db.executeSql(query);

    const students: StudentINLocalDB[] = [];

    for (let i = 0; i < results.rows.length; i++) {
        students.push(results.rows.item(i));
    }
    console.log("students", students)

    return students;
};

// Fetch students waiting for synchronization
export const getPendingStudents = async (): Promise<StudentINLocalDB[]> => {
    const db = await getDataBase();

    const query = `
        SELECT *
        FROM students
        WHERE sync_status = 'pending'
        ORDER BY local_id ASC;
    `;

    const [results] = await db.executeSql(query);

    const students: StudentINLocalDB[] = [];

    for (let i = 0; i < results.rows.length; i++) {
        students.push(results.rows.item(i));
    }

    return students;
};

// Mark a student as successfully synchronized
export const markStudentAsSynced = async (
    localId: number,
    serverId: number,
): Promise<void> => {
    const db = await getDataBase();

    const query = `UPDATE students SET server_id = ?, sync_status = 'synced' WHERE local_id = ?`;

    await db.executeSql(query, [serverId, localId]);

    console.log(`Student ${localId} synchronized successfully`);
};
