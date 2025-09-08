import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../lib/apiClient.js';
import { TextField, Button, Typography, Paper, MenuItem, Box, Stack, IconButton, InputAdornment } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNotify } from '../lib/notify.js';

const Schema = Yup.object({
	name: Yup.string().required('Required'),
	email: Yup.string().email('Invalid').required('Required'),
	password: Yup.string().min(6, 'Min 6 characters').required('Required'),
	role: Yup.string().oneOf(['teacher', 'admin']).optional(),
});

export default function Register() {
	const navigate = useNavigate();
	const notify = useNotify();
	const [error, setError] = useState('');
	const [showPw, setShowPw] = useState(false);

	return (
		<Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
			<Paper elevation={3} sx={{ width: '100%', maxWidth: 520, p: 4, borderRadius: 3 }}>
				<Stack spacing={2}>
					<Box>
						<Typography variant="h5" fontWeight={700}>Create your account</Typography>
						<Typography variant="body2" color="text.secondary">Register to get started</Typography>
					</Box>
					<Formik
						initialValues={{ name: '', email: '', password: '', role: 'teacher' }}
						validationSchema={Schema}
						onSubmit={async (values, { setSubmitting }) => {
							setError('');
							try {
								await api.post('/auth/register', values);
								notify('Registered successfully', { variant: 'success' });
								navigate('/login');
							} catch (e) {
								const msg = e.response?.data?.error || e.response?.data?.details || 'Registration failed';
								setError(msg);
								console.error('Register failed:', e.response?.data || e.message);
								notify(msg, { variant: 'error' });
							} finally {
								setSubmitting(false);
							}
						}}
					>
						{({ isSubmitting, errors, touched, values, setFieldValue }) => (
							<Form>
								<Stack spacing={2}>
									<Field name="name" as={TextField} label="Name" fullWidth size="medium" error={touched.name && !!errors.name} helperText={<ErrorMessage name="name" />} />
									<Field name="email" as={TextField} label="Email" fullWidth size="medium" error={touched.email && !!errors.email} helperText={<ErrorMessage name="email" />} />
									<Field name="password" type={showPw ? 'text' : 'password'} as={TextField} label="Password" fullWidth size="medium" error={touched.password && !!errors.password} helperText={<ErrorMessage name="password" />} InputProps={{ endAdornment: (
										<InputAdornment position="end">
											<IconButton onClick={() => setShowPw((s) => !s)} edge="end" aria-label="toggle password visibility">
												{showPw ? <VisibilityOff /> : <Visibility />}
											</IconButton>
										</InputAdornment>
									) }} />
									<TextField select label="Role" value={values.role} onChange={(e) => setFieldValue('role', e.target.value)} fullWidth size="medium">
										<MenuItem value="teacher">Teacher</MenuItem>
										<MenuItem value="admin">Admin</MenuItem>
									</TextField>
									{error && <Typography color="error">{error}</Typography>}
									<Button type="submit" variant="contained" size="large" disabled={isSubmitting} fullWidth>Register</Button>
									<Typography variant="body2" color="text.secondary" textAlign="center">Already have an account? <Link to="/login">Login</Link></Typography>
								</Stack>
							</Form>
						)}
					</Formik>
				</Stack>
			</Paper>
		</Box>
	);
}


