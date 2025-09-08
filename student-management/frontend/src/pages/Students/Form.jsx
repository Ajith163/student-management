import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { TextField, Button, MenuItem, Stack, Typography, Card, CardContent, Avatar, Box } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../lib/apiClient.js';
import { useNotify } from '../../lib/notify.js';
import { fileUrl } from '../../lib/url.js';

const CLASS_OPTIONS = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

const Schema = Yup.object({
  rollNumber: Yup.string()
    .matches(/^[A-Za-z0-9]+$/, 'Use letters and digits only')
    .required('Required'),
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
  email: Yup.string().email('Invalid email').nullable(),
  className: Yup.string().oneOf(CLASS_OPTIONS, 'Select a valid class').required('Required'),
  gender: Yup.string().oneOf(['male','female','other']).required('Required'),
  dateOfBirth: Yup.date()
    .nullable()
    .transform((value, originalValue) => (originalValue === '' ? null : value))
    .max(new Date(), 'Date of Birth cannot be in the future'),
});

export default function StudentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const notify = useNotify();

  const [initial, setInitial] = useState({
    rollNumber: '',
    firstName: '',
    lastName: '',
    email: '',
    className: '',
    gender: 'male',
    dateOfBirth: '',
    photo: null,
    photoUrl: '',
  });

  useEffect(() => {
    if (isEdit) {
      api.get(`/students/${id}`).then(({ data }) => {
        setInitial({ ...data, photo: null });
      });
    }
  }, [id, isEdit]);

  return (
    <Box className="p-4 max-w-4xl mx-auto">
      <Typography variant="h4" className="mb-6 font-bold text-center text-blue-700">
        {isEdit ? 'Edit' : 'Add'} Student
      </Typography>

      <Card sx={{ boxShadow: 6, borderRadius: 4, overflow: 'visible' }}>
        <CardContent>
          <Formik
            initialValues={initial}
            enableReinitialize
            validationSchema={Schema}
            validateOnMount
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              const form = new FormData();
              Object.entries(values).forEach(([k, v]) => {
                if (k === 'photo') return;
                if (k === 'dateOfBirth' && (v === '' || v === 'Invalid date')) return;
                if (v !== undefined && v !== null) form.append(k, v);
              });
              if (values.photo) form.append('photo', values.photo);
              try {
                if (isEdit) {
                  await api.put(`/students/${id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
                  notify('Student updated', { variant: 'success' });
                } else {
                  await api.post('/students', form, { headers: { 'Content-Type': 'multipart/form-data' } });
                  notify('Student created', { variant: 'success' });
                  resetForm();
                }
                navigate('/students');
              } catch (err) {
                const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Submission failed';
                notify(msg, { variant: 'error' });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting, setFieldValue, errors, touched, values, isValid, dirty }) => (
              <Form className="space-y-6">
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                  <Field
                    name="rollNumber"
                    as={TextField}
                    label="Roll Number"
                    type="text"
                    fullWidth
                    inputProps={{ inputMode: 'text', pattern: '[A-Za-z0-9]+' }}
                    error={touched.rollNumber && !!errors.rollNumber}
                    helperText={<ErrorMessage name="rollNumber" />}
                  />
                  <TextField
                    select
                    label="Class"
                    value={values.className}
                    onChange={(e) => setFieldValue('className', e.target.value)}
                    fullWidth
                    error={touched.className && !!errors.className}
                    helperText={<ErrorMessage name="className" />}
                  >
                    {CLASS_OPTIONS.map((opt) => (
                      <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                    ))}
                  </TextField>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                  <Field name="firstName" as={TextField} label="First Name" fullWidth error={touched.firstName && !!errors.firstName} helperText={<ErrorMessage name="firstName" />} />
                  <Field name="lastName" as={TextField} label="Last Name" fullWidth error={touched.lastName && !!errors.lastName} helperText={<ErrorMessage name="lastName" />} />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                  <Field name="email" as={TextField} label="Email" fullWidth error={touched.email && !!errors.email} helperText={<ErrorMessage name="email" />} />
                  <TextField select label="Gender" value={values.gender} onChange={(e) => setFieldValue('gender', e.target.value)} fullWidth>
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                  <Box flex={1}>
                    <TextField
                      label="Date of Birth"
                      type="date"
                      value={values.dateOfBirth || ''}
                      onChange={(e) => setFieldValue('dateOfBirth', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      inputProps={{ max: new Date().toISOString().split('T')[0] }}
                      fullWidth
                      error={touched.dateOfBirth && !!errors.dateOfBirth}
                      helperText={<ErrorMessage name="dateOfBirth" />}
                    />
                  </Box>
                  <Box flex={1} display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={2}>
                    <Avatar src={values.photo ? URL.createObjectURL(values.photo) : fileUrl(values.photoUrl || '')} sx={{ width: 64, height: 64, borderRadius: 2, border: '2px solid #1976d2' }} />
                    <Button variant="contained" component="label">
                      Upload Photo
                      <input type="file" accept="image/*" hidden onChange={(e) => setFieldValue('photo', e.currentTarget.files?.[0])} />
                    </Button>
                  </Box>
                </Stack>

                <Box textAlign="right">
                  <Button type="submit" variant="contained" size="large" disabled={isSubmitting || !isValid || !dirty} sx={{ px: 6, py: 1.5, borderRadius: 3, fontWeight: 600 }}>
                    {isEdit ? 'Update' : 'Create'}
                  </Button>
                </Box>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </Box>
  );
}
