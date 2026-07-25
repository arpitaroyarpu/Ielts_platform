import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = ({ customLabels = {} }) => {
    const location = useLocation();
    const segments = location.pathname.split('/').filter((x) => x);
    let pathnames = [];
    for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (i > 0 && seg === segments[i - 1]) continue;
        pathnames.push(seg);
    }
    const seen = new Set();
    pathnames = pathnames.filter((s) => {
        if (s === 'builder') {
            if (seen.has('builder')) return false;
            seen.add('builder');
        }
        return s !== 'admin';
    });

    // Limit breadcrumb length for responsiveness
    const MAX_ITEMS = 4;
    if (pathnames.length > MAX_ITEMS) {
        pathnames = ['admin', '...', ...pathnames.slice(-2)];
    }

    return (
        <nav className="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-6 overflow-x-auto" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2 whitespace-nowrap">
                <li>
                    <Link 
                        to="/admin/dashboard" 
                        className="flex items-center hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md p-0.5"
                        aria-label="Admin Home"
                    >
                        <Home size={16} className="mr-1" />
                        <span className="sr-only">Home</span>
                    </Link>
                </li>
                {pathnames.map((value, index) => {
                    const last = index === pathnames.length - 1;
                    let to = `/${pathnames.slice(0, index + 1).join('/')}`;
                    if (value === 'builder') {
                        to = '/admin/tests';
                    }
                    const label = customLabels[value] || value.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

                    if (value === 'admin') return null;

                    return (
                        <li key={to} className="flex items-center">
                            <ChevronRight size={14} className="mx-2 text-slate-300" />
                            {last ? (
                                <span className="font-bold text-slate-900 dark:text-white" aria-current="page">
                                    {label}
                                </span>
                            ) : (
                                <Link 
                                    to={to} 
                                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors capitalize focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md px-1"
                                >
                                    {label}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default Breadcrumbs;
