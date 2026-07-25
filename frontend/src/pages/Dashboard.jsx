import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    if (String(user?.role || '').toLowerCase() === 'instructor') {
        return <Navigate to="/instructor/dashboard" replace />;
    }

    return <StudentDashboard />;
};

export default Dashboard;
