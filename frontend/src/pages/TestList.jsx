import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
    ArrowRight,
    BookOpen,
    Clock,
    Headphones,
    Mic,
    PenTool,
    Search,
    Volume2
} from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const TestList = () => {
    const { isDarkMode } = useTheme();
    const { user } = useContext(AuthContext);
    const [tests, setTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dashLoading, setDashLoading] = useState(true);
    const [dashError, setDashError] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('tests'); // 'tests' | 'results'
    const [activeModule, setActiveModule] = useState('listening');
    const [activeMode, setActiveMode] = useState('section'); // 'section' | 'full'
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const moduleParam = params.get('module');
        const viewParam = params.get('view');
        const tabParam = params.get('tab');
        if (tabParam === 'results') setActiveTab('results');
        // Set activeMode based on view parameter
        if (viewParam === 'full') {
            setActiveMode('full');
        } else if (viewParam === 'section') {
            setActiveMode('section');
        }
        if (moduleParam) setActiveModule(moduleParam);
    }, [location.search]);

    const updateQuery = (updates) => {
        const params = new URLSearchParams(location.search);
        Object.entries(updates).forEach(([k, v]) => {
            if (v === null || v === undefined) params.delete(k);
            else params.set(k, v);
        });
        navigate({ search: params.toString() }, { replace: true });
    };

    useEffect(() => {
        const fetchTests = async () => {
            try {
                // Fetch all tests, backend will handle filtering
                const response = await api.get('/student/tests');
                setTests(response.data);
            } catch (error) {
                console.error('Error fetching tests:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTests();
    }, []);

    // Filter tests based on active mode and module
    const filteredTests = useMemo(() => {
        if (!tests.length) return [];

        return tests.filter(test => {
            if (!test?.sections) return false;
            
            const sectionTypes = new Set(test.sections.map(s => s.type));
            const hasAllSections = 
                sectionTypes.has('listening') && 
                sectionTypes.has('reading') && 
                sectionTypes.has('writing') && 
                sectionTypes.has('speaking');
            
            if (activeMode === 'full') {
                // Full tests must have all 4 sections
                return hasAllSections;
            } else {
                // Section practice tests should have ONLY the active module
                // and should NOT have all 4 sections
                if (hasAllSections) return false;
                
                // Check if test has ONLY the active module section
                const hasOnlyActiveModule = 
                    sectionTypes.size === 1 && 
                    sectionTypes.has(activeModule);
                
                return hasOnlyActiveModule;
            }
        });
    }, [tests, activeMode, activeModule]);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                setDashLoading(true);
                setDashError(null);
                const res = await api.get('/student/dashboard');
                setDashboard(res.data);
            } catch {
                setDashError('Failed to load dashboard stats.');
            } finally {
                setDashLoading(false);
            }
        };
        loadDashboard();
    }, []);

    useEffect(() => {
        if (activeTab === 'results') {
            navigate('/results');
        }
    }, [activeTab, navigate]);

    const modules = useMemo(() => ([
        { key: 'listening', label: 'Listening', countKey: 'listening', dot: 'bg-blue-500', icon: Headphones },
        { key: 'reading', label: 'Reading', countKey: 'reading', dot: 'bg-emerald-500', icon: BookOpen },
        { key: 'writing', label: 'Writing', countKey: 'writing', dot: 'bg-purple-500', icon: PenTool },
        { key: 'speaking', label: 'Speaking', countKey: 'speaking', dot: 'bg-amber-500', icon: Mic }
    ]), []);

    const normalizeTestTypes = (t) => {
        const types = new Set((t.sections || []).map(s => s.type));
        return types;
    };

    const searchLower = searchTerm.trim().toLowerCase();
    
    // Full Mock Tests - must have all 4 sections
    const fullMockTests = useMemo(() => {
        return tests
            .filter(t => {
                if (!t || !t.sections) return false;
                const types = normalizeTestTypes(t);
                // Full test must have ALL 4 sections
                const isFull = ['listening', 'reading', 'writing', 'speaking'].every(x => types.has(x));
                if (!isFull) return false;
                if (!searchLower) return true;
                return String(t.title || '').toLowerCase().includes(searchLower);
            })
            .slice(0, 30);
    }, [tests, searchLower]);

    // Section Practice Tests - must have ONLY 1 section (not all 4)
    const sectionTestsByModule = useMemo(() => {
        const out = { listening: [], reading: [], writing: [], speaking: [] };
        tests.forEach(t => {
            if (!t || !t.sections) return;
            const types = normalizeTestTypes(t);
            const knownTypes = Array.from(types).filter(x => ['listening', 'reading', 'writing', 'speaking'].includes(x));
            
            // Section practice tests should have exactly 1 section type
            // AND should NOT have all 4 sections
            const hasAllSections = ['listening', 'reading', 'writing', 'speaking'].every(x => types.has(x));
            
            if (knownTypes.length === 1 && !hasAllSections) {
                const key = knownTypes[0];
                out[key].push(t);
            }
        });
        Object.keys(out).forEach(k => {
            out[k] = out[k].filter(t => !searchLower || String(t.title || '').toLowerCase().includes(searchLower));
        });
        return out;
    }, [tests, searchLower]);

    const counts = useMemo(() => {
        return {
            listening: sectionTestsByModule.listening.length,
            reading: sectionTestsByModule.reading.length,
            writing: sectionTestsByModule.writing.length,
            speaking: sectionTestsByModule.speaking.length
        };
    }, [sectionTestsByModule]);

    const avgBand = dashboard?.stats?.average_band_score;
    const name = user?.full_name || user?.email || 'Student';

    return (
        <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center gap-3">
                    <div className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveTab('tests');
                                updateQuery({ tab: 'tests' });
                            }}
                            className={`px-4 py-2 rounded-full text-sm font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                activeTab === 'tests' ? 'bg-slate-900 text-white' : (isDarkMode ? 'text-gray-200 hover:bg-slate-700' : 'text-gray-800 hover:bg-gray-50')
                            }`}
                            aria-pressed={activeTab === 'tests'}
                        >
                            Tests
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveTab('results');
                                updateQuery({ tab: 'results' });
                            }}
                            className={`px-4 py-2 rounded-full text-sm font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                activeTab === 'results' ? 'bg-slate-900 text-white' : (isDarkMode ? 'text-gray-200 hover:bg-slate-700' : 'text-gray-800 hover:bg-gray-50')
                            }`}
                            aria-pressed={activeTab === 'results'}
                        >
                            Results
                        </button>
                    </div>

                    <div className="ml-auto flex items-center gap-3">
                        <div className="relative">
                            <Search size={18} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search tests..."
                                className={`pl-10 pr-4 py-2.5 rounded-xl border text-sm w-[min(360px,60vw)] focus:outline-none focus:ring-2 focus:ring-red-500 ${
                                    isDarkMode ? 'bg-slate-800 border-slate-700 text-gray-200 placeholder:text-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400'
                                }`}
                            />
                        </div>
                    </div>
                </div>

                <div className={`rounded-2xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                    <div className="p-6 flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                        <div>
                            <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Welcome, {String(name).split(' ')[0]}</div>
                            <div className={`mt-2 inline-flex items-center gap-2 text-xs font-extrabold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                <span className={`px-2 py-1 rounded-md ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'}`}>Student</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {dashLoading ? (
                                [1, 2, 3, 4].map((i) => (
                                    <div key={i} className={`h-16 rounded-xl border animate-pulse ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`} />
                                ))
                            ) : (
                                <>
                                    <div className={`rounded-xl border px-4 py-3 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>FULL DONE</div>
                                        <div className={`mt-1 text-xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>0</div>
                                    </div>
                                    <div className={`rounded-xl border px-4 py-3 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>SECTION DONE</div>
                                        <div className={`mt-1 text-xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{dashboard?.stats?.completed_tests ?? 0}</div>
                                    </div>
                                    <div className={`rounded-xl border px-4 py-3 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>AVG BAND</div>
                                        <div className={`mt-1 text-xl font-extrabold text-emerald-600`}>{avgBand ?? '—'}</div>
                                    </div>
                                    <div className={`rounded-xl border px-4 py-3 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>TESTS LEFT</div>
                                        <div className={`mt-1 text-xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>—</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    {dashError && (
                        <div className={`px-6 pb-6 text-sm ${isDarkMode ? 'text-red-200' : 'text-red-700'}`}>{dashError}</div>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveMode('section');
                            updateQuery({ view: 'section' });
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-extrabold border focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                            activeMode === 'section'
                                ? 'bg-slate-900 text-white border-slate-900'
                                : (isDarkMode ? 'bg-slate-800 text-gray-200 border-slate-700 hover:bg-slate-700' : 'bg-white text-gray-800 border-gray-200 hover:bg-gray-50')
                        }`}
                        aria-pressed={activeMode === 'section'}
                    >
                        Section Practice
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveMode('full');
                            updateQuery({ view: 'full' });
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-extrabold border focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                            activeMode === 'full'
                                ? 'bg-slate-900 text-white border-slate-900'
                                : (isDarkMode ? 'bg-slate-800 text-gray-200 border-slate-700 hover:bg-slate-700' : 'bg-white text-gray-800 border-gray-200 hover:bg-gray-50')
                        }`}
                        aria-pressed={activeMode === 'full'}
                    >
                        Full Mock Tests
                    </button>
                </div>

                {activeMode === 'section' ? (
                    <div className={`rounded-2xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="p-6">
                            <div className="flex items-center justify-between gap-4">
                                <div className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Section Practice</div>
                                <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {counts[activeModule]} tests
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                {modules.map((m) => {
                                    const active = activeModule === m.key;
                                    return (
                                        <button
                                            key={m.key}
                                            type="button"
                                            onClick={() => {
                                                setActiveModule(m.key);
                                                updateQuery({ module: m.key });
                                            }}
                                            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                                active
                                                    ? (isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900')
                                                    : (isDarkMode ? 'bg-slate-800 border-slate-700 text-gray-300 hover:bg-slate-700/40' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50')
                                            }`}
                                            aria-pressed={active}
                                        >
                                            <span className={`h-2 w-2 rounded-full ${m.dot}`} />
                                            {m.label}
                                            <span className={`ml-1 text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>({counts[m.key]})</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-6 border-t border-gray-100 dark:border-slate-700" />
                            <div className="mt-4">
                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3, 4, 5].map((i) => (
                                            <div key={i} className={`h-16 rounded-2xl border animate-pulse ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`} />
                                        ))}
                                    </div>
                                ) : filteredTests.length === 0 ? (
                                    <div className={`rounded-2xl border p-6 text-sm ${isDarkMode ? 'border-slate-700 text-gray-300' : 'border-gray-200 text-gray-700'}`}>
                                        No {activeModule} practice tests found.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100 dark:divide-slate-700">
                                        {filteredTests.map((t) => (
                                            <div key={t.id} className="py-4 flex items-center gap-4">
                                                <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${
                                                    activeModule === 'listening' ? 'bg-blue-50 text-blue-600' :
                                                    activeModule === 'reading' ? 'bg-emerald-50 text-emerald-600' :
                                                    activeModule === 'writing' ? 'bg-purple-50 text-purple-600' :
                                                    'bg-amber-50 text-amber-600'
                                                }`}>
                                                    {activeModule === 'listening' ? <Volume2 size={18} /> : activeModule === 'reading' ? <BookOpen size={18} /> : activeModule === 'writing' ? <PenTool size={18} /> : <Mic size={18} />}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className={`font-extrabold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t.title}</div>
                                                    <div className={`mt-1 text-xs font-semibold flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                        <span className="inline-flex items-center gap-1"><Clock size={14} /> {t.duration_minutes || 30} Min</span>
                                                    </div>
                                                </div>
                                                <Link
                                                    to={`/tests/${t.id}?module=${activeModule}`}
                                                    className="inline-flex items-center justify-center min-w-[88px] h-10 px-4 rounded-xl bg-slate-900 text-white text-sm font-extrabold hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                                >
                                                    Start
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className={`rounded-2xl border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <div className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Full Mock Tests</div>
                            </div>
                            {loading ? (
                                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {[1, 2, 3, 4, 5, 6].map((i) => (
                                        <div key={i} className={`h-32 rounded-2xl border animate-pulse ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`} />
                                    ))}
                                </div>
                            ) : filteredTests.length === 0 ? (
                                <div className={`mt-6 rounded-2xl border p-6 text-sm ${isDarkMode ? 'border-slate-700 text-gray-300' : 'border-gray-200 text-gray-700'}`}>
                                    No full mock tests found.
                                </div>
                            ) : (
                                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {filteredTests.map((t, idx) => (
                                        <div key={t.id} className={`rounded-2xl border p-5 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                                            <div className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                Mock - {String(idx + 1).padStart(2, '0')}
                                            </div>
                                            <div className={`mt-2 text-xs font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                <span className="inline-flex items-center gap-2">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                                </span>
                                                <span className="ml-2">Listening • Reading • Writing • Speaking</span>
                                            </div>
                                            <Link
                                                to={`/tests/${t.id}?module=full`}
                                                className="mt-5 w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-slate-900 text-white text-sm font-extrabold hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                            >
                                                Start Test <ArrowRight size={16} />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestList;
