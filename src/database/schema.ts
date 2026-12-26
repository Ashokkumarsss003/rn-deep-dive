export const CREATE_TABLES = [
    // STUDENT TABLE
    `CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT UNIQUE,
        student_name TEXT NOT NULL,
        father_name TEXT NOT NULL,
        student_phone TEXT NOT NULL,
        father_phone TEXT NOT NULL,
        address TEXT NOT NULL,
        registration_date TEXT DEFAULT CURRENT_TIMESTAMP,
        fees INTEGER NOT NULL,
        referral_student_id INTEGER,
        membership_start_date TEXT NOT NULL,
        membership_expiry_date TEXT NOT NULL,
        photo_uri TEXT,
        aadhaar_number TEXT UNIQUE,
        status TEXT NOT NULL DEFAULT 'actiive' CHECK (status IN ('active', 'inactive')),
        password TEXT NOT NULL,
        FOREIGN KEY (referral_student_id) REFERENCES students (id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS student_fees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_primary_id INTEGER NOT NULL,
        amount INTEGER NOT NULL,
        payment_mode TEXT NOT NULL DEFAULT 'Cash' CHECK (payment_mode IN ('Online', 'Cash')),
        payment_time TEXT NOT NULL,
        valid_from TEXT NOT NULL,
        valid_to TEXT NOT NULL,
        remarks TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_primary_id) REFERENCES students (id) ON DELETE CASCADE
    )`,


    `CREATE TABLE IF NOT EXISTS student_attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_primary_id INTEGER NOT NULL,

        attendance_date TEXT NOT NULL,
        check_in TEXT NOT NULL,
        check_out TEXT,

        submited_by TEXT NOT NULL DEFAULT 'Student' CHECK (submited_by IN ('Student', 'Librerean')),

        created_at TEXT DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (student_primary_id) REFERENCES students (id) ON DELETE CASCADE,
        UNIQUE (student_primary_id, attendance_date)
    )`,

    `CREATE INDEX IF NOT EXISTS idx_fees_student_id ON student_fees (student_primary_id)`,
    `CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON student_attendance (student_primary_id)`,
    `CREATE INDEX IF NOT EXISTS idx_attendance_date ON student_attendance (attendance_date)`
];