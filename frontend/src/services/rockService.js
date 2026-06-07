import api from './api';

export const getAllRocks = () => api.get('/rocks');
export const getRockBySlug = (slug) => api.get(`/rocks/${slug}`);
