import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
    LayoutDashboard, 
    BookOpen, 
    Award, 
    LogOut, 
    Menu, 
    ChevronDown,
    ChevronRight,
    GraduationCap,
    ClipboardCheck,
    Sun,
    Moon
} from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const TeacherLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [expandedMenus, setExpandedMenus] = useState({});
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
    const { isDarkMode, toggleTheme } = useTheme();
    const [breadcrumbLabels, setBreadcrumbLabels] = useState({});

    const toggleMenu = (title) => {
        setExpandedMenus(prev => ({
            ...prev,
            [title]: !prev[title]
        }));
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        {
            title: 'Dashboard',
            icon: <LayoutDashboard size={20} />,
            path: '/instructor/dashboard'
        },
        {
            title: 'Evaluation Queue',
            icon: <ClipboardCheck size={20} />,
            path: '/instructor/evaluations'
        },
        {
            title: 'Speaking Evaluation',
            icon: <Award size={20} />,
            path: '/instructor/speaking-evaluation'
        },
        {
            title: 'Test Management',
            icon: <BookOpen size={20} />,
            submenu: [
                { name: 'IELTS Tests', path: '/instructor/tests' },
                { name: 'Sections', path: '/instructor/sections' },
                // { name: 'Test Builder', path: '/instructor/test-builder' },
                // { name: 'Difficulty Levels', path: '/instructor/difficulty' },
            ]
        },
    ];

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
            {/* Sidebar */}
            <aside 
                className={`${
                    sidebarOpen ? 'w-64' : 'w-20'
                } bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col fixed inset-y-0 left-0 z-30 shadow-xl`}
            >
                <div className="h-16 flex items-center justify-center border-b border-slate-800 bg-slate-900">
                    <Link to="/instructor/dashboard" className="flex items-center gap-2">
                        <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
                            <GraduationCap size={20} />
                        </div>
                        {sidebarOpen && (
                            <span className="font-bold text-xl text-white">Teacher<span className="text-emerald-400">Panel</span></span>
                        )}
                    </Link>
                </div>

                <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
                    <nav className="px-3 space-y-1">
                        {menuItems.map((item, index) => (
                            <div key={index}>
                                {item.submenu ? (
                                    <>
                                        <button
                                            onClick={() => sidebarOpen ? toggleMenu(item.title) : null}
                                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                                expandedMenus[item.title] 
                                                    ? 'bg-slate-800 text-emerald-400' 
                                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                {item.icon}
                                                {sidebarOpen && <span>{item.title}</span>}
                                            </div>
                                            {sidebarOpen && (
                                                expandedMenus[item.title] 
                                                    ? <ChevronDown size={16} /> 
                                                    : <ChevronRight size={16} />
                                            )}
                                        </button>
                                        
                                        {/* Submenu */}
                                        {sidebarOpen && expandedMenus[item.title] && (
                                            <div className="mt-1 ml-4 space-y-1 pl-4 border-l-2 border-slate-700">
                                                {item.submenu.map((subItem, subIndex) => (
                                                    <Link
                                                        key={subIndex}
                                                        to={subItem.path}
                                                        className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                                                            location.pathname === subItem.path
                                                                ? 'text-emerald-400 font-medium bg-slate-800'
                                                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                                        }`}
                                                    >
                                                        {subItem.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                            location.pathname === item.path
                                                ? 'bg-emerald-600 text-white shadow-md'
                                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        {item.icon}
                                        {sidebarOpen && <span>{item.title}</span>}
                                    </Link>
                                )}
                            </div>
                        ))}
                    </nav>
                </div>

                <div className="p-4 border-t border-slate-800 bg-slate-900">
                    <button 
                        onClick={handleLogout}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 transition-colors ${
                            !sidebarOpen && 'justify-center'
                        }`}
                    >
                        <LogOut size={20} />
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
                sidebarOpen ? 'ml-64' : 'ml-20'
            }`}>
                {/* Header */}
                <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20 px-6 flex items-center justify-between shadow-sm transition-colors duration-200">
                    <button 
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                        >
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                                {user?.full_name?.charAt(0) || 'T'}
                            </div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{user?.full_name || 'Instructor'}</span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
                    <Outlet context={{ setBreadcrumbLabels }} />
                </main>
            </div>
        </div>
    );
};

export default TeacherLayout;
