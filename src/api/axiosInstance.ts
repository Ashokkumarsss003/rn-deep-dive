import axios from "axios";

const axiosInstance = axios.create({
    // baseURL: "http://localhost:4000/api",
    baseURL: "http://10.58.229.116:4000/api",
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
})


// Request interceptor
axiosInstance.interceptors.request.use(
    async config => {
        // Add authentication token here when needed.
        return config;
    },
    error => {
        return Promise.reject(error);
    },
);

// Response interceptor
axiosInstance.interceptors.response.use(
    response => {
        return response;
    },
    error => {
        if (error.response) {
            console.log('API Error:', error.response.data);
            console.log('Status:', error.response.status);
        } else if (error.request) {
            console.log('Network Error: No response from server');
        } else {
            console.log('Request Error:', error.message);
        }

        return Promise.reject(error);
    },
);

export default axiosInstance;