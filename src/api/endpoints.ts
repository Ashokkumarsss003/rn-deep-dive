const ENDPOINTS = {
    STUDENTS: {
        GET_ALL: '/students',
        GET_BY_ID: (id: number) => `/students/${id}`,
        CREATE: '/students',
        UPDATE: (id: number) => `/students/${id}`,
        DELETE: (id: number) => `/students/${id}`,
    },
};

export default ENDPOINTS;