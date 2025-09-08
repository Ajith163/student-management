import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

export function RequireAuth({ children }) {
	const token = useSelector((s) => s.auth.token);
	if (!token) return <Navigate to="/login" replace />;
	return children ? children : <Outlet />;
}

export function RequireAdmin({ children }) {
	const { token, user } = useSelector((s) => s.auth);
	if (!token) return <Navigate to="/login" replace />;
	if (user?.role !== 'admin') return <Navigate to="/" replace />;
	return children ? children : <Outlet />;
}

export default RequireAuth;


