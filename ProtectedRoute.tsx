import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  const isStaff = localStorage.getItem('isStaff') === 'true';

  if (!isStaff) {
    // If not staff, redirect to home page (Cartier & Miller website)
    // This effectively hides the admin panel from unauthorized users/bots
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
