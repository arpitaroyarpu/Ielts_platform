import { useContext, useState, useEffect } from 'react';
import AuthContext from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ClipboardCheck, Activity } from 'lucide-react';
import api from '../api/axios';

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);
    const { isDarkMode } = useTheme();
    const [stats, setStats] = useState({
        students: 0,
        pendingReviews: 0,
        assignedTests: 0,
        avgPerformance: 'N/A'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch submissions to get pending count
                // In a real app, we should have a dedicated stats endpoint
                const submissionsRes = await api.get('/admin/submissions');
                const pendingCount = submissionsRes.data.length; // Endpoint returns filtered pending/processing list
                
                // For other stats, we might need other endpoints or just mock for now as they are not the focus
                setStats(prev => ({
                    ...prev,
                    pendingReviews: pendingCount
                }));
            } catch (error) {
                console.error('Error fetching teacher stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Portal</h1>
                        <span className="px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full">
                            {user?.role === 'admin' ? 'Admin Access' : 'Instructor'}
                        </span>
                    </div>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">Welcome back, {user?.full_name}!</p>
                </div>
            </div>

            {/* Teacher Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-slate-800 overflow-hidden shadow rounded-lg border-l-4 border-emerald-500 dark:border-emerald-600">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-emerald-100 dark:bg-emerald-900/30 rounded-md p-3">
                                <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">My Students</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{stats.students}</dd>
                            </div>
                        </div>
                    </div>
                </div>
                <Link to={user?.role === 'admin' ? "/admin/evaluation-queue" : "/instructor/evaluations"} className="bg-white dark:bg-slate-800 overflow-hidden shadow rounded-lg border-l-4 border-emerald-500 dark:border-emerald-600 hover:shadow-md transition-shadow cursor-pointer block">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-emerald-100 dark:bg-emerald-900/30 rounded-md p-3">
                                <ClipboardCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Pending Reviews</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">
                                    {loading ? '...' : stats.pendingReviews}
                                </dd>
                            </div>
                        </div>
                    </div>
                </Link>
                <div className="bg-white dark:bg-slate-800 overflow-hidden shadow rounded-lg border-l-4 border-emerald-500 dark:border-emerald-600">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-emerald-100 dark:bg-emerald-900/30 rounded-md p-3">
                                <BookOpen className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Assigned Tests</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{stats.assignedTests}</dd>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 overflow-hidden shadow rounded-lg border-l-4 border-emerald-500 dark:border-emerald-600">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-emerald-100 dark:bg-emerald-900/30 rounded-md p-3">
                                <Activity className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Avg. Performance</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{stats.avgPerformance}</dd>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 shadow rounded-lg">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-slate-700">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">Recent Student Activity</h3>
                </div>
                <div className="px-4 py-5 sm:p-6 text-center text-gray-500 dark:text-gray-400 py-12">
                    No recent activity found.
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
