import { configureStore, createSlice } from '@reduxjs/toolkit';

const persistedUser = (() => {
	try {
		const raw = localStorage.getItem('user');
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
})();

const authSlice = createSlice({
	name: 'auth',
	initialState: { user: persistedUser, token: localStorage.getItem('token') || null },
	reducers: {
		setCredentials(state, action) {
			state.user = action.payload.user;
			state.token = action.payload.token;
			localStorage.setItem('token', action.payload.token);
			localStorage.setItem('user', JSON.stringify(action.payload.user));
		},
		logout(state) {
			state.user = null;
			state.token = null;
			localStorage.removeItem('token');
			localStorage.removeItem('user');
		},
	},
});

export const { setCredentials, logout } = authSlice.actions;

export const store = configureStore({
	reducer: {
		auth: authSlice.reducer,
	},
});

export default store;







