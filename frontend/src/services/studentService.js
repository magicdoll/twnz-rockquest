import api from './api';

export const checkStudent = (studentId) => api.get(`/auth/check/${studentId}`);
export const login = (studentId) => api.post('/auth/login', { student_id: studentId });
export const register = (studentId, name) => api.post('/auth/register', { student_id: studentId, name });
