import axios from 'axios';

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	if (token) {
		config.headers = config.headers || {};
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

export default api;

export function attachUnauthorizedInterceptor(store) {
	api.interceptors.response.use(
		(r) => r,
		(err) => {
			if (err.response?.status === 401) {
				try { store.dispatch({ type: 'auth/logout' }); } catch {}
				window.location.href = '/login';
			}
			return Promise.reject(err);
		},
	);
}







