export interface Student {
    id: number;
    name: string;
    email: string;
    phone: string;
    father_name: string;
    age: number;
    course: string;
    created_at: string;
    updated_at: string;
}

export interface CreateStudentPayload {
    name: string;
    email: string;
    phone: string;
    father_name: string;
    age: number;
    course: string;
}