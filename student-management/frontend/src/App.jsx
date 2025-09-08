import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { RequireAuth, RequireAdmin } from './components/RequireAuth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StudentsList from './pages/Students/List.jsx';
import StudentForm from './pages/Students/Form.jsx';
import ImportStudents from './pages/Students/Import.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

export default function App() {
	return (
		<Routes>
			<Route element={<Layout />}>
				<Route index element={<RequireAuth><Dashboard /></RequireAuth>} />
				<Route path="students" element={<RequireAuth><StudentsList /></RequireAuth>} />
				{/* Create allowed for admin only */}
				<Route element={<RequireAdmin />}>
					<Route path="students/new" element={<StudentForm />} />
				</Route>
				{/* Edit/Import admin only */}
				<Route element={<RequireAdmin />}>
					<Route path="students/:id" element={<StudentForm />} />
					<Route path="students/import" element={<ImportStudents />} />
				</Route>
			</Route>
			<Route path="/login" element={<Login />} />
			<Route path="/register" element={<Register />} />
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}

