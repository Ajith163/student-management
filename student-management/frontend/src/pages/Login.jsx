import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { setCredentials } from '../store/index.js';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../lib/apiClient.js';
import { TextField, Button, Typography, Paper, IconButton, InputAdornment, Box, Stack } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNotify } from '../lib/notify.js';

const LoginSchema = Yup.object({
	email: Yup.string().email('Invalid email').required('Required'),
	password: Yup.string().min(6, 'Min 6 characters').required('Required'),
});

export default function Login() {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const [error, setError] = useState('');
	const [showPw, setShowPw] = useState(false);
	const notify = useNotify();

	return (
		<Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
			<Paper elevation={3} sx={{ width: '100%', maxWidth: 420, p: 4, borderRadius: 3 }}>
				<Stack spacing={2}>
					<Box>
						<Typography variant="h5" fontWeight={700}>Welcome back</Typography>
						<Typography variant="body2" color="text.secondary">Sign in to continue</Typography>
					</Box>
					<Formik
						initialValues={{ email: '', password: '' }}
						validationSchema={LoginSchema}
						onSubmit={async (values, { setSubmitting }) => {
							setError('');
							try {
								const { data } = await api.post('/auth/login', values);
								dispatch(setCredentials({ user: data.user, token: data.token }));
								notify('Logged in', { variant: 'success' });
								navigate('/');
							} catch (e) {
								setError(e.response?.data?.error || 'Login failed');
								notify('Login failed', { variant: 'error' });
							} finally {
								setSubmitting(false);
							}
						}}
					>
						{({ isSubmitting, errors, touched }) => (
							<Form>
								<Stack spacing={2}>
									<Field name="email" as={TextField} label="Email" fullWidth size="medium" error={touched.email && !!errors.email} helperText={<ErrorMessage name="email" />} />
									<Field name="password" type={showPw ? 'text' : 'password'} as={TextField} label="Password" fullWidth size="medium" error={touched.password && !!errors.password} helperText={<ErrorMessage name="password" />} InputProps={{ endAdornment: (
										<InputAdornment position="end">
											<IconButton onClick={() => setShowPw((s) => !s)} edge="end" aria-label="toggle password visibility">
												{showPw ? <VisibilityOff /> : <Visibility />}
											</IconButton>
										</InputAdornment>
									) }} />
									{error && <Typography color="error">{error}</Typography>}
									<Button type="submit" variant="contained" size="large" disabled={isSubmitting} fullWidth>Login</Button>
									<Typography variant="body2" color="text.secondary" textAlign="center">No account? <Link to="/register">Register</Link></Typography>
								</Stack>
							</Form>
						)}
					</Formik>
				</Stack>
			</Paper>
		</Box>
	);
}


