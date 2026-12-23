import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { user, isAuthLoading } = useAuth();
    const location = useLocation();

    if (isAuthLoading) return null;

    if (!user) {
        const returnPath = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?next=${returnPath}`} replace />;
    }

    return children;
}
