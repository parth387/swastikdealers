import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { selectIsAuthenticated, selectCheckingAuth } from '../store/slices/authSlice';

/**
 * Protected Route Component
 * 
 * Redirects to login if user is not authenticated
 * Can optionally check for specific roles
 */
function ProtectedRoute({ children, requiredRole = null }) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const checkingAuth = useAppSelector(selectCheckingAuth);
  const userRole = useAppSelector((state) => state.auth.user?.role);

  // Show loading while checking auth
  if (checkingAuth) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role if required
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/404" replace />;
  }

  return children;
}

export default ProtectedRoute;
