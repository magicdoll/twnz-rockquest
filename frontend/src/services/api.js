import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่';
    return Promise.reject(new Error(msg));
  }
);

export default api;
