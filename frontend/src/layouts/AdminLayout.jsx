import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
    LayoutDashboard, 
    BookOpen, 
    Users, 
    Award, 
    BarChart2, 
    FileText, 
    MessageSquare, 
    Settings, 
    Shield, 
    LogOut, 
    Menu, 
    ChevronDown,
    ChevronRight,
    Library,
    GraduationCap,
    Sun,
    Moon,
    UserCircle,
    Database,
    Bell,
    Layers,
    PieChart,
    Activity
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';

const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1280);
    const [expandedGroups, setExpandedGroups] = useState({
        'Test Management': true,
        'User Management': true
    });
    const [breadcrumbLabels, setBreadcrumbLabels] = useState({});
    const { isDarkMode, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    // Auto-close sidebar on mobile/tablet on route change
    React.useEffect(() => {
        if (window.innerWidth < 1280) {
            setSidebarOpen(false);
        }
    }, [location.pathname]);

    // Handle window resize for sidebar
    React.useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1280) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    React.useEffect(() => {
        const segs = location.pathname.split('/').filter((x) => x);
        setBreadcrumbLabels((prev) => {
            const next = {};
            for (const s of segs) {
                if (prev[s]) next[s] = prev[s];
            }
            return next;
        });
    }, [location.pathname]);

    React.useEffect(() => {
        const lockBodyScrollIfMobile = () => {
            const isMobile = window.innerWidth < 768;
            if (isMobile && sidebarOpen) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        };
        lockBodyScrollIfMobile();
        window.addEventListener('resize', lockBodyScrollIfMobile);
        return () => {
            window.removeEventListener('resize', lockBodyScrollIfMobile);
            document.body.style.overflow = '';
        };
    }, [sidebarOpen]);

    React.useEffect(() => {
        const html = document.documentElement;
        const body = document.body;
        const prevHtmlOverflow = html.style.overflow;
        const prevBodyOverflow = body.style.overflow;
        const prevHtmlHeight = html.style.height;
        const prevBodyHeight = body.style.height;
        html.style.overflow = 'hidden';
        body.style.overflow = 'hidden';
        html.style.height = '100%';
        body.style.height = '100%';
        return () => {
            html.style.overflow = prevHtmlOverflow;
            body.style.overflow = prevBodyOverflow;
            html.style.height = prevHtmlHeight;
            body.style.height = prevBodyHeight;
        };
    }, []);
    const toggleGroup = (title) => {
        if (!sidebarOpen) {
            setSidebarOpen(true);
        }
        setExpandedGroups(prev => ({
            ...prev,
            [title]: !prev[title]
        }));
    };

    const handleKeyDown = (e, title) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleGroup(title);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const menuGroups = [
        {
            group: 'Main',
            items: [
                {
                    title: 'Dashboard',
                    icon: <LayoutDashboard size={18} />,
                    path: '/admin/dashboard'
                },
                {
                    title: 'Teacher Panel',
                    icon: <GraduationCap size={18} />,
                    path: '/admin/teacher-panel'
                }
            ]
        },
        {
            group: 'Academic',
            items: [
                {
                    title: 'Test Management',
                    icon: <BookOpen size={18} />,
                    submenu: [
                        { name: 'IELTS Tests', path: '/admin/tests' },
                        { name: 'Sections', path: '/admin/sections' },
                    ]
                },
                {
                    title: 'Evaluation & AI',
                    icon: <Award size={18} />,
                    submenu: [
                        { name: 'Writing Evaluation', path: '/admin/evaluation/writing' },
                        { name: 'Speaking Evaluation', path: '/admin/evaluation/speaking' },
                    ]
                }
            ]
        },
        {
            group: 'People',
            items: [
                {
                    title: 'User Management',
                    icon: <Users size={18} />,
                    submenu: [
                        { name: 'Instructors', path: '/admin/instructors' },
                        { name: 'Students', path: '/admin/students' },
                    ]
                },
                {
                    title: 'Student Success',
                    icon: <Activity size={18} />,
                    submenu: [
                        { name: 'Progress Tracking', path: '/admin/results?view=progress' },
                        { name: 'Performance History', path: '/admin/results?view=performance' },
                    ]
                }
            ]
        },
        {
            group: 'Reports & Content',
            items: [
                {
                    title: 'Results & Reports',
                    icon: <FileText size={18} />,
                    submenu: [
                        { name: 'All Results', path: '/admin/results?view=all' },
                        { name: 'Band Score Analysis', path: '/admin/analytics' },
                    ]
                },
                {
                    title: 'Content & Resources',
                    icon: <Library size={18} />,
                    submenu: [
                        { name: 'Study Materials', path: '/admin/materials' },
                        { name: 'Vocabulary', path: '/admin/vocabulary' },
                        { name: 'Blog Management', path: '/admin/blogs' },
                    ]
                }
            ]
        },
        {
            group: 'System',
            items: [
                {
                    title: 'Analytics',
                    icon: <BarChart2 size={18} />,
                    submenu: [
                        { name: 'General Stats', path: '/admin/analytics' },
                    ]
                },
                {
                    title: 'Settings & Security',
                    icon: <Shield size={18} />,
                    submenu: [
                        { name: 'Admin Users', path: '/admin/users' },
                        { name: 'System Settings', path: '/admin/settings' },
                    ]
                }
            ]
        }
    ];

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`fixed xl:static inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}
                    ${sidebarOpen ? 'w-72' : 'xl:w-24'}
                    bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 shadow-2xl xl:shadow-none`}
                aria-label="Sidebar Navigation"
            >
                {/* Logo Section */}
                <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl">
                    <Link 
                        to="/admin/dashboard" 
                        className="flex items-center gap-3 group"
                        aria-label="IELTS Platform Admin Dashboard"
                    >
                        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                            <Shield size={20} strokeWidth={2.5} />
                        </div>
                        {sidebarOpen && (
                            <div className="flex flex-col">
                                <span className="font-black text-sm text-white tracking-tight leading-none uppercase">IELTS <span className="text-indigo-400">Platfrom</span></span>
                                <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mt-0.5">Admin Panel</span>
                            </div>
                        )}
                    </Link>
                </div>

                {/* Navigation Section */}
                <nav 
                    className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar space-y-8"
                    aria-label="Admin Navigation Menu"
                >
                    {menuGroups.map((group, groupIdx) => (
                        <div key={groupIdx} className="space-y-2">
                            {sidebarOpen && (
                                <h3 className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">
                                    {group.group}
                                </h3>
                            )}
                            
                            <div className="space-y-1">
                                {group.items.map((item, itemIdx) => (
                                    <div key={itemIdx}>
                                        {item.submenu ? (
                                            <>
                                                <button
                                                    onClick={() => toggleGroup(item.title)}
                                                    onKeyDown={(e) => handleKeyDown(e, item.title)}
                                                    aria-expanded={expandedGroups[item.title]}
                                                    aria-haspopup="true"
                                                    aria-controls={`submenu-${item.title.replace(/\s+/g, '-').toLowerCase()}`}
                                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[13px] font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-2 ring-offset-slate-900 ${
                                                        expandedGroups[item.title] 
                                                            ? 'bg-indigo-600/10 text-indigo-400' 
                                                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                                    }`}
                                                    aria-label={`${item.title} submenu, ${expandedGroups[item.title] ? 'expanded' : 'collapsed'}`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className={`${expandedGroups[item.title] ? 'text-indigo-400' : 'text-slate-500'}`}>
                                                            {item.icon}
                                                        </span>
                                                        {sidebarOpen && <span>{item.title}</span>}
                                                    </div>
                                                    {sidebarOpen && (
                                                        <ChevronRight 
                                                            size={14} 
                                                            className={`transition-transform duration-300 ${expandedGroups[item.title] ? 'rotate-90' : ''}`} 
                                                        />
                                                    )}
                                                </button>
                                                
                                                {/* Submenu */}
                                                {sidebarOpen && expandedGroups[item.title] && (
                                                    <div 
                                                        id={`submenu-${item.title.replace(/\s+/g, '-').toLowerCase()}`}
                                                        className="mt-1 ml-4 space-y-1 pl-4 border-l border-slate-800"
                                                        role="group"
                                                        aria-label={`${item.title} submenu`}
                                                    >
                                                        {item.submenu.map((subItem, subIdx) => (
                                                            <Link
                                                                key={subIdx}
                                                                to={subItem.path}
                                                                aria-current={location.pathname === subItem.path ? 'page' : undefined}
                                                                className={`block px-4 py-2 rounded-lg text-[12px] font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-1 ring-offset-slate-900 ${
                                                                    location.pathname === subItem.path
                                                                        ? 'text-indigo-400 bg-indigo-600/5'
                                                                        : 'text-slate-500 hover:text-white hover:bg-slate-800/50'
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
                                                aria-current={location.pathname === item.path ? 'page' : undefined}
                                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-2 ring-offset-slate-900 ${
                                                    location.pathname === item.path
                                                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                                                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                                }`}
                                                aria-label={item.title}
                                            >
                                                <span className={`${location.pathname === item.path ? 'text-white' : 'text-slate-500'}`}>
                                                    {item.icon}
                                                </span>
                                                {sidebarOpen && <span>{item.title}</span>}
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer Section */}
                <div className="p-4 bg-slate-900/50 backdrop-blur-md border-t border-slate-800">
                    <div className="bg-slate-800/50 rounded-2xl p-2">
                        <button 
                            onClick={handleLogout}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-bold text-red-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 ring-offset-2 ring-offset-slate-900 ${
                                !sidebarOpen && 'justify-center'
                            }`}
                            aria-label="Sign Out"
                        >
                            <LogOut size={18} />
                            {sidebarOpen && <span>Sign Out</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Backdrop for mobile/tablet when sidebar is open */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 xl:hidden transition-opacity duration-300"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Main Content Area */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between shadow-sm transition-colors duration-200 sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                        >
                            <Menu size={20} />
                        </button>

                        {/* Mobile Logo */}
                        <div className="xl:hidden flex items-center gap-2">
                            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-500/20" aria-hidden="true">
                                <Shield size={16} strokeWidth={2.5} />
                            </div>
                            <span className="font-black text-xs text-slate-900 dark:text-white tracking-tight uppercase">IELTS</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 rounded-full border border-slate-100 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">System Online</span>
                        </div>

                        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 hover:rotate-12 focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900"
                            aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
                        >
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <div 
                            className="flex items-center gap-3 group cursor-pointer pl-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-2xl ring-offset-2 dark:ring-offset-slate-900" 
                            tabIndex="0"
                            role="button"
                            aria-label="User Profile, Super Admin"
                        >
                            <div className="flex flex-col items-end">
                                <span className="text-[13px] font-black text-slate-900 dark:text-white leading-none">Admin User</span>
                                <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider mt-0.5">Super Admin</span>
                            </div>
                            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform duration-300 ring-2 ring-indigo-600/20 ring-offset-2 dark:ring-offset-slate-900">
                                AU
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content Container */}
                <main 
                    id="main-content"
                    className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 focus:outline-none"
                    tabIndex="-1"
                >
                    <div className="max-w-full md:max-w-7xl mx-auto">
                        <Breadcrumbs customLabels={breadcrumbLabels} />
                        <Outlet context={{ setBreadcrumbLabels }} />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
