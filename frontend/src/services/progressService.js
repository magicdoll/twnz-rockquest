import api from './api';

export const getStudentProgress = (studentId) => api.get(`/progress/${studentId}`);
export const getRockProgress = (studentId, rockSlug) => api.get(`/progress/${studentId}/rock/${rockSlug}`);
export const saveProgress = (data) => api.post('/progress/save', data);
export const getStudentCards = (studentId) => api.get(`/cards/${studentId}`);
export const unlockMysteryCard = (studentId) => api.post('/cards/mystery', { studentId });
