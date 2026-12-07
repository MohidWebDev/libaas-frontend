import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getAuthToken, getStoredUser } from '../services/auth';

function AdminRoute() {
  const location = useLocation();

  if (!getAuthToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (getStoredUser()?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
