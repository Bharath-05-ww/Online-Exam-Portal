import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Proctoring API methods
export const logProctoringEvent = async (eventData) => {
    try {
        const response = await API.post('/proctoring/event', eventData);
        return response.data;
    } catch (error) {
        console.error('Failed to log proctoring event:', error);
        throw error;
    }
};

export const getViolationCount = async (studentId, examId) => {
    try {
        const response = await API.get(`/proctoring/violations/count/student/${studentId}/exam/${examId}`);
        return response.data;
    } catch (error) {
        console.error('Failed to get violation count:', error);
        return { violationCount: 0 };
    }
};

export const getViolations = async (studentId, examId) => {
    try {
        const response = await API.get(`/proctoring/violations/student/${studentId}/exam/${examId}`);
        return response.data;
    } catch (error) {
        console.error('Failed to get violations:', error);
        return [];
    }
};

export default API;