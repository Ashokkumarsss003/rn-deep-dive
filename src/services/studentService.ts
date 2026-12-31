
import axiosInstance from '../api/axiosInstance';
import ENDPOINTS from '../api/endpoints';
import { CreateStudentPayload, Student } from '../api/type';

interface ApiResponse<T> {
    "success": true,
    "count": 2,
    "data": T
}

const studentService = {

    // Get all students
    getStudents: async (): Promise<ApiResponse<Student[]>> => {
        const response = await axiosInstance.get<ApiResponse<Student[]>>(
            ENDPOINTS.STUDENTS.GET_ALL,
        );

        return response.data;
    },

    // Get student by ID
    getStudentById: async (id: number): Promise<Student> => {
        const response = await axiosInstance.get<Student>(
            ENDPOINTS.STUDENTS.GET_BY_ID(id),
        );

        return response.data;
    },

    // Create new student
    createStudent: async (
        payload: CreateStudentPayload,
    ): Promise<Student> => {
        const response = await axiosInstance.post<ApiResponse<Student>>(
            ENDPOINTS.STUDENTS.CREATE,
            payload,
        );

        return response.data.data;
    },

    uploadBulkStudents: async (students: CreateStudentPayload[]): Promise<number> => {
        let res = await axiosInstance.post<ApiResponse<undefined>>(ENDPOINTS.STUDENTS.CREATE_BULK_DATA, { "studentsData": students });
        return res.data.count
    },

    // Update student
    updateStudent: async (
        id: number,
        payload: Partial<CreateStudentPayload>,
    ): Promise<Student> => {
        const response = await axiosInstance.put<Student>(
            ENDPOINTS.STUDENTS.UPDATE(id),
            payload,
        );

        return response.data;
    },

    // Delete student
    deleteStudent: async (id: number): Promise<void> => {
        await axiosInstance.delete(
            ENDPOINTS.STUDENTS.DELETE(id),
        );
    },

};

export default studentService;
