import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, Moon, Sun, User, X } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openMenu, setOpenMenu] = useState(null); // 'mock' | 'tools' | 'user' | null
    const navRef = useRef(null);

    useEffect(() => {
        const onPointerDown = (e) => {
            if (!navRef.current) return;
            if (!navRef.current.contains(e.target)) {
                setOpenMenu(null);
                setMobileOpen(false);
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, []);

    useEffect(() => {
        setOpenMenu(null);
        setMobileOpen(false);
    }, [location.pathname, location.search]);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setOpenMenu(null);
    };

    const isAdminArea = location.pathname.startsWith('/admin');
    const isInstructorArea = location.pathname.startsWith('/instructor');
    if (isAdminArea || isInstructorArea) {
        return null;
    }

    const items = useMemo(() => {
        const base = [
            { key: 'home', label: 'Home', to: '/' },
        ];
        const auth = user ? [{ key: 'dashboard', label: 'Dashboard', to: '/dashboard' }] : [];
        const primary = [
            {
                key: 'mock',
                label: 'Mock Tests',
                to: '/tests',
                dropdown: [
                    { label: 'Full Mock Test', to: '/tests?view=full' },
                    { label: 'Listening', to: '/tests?view=section&module=listening' },
                    { label: 'Reading', to: '/tests?view=section&module=reading' },
                    { label: 'Writing', to: '/tests?view=section&module=writing' },
                    { label: 'Speaking', to: '/tests?view=section&module=speaking' }
                ]
            },
            {
                key: 'tools',
                label: 'Tools',
                to: '/tools/band-calculator',
                dropdown: [
                    { label: 'Band Calculator', to: '/tools/band-calculator' }
                ]
            },
        ];
        const secondary = [
            ...(!user ? [{ key: 'pricing', label: 'Pricing', to: '/pricing' }] : []),
            { key: 'help', label: 'Help', to: '/help' }
        ];
        return [...base, ...auth, ...primary, ...secondary];
    }, [user]);

    const isActive = (to) => {
        if (!to) return false;
        const path = to.split('?')[0];
        if (path === '/') return location.pathname === '/';
        if (path === '/dashboard') return location.pathname === '/dashboard';
        if (path.startsWith('/tools')) return location.pathname.startsWith('/tools');
        return location.pathname === path;
    };

    const logoTarget = user ? '/dashboard' : '/';

    return (
        <nav ref={navRef} className={`fixed top-0 inset-x-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${isDarkMode ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-gray-200'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-14 flex items-center justify-between gap-4">
                    <Link to={logoTarget} className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md">
                        <span className="inline-flex items-center justify-center h-7 w-9 rounded-md bg-red-600 text-white font-extrabold text-sm tracking-tight">
                            EI
                        </span>
                        <span className={`font-extrabold tracking-tight transition-colors ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            EASY IELTS
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center">
                        <div className={`flex items-center gap-6 rounded-full border px-6 py-2 transition-colors ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'}`}>
                        {items.map((item) => {
                            const active = isActive(item.to);
                            const isDropdown = Boolean(item.dropdown);
                            const menuKey = item.key === 'mock' ? 'mock' : item.key === 'tools' ? 'tools' : null;

                            if (!isDropdown) {
                                return (
                                    <Link
                                        key={item.key}
                                        to={item.to}
                                        className={`relative text-sm font-semibold transition-colors ${
                                            active ? 'text-red-600' : isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            {item.label}
                                        </span>
                                        {active && <span className="absolute -bottom-2 left-0 right-0 h-0.5 bg-red-600 rounded-full" />}
                                    </Link>
                                );
                            }

                            const isOpen = openMenu === menuKey;
                            return (
                                <div key={item.key} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setOpenMenu(isOpen ? null : menuKey)}
                                        className={`relative text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md px-1 py-1 ${
                                            active || isOpen ? 'text-red-600' : isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                        aria-haspopup="menu"
                                        aria-expanded={isOpen}
                                    >
                                        <span className="inline-flex items-center gap-1">
                                            {item.label}
                                            <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                        </span>
                                        {(active || isOpen) && <span className="absolute -bottom-2 left-0 right-0 h-0.5 bg-red-600 rounded-full" />}
                                    </button>
                                    {isOpen && (
                                        <div className={`absolute left-0 top-full mt-3 w-56 rounded-xl border shadow-xl overflow-hidden transition-colors ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                            {item.dropdown.map((d) => (
                                                <Link
                                                    key={d.to}
                                                    to={d.to}
                                                    className={`block px-4 py-3 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-slate-700 hover:text-white' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}
                                                >
                                                    {d.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${isDarkMode ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
                            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <Link
                            to="/pricing"
                            className="px-4 py-2 rounded-full bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                            Upgrade to Pro
                        </Link>

                        {user && <NotificationDropdown />}

                        {user ? (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
                                    className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-full"
                                    aria-haspopup="menu"
                                    aria-expanded={openMenu === 'user'}
                                >
                                    <span className="h-8 w-8 rounded-full bg-red-600 text-white font-extrabold flex items-center justify-center text-sm">
                                        {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
                                    </span>
                                </button>
                                {openMenu === 'user' && (
                                    <div className={`absolute right-0 top-full mt-3 w-56 rounded-xl border shadow-xl overflow-hidden transition-colors ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                        <div className={`px-4 py-3 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}>
                                            <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Signed in as</div>
                                            <div className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{user.email}</div>
                                        </div>
                                        <Link
                                            to="/profile"
                                            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-slate-700 hover:text-white' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}
                                        >
                                            <User size={16} />
                                            Profile
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className={`w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-50 ${isDarkMode ? 'hover:bg-red-900/20' : ''}`}
                                        >
                                            <LogOut size={16} />
                                            Sign out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link to="/login" className={`text-sm font-semibold transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
                                    Log in
                                </Link>
                                <Link to="/register" className={`text-sm font-bold px-4 py-2 rounded-full border transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-800 text-gray-300' : 'border-gray-300 hover:bg-gray-50'}`}>
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="md:hidden flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${isDarkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-100'}`}
                            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        {user && <NotificationDropdown />}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(v => !v)}
                            className={`p-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-100'}`}
                            aria-label="Open menu"
                            aria-expanded={mobileOpen}
                        >
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            <div
                className={`md:hidden overflow-hidden transition-[max-height] duration-300 ease-out border-t ${
                    mobileOpen ? 'max-h-[80vh]' : 'max-h-0'
                } ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}
                aria-hidden={!mobileOpen}
            >
                <div className="px-4 py-4 space-y-2">
                    {items.map((item) => {
                        const active = isActive(item.to);
                        const isDropdown = Boolean(item.dropdown);
                        if (!isDropdown) {
                            return (
                                <Link
                                    key={item.key}
                                    to={item.to}
                                    className={`block px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${
                                        active ? 'bg-red-50 text-red-700' : isDarkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-2">
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        }

                        return (
                            <div key={item.key} className={`rounded-xl border overflow-hidden transition-colors ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                <div className={`px-3 py-3 text-sm font-extrabold transition-colors ${isDarkMode ? 'bg-slate-800 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                                    {item.label}
                                </div>
                                <div className={`p-2 space-y-1 transition-colors ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
                                    {item.dropdown.map((d) => (
                                        <Link key={d.to} to={d.to} className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-50'}`}>
                                            {d.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    <div className="pt-2">
                        <Link
                            to="/pricing"
                            className="block text-center px-4 py-3 rounded-xl bg-red-600 text-white text-sm font-extrabold hover:bg-red-700"
                        >
                            Upgrade to Pro
                        </Link>
                    </div>

                    {user ? (
                        <div className={`pt-2 border-t ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                            <div className="px-3 py-3 flex items-center gap-3">
                                <span className="h-10 w-10 rounded-full bg-red-600 text-white font-extrabold flex items-center justify-center">
                                    {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                    <div className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{user.full_name || user.email}</div>
                                    <div className={`text-xs truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user.email}</div>
                                </div>
                            </div>
                            <Link to="/profile" className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-50'}`}>
                                <User size={16} />
                                Profile
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className={`w-full flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 ${isDarkMode ? 'hover:bg-red-900/20' : ''}`}
                            >
                                <LogOut size={16} />
                                Sign out
                            </button>
                        </div>
                    ) : (
                        <div className={`grid grid-cols-2 gap-3 pt-2 border-t ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                            <Link to="/login" className={`text-center px-4 py-3 rounded-xl border text-sm font-bold transition-colors ${isDarkMode ? 'border-slate-600 hover:bg-slate-800 text-gray-300' : 'border-gray-300 hover:bg-gray-50'}`}>
                                Log in
                            </Link>
                            <Link to="/register" className="text-center px-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-bold hover:bg-black">
                                Sign up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
