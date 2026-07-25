import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { 
    Users, 
    BookOpen, 
    Activity, 
    Settings, 
    Shield, 
    Database, 
    AlertCircle,
    GraduationCap,
    TrendingUp,
    TrendingDown,
    Calendar,
    ArrowUpRight,
    Clock,
    CheckCircle2,
    BarChart3,
    PieChart as PieChartIcon
} from 'lucide-react';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AdminDashboard = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [data, setData] = useState({
        stats: {
            total_users: 0,
            total_tests: 0,
            total_instructors: 0,
            total_students: 0,
            avg_band_score: 6.5 // Mock
        },
        chart_data: [],
        recent_users: [],
        logs: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [activeTab, setActiveTab] = useState('7D');

    const weeklyActivity = [
        { day: 'Mon', students: 45 },
        { day: 'Tue', students: 52 },
        { day: 'Wed', students: 48 },
        { day: 'Thu', students: 61 },
        { day: 'Fri', students: 55 },
        { day: 'Sat', students: 40 },
        { day: 'Sun', students: 35 },
    ];

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get('/admin/dashboard');
                setData(prev => ({
                    ...prev,
                    ...response.data,
                    stats: {
                        ...prev.stats,
                        ...response.data.stats
                    }
                }));
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch admin data:", err);
                setError("Failed to load dashboard data. Please try again.");
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const statCards = [
        { 
            title: 'Total Users', 
            value: data.stats.total_users, 
            icon: <Users size={20} />, 
            color: 'text-indigo-600 dark:text-indigo-400',
            bg: 'bg-indigo-50 dark:bg-indigo-950/40',
            trend: '+12%',
            trendUp: true
        },
        { 
            title: 'Total Tests', 
            value: data.stats.total_tests, 
            icon: <BookOpen size={20} />, 
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
            trend: '+5%',
            trendUp: true
        },
        { 
            title: 'Avg. Band Score', 
            value: data.stats.avg_band_score, 
            icon: <BarChart3 size={20} />, 
            color: 'text-purple-600 dark:text-purple-400',
            bg: 'bg-purple-50 dark:bg-purple-950/40',
            trend: '0.2',
            trendUp: true
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-slate-500 font-medium">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Header Section */}
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 bg-indigo-600 rounded-xl text-white" aria-hidden="true">
                            <Shield size={20} />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Admin Dashboard</h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-[13px]">
                        Welcome back! Here's what's happening on your platform today.
                    </p>
                </div>
                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <div className="flex flex-col items-end hidden md:flex" aria-label="Current date and time">
                        <span className="text-[13px] font-black text-slate-900 dark:text-white">
                            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 flex items-center gap-1">
                            <Clock size={10} aria-hidden="true" /> {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                    <button 
                        onClick={() => navigate('/admin/settings')}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-[13px] hover:bg-indigo-600 dark:hover:bg-indigo-50 transition-all shadow-lg shadow-slate-900/10 dark:shadow-white/5"
                        aria-label="Go to Admin Settings"
                    >
                        <Settings size={16} aria-hidden="true" />
                        Settings
                    </button>
                </div>
            </header>

            {error && (
                <div 
                    className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-5 rounded-2xl flex items-center gap-4"
                    role="alert"
                >
                    <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-xl text-red-600 dark:text-red-400" aria-hidden="true">
                        <AlertCircle size={20} />
                    </div>
                    <p className="text-red-700 dark:text-red-400 font-bold text-sm">{error}</p>
                </div>
            )}

            {/* Stats Grid */}
            <section 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                aria-label="Platform Statistics"
            >
                {statCards.map((card, index) => (
                    <div
                        key={index}
                        className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform duration-500" aria-hidden="true">
                            {card.icon}
                        </div>
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-2xl ${card.bg} ${card.color}`} aria-hidden="true">
                                {card.icon}
                            </div>
                            <div 
                                className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full ${card.trendUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-red-50 text-red-600 dark:bg-red-950/30'}`}
                                aria-label={`Trend: ${card.trendUp ? 'Up' : 'Down'} ${card.trend}`}
                            >
                                {card.trendUp ? <TrendingUp size={12} aria-hidden="true" /> : <TrendingDown size={12} aria-hidden="true" />}
                                {card.trend}
                            </div>
                        </div>
                        <h3 className="text-[12px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{card.title}</h3>
                        <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{card.value}</p>
                    </div>
                ))}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                {/* Main Analytics: Active Students Area Chart */}
                <section 
                    className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
                    aria-label="Student Activity Chart"
                >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                                <Activity size={20} className="text-indigo-600" aria-hidden="true" />
                                Student Activity
                            </h3>
                            <p className="text-slate-500 dark:text-slate-400 text-[12px] font-medium mt-0.5">Real-time engagement across the platform</p>
                        </div>
                        <div className="flex bg-slate-50 dark:bg-slate-800 p-1 rounded-xl" role="tablist" aria-label="Chart time range">
                            {['7D', '30D', '90D'].map(tab => (
                                <button 
                                    key={tab} 
                                    role="tab"
                                    aria-selected={activeTab === tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-4 py-1.5 rounded-lg text-[11px] font-black transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-2 dark:ring-offset-slate-800 ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="h-[300px] w-full" role="img" aria-label="Area chart showing student activity over time">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyActivity}>
                                <defs>
                                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
                                <XAxis 
                                    dataKey="day" 
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis 
                                    hide 
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: isDarkMode ? '#0f172a' : '#fff', 
                                        borderRadius: '16px', 
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        color: isDarkMode ? '#fff' : '#000'
                                    }}
                                    itemStyle={{ fontWeight: 800, fontSize: '12px' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="students" 
                                    stroke="#4f46e5" 
                                    strokeWidth={4}
                                    fillOpacity={1} 
                                    fill="url(#colorStudents)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </section>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activity Feed */}
                <section 
                    className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
                    aria-label="Recent Activity Feed"
                >
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Recent Activity</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-[12px] font-medium mt-0.5">Latest system and user events</p>
                        </div>
                        <Link 
                            to="/admin/logs" 
                            className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-500 hover:text-indigo-600 transition-colors"
                            aria-label="View all activity logs"
                        >
                            <ArrowUpRight size={20} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="space-y-6">
                        {data.logs && data.logs.length > 0 ? (
                            data.logs.slice(0, 5).map((log) => (
                                <div key={log.id} className="flex items-start gap-4 group">
                                    <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all duration-300" aria-hidden="true">
                                        <Database size={18} />
                                    </div>
                                    <div className="flex-1 border-b border-slate-50 dark:border-slate-800/50 pb-4 last:border-0">
                                        <p className="text-[13px] font-bold text-slate-700 dark:text-slate-300 leading-snug">{log.description}</p>
                                        <div className="flex items-center gap-3 mt-1.5">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                <Clock size={10} aria-hidden="true" /> {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <span className="text-[10px] font-black text-indigo-500/50 uppercase tracking-widest">
                                                System
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4" aria-hidden="true">
                                    <Database size={24} className="text-slate-300" />
                                </div>
                                <p className="text-slate-500 font-bold text-sm">No activity logs found</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Recent Registrations Table */}
                <section 
                    className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
                    aria-label="New Members Table"
                >
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">New Members</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-[12px] font-medium mt-0.5">Recently joined platform users</p>
                        </div>
                        <Link 
                            to="/admin/users" 
                            className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-[12px] font-black text-slate-600 dark:text-slate-400 hover:bg-indigo-600 hover:text-white transition-all"
                            aria-label="View all members"
                        >
                            View All
                        </Link>
                    </div>

                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full">
                            <caption className="sr-only">List of recently registered members</caption>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                {data.recent_users && data.recent_users.length > 0 ? (
                                    data.recent_users.slice(0, 5).map((user) => (
                                        <tr key={user.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                                            <td className="py-4 pr-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black text-sm shadow-sm group-hover:scale-110 transition-transform" aria-hidden="true">
                                                        {user.full_name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-[13px] font-black text-slate-900 dark:text-white leading-none">{user.full_name}</span>
                                                        <span className="text-[10px] font-bold text-slate-400 mt-1 truncate max-w-[120px]">{user.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest
                                                    ${user.role === 'admin' ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400' : 
                                                      user.role === 'instructor' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400' : 
                                                      'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="py-4 pl-4 text-right">
                                                <Link 
                                                    to={
                                                        user.role === 'student' ? '/admin/students' :
                                                        user.role === 'instructor' ? '/admin/instructors' :
                                                        '/admin/users'
                                                    } 
                                                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors inline-block"
                                                    aria-label={`View details for ${user.full_name}`}
                                                >
                                                    <ArrowUpRight size={18} aria-hidden="true" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="py-12 text-center text-slate-400 font-bold text-sm">
                                            No recent members found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AdminDashboard;