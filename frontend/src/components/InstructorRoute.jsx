import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const InstructorRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }
    
    // Check if user is logged in AND has instructor role (or admin)
    if (!user || (user.role !== 'instructor' && user.role !== 'admin')) {
        return <Navigate to="/login" />;
    }
    
    return children;
};

export default InstructorRoute;
