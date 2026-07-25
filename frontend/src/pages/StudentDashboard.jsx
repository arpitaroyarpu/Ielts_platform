import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import {
    ArrowRight,
    BookOpen,
    Clock,
    Flame,
    Headphones,
    Mic,
    PenTool,
    Target,
    Trophy
} from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const { isDarkMode } = useTheme();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    useEffect(() => {
        let mounted = true;
        const fetchDashboardData = async () => {
            try {
                setError(null);
                const response = await api.get('/student/dashboard');
                if (!mounted) return;
                setData(response.data);
            } catch (e) {
                if (!mounted) return;
                setError('Failed to load dashboard data. Please refresh.');
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        };

        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 30000);
        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, []);

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    }, []);

    const nameInitial = (user?.full_name || user?.email || 'A').charAt(0).toUpperCase();
    const stats = data?.stats || {};
    const sectionPerformance = data?.section_performance || {};
    const target = data?.target || {};
    const leaderboard = Array.isArray(data?.leaderboard) ? data.leaderboard : [];
    const focus = data?.today_focus || {};

    const modules = useMemo(() => ([
        { key: 'listening', label: 'Listening', icon: Headphones, tint: 'text-blue-600', bg: 'bg-blue-50', to: '/tests?view=section&module=listening' },
        { key: 'reading', label: 'Reading', icon: BookOpen, tint: 'text-emerald-600', bg: 'bg-emerald-50', to: '/tests?view=section&module=reading' },
        { key: 'writing', label: 'Writing', icon: PenTool, tint: 'text-purple-600', bg: 'bg-purple-50', to: '/tests?view=section&module=writing' },
        { key: 'speaking', label: 'Speaking', icon: Mic, tint: 'text-amber-600', bg: 'bg-amber-50', to: '/tests?view=section&module=speaking' }
    ]), []);

    const focusLabel = String(focus.module || 'listening').charAt(0).toUpperCase() + String(focus.module || 'listening').slice(1);
    const focusPracticeUrl = focus.practice_url || `/tests?view=section&module=${focus.module || 'listening'}`;

    if (loading) {
        return (
            <div className={`min-h-[70vh] flex items-center justify-center ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                <div className="max-w-5xl mx-auto">
                    <div className={`rounded-2xl border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className={`text-sm ${isDarkMode ? 'text-red-200' : 'text-red-800'}`}>{error || 'Failed to load dashboard.'}</div>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-4 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-extrabold hover:bg-red-700"
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-7xl mx-auto space-y-6">
                <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                    <div className="p-6 flex flex-col lg:flex-row gap-6 lg:items-stretch lg:justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                                <span className={`px-2 py-1 rounded-full ${isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>
                                    {String(stats.exam_type || 'academic').toUpperCase()}
                                </span>
                                <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {Number(stats.days_to_exam ?? 0)} days to exam
                                </span>
                            </div>

                            <div className="mt-4">
                                <div className={`text-3xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                    {greeting}, {nameInitial}!
                                </div>
                                <div className={`mt-1 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    You've completed {stats.completed_tests ?? 0} tests. Keep up the momentum!
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className={`rounded-xl border p-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-red-600 text-white">
                                        <Flame size={18} />
                                    </div>
                                    <div className={`mt-3 text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{stats.day_streak ?? 0}</div>
                                    <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Day Streak</div>
                                </div>
                                <div className={`rounded-xl border p-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-red-600 text-white">
                                        <BookOpen size={18} />
                                    </div>
                                    <div className={`mt-3 text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{stats.completed_tests ?? 0}</div>
                                    <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tests Done</div>
                                </div>
                                <div className={`rounded-xl border p-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-red-600 text-white">
                                        <Clock size={18} />
                                    </div>
                                    <div className={`mt-3 text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{Number(stats.hours_practiced ?? 0).toFixed(1)}h</div>
                                    <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Practice Time</div>
                                </div>
                                <div className={`rounded-xl border p-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-red-600 text-white">
                                        <Trophy size={18} />
                                    </div>
                                    <div className={`mt-3 text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{stats.weekly_rank ? `#${stats.weekly_rank}` : '-'}</div>
                                    <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Weekly Rank</div>
                                </div>
                            </div>
                        </div>

                        <div className={`w-full lg:w-[300px] rounded-2xl border p-6 flex flex-col justify-between ${isDarkMode ? 'bg-slate-900/30 border-slate-700' : 'bg-gray-50 border-gray-200'}`}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Target</div>
                                    <div className={`mt-1 text-sm font-bold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Band score goal</div>
                                </div>
                                <button type="button" className="text-xs font-extrabold text-red-600 hover:text-red-700">
                                    Change Target
                                </button>
                            </div>

                            <div className="mt-6 flex items-center justify-center">
                                <div className={`h-36 w-36 rounded-full border-8 flex flex-col items-center justify-center ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                    <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Current</div>
                                    <div className={`text-3xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{target.current ?? '—'}</div>
                                    <div className={`mt-2 text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Target</div>
                                    <div className="text-xl font-extrabold text-red-600">{target.target ?? stats.next_goal ?? 7.0}</div>
                                </div>
                            </div>

                            <div className={`mt-6 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                {target.delta !== null && target.delta !== undefined
                                    ? <>Need <span className="font-extrabold text-red-600">+{Number(target.delta).toFixed(1)}</span> to reach goal</>
                                    : <>Need <span className="font-extrabold text-red-600">+{Number(stats.next_goal ?? 7.0).toFixed(1)}</span> to reach goal</>
                                }
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-6 py-5 bg-gradient-to-r from-red-700 to-red-600 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="text-xs font-extrabold uppercase tracking-wider opacity-80">Today's Focus</div>
                            <div className="text-lg font-extrabold">{focusLabel} Needs Attention</div>
                            <div className="text-sm opacity-90">Focus here for maximum improvement.</div>
                        </div>
                        <Link
                            to={focusPracticeUrl}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-red-700 font-extrabold text-sm hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            Practice Now <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="p-6 bg-gradient-to-r from-red-700 to-red-600 text-white">
                            <div className="text-sm font-extrabold">Full IELTS Test</div>
                            <div className="text-sm opacity-90">Complete mock exam • 4 sections</div>
                        </div>
                        <div className="p-6">
                            <Link to="/tests?view=full" className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-red-200 text-red-700 font-extrabold hover:bg-red-50">
                                Start Full Test <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>

                    <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="p-6">
                            <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Vocabulary Bank</div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Build your word collection</div>
                            <Link to="/vocabulary" className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-red-200 text-red-700 font-extrabold hover:bg-red-50">
                                Start Practicing <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-3">
                        <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Section Performance</div>
                        <Link to="/results" className="text-sm font-extrabold text-red-600 hover:text-red-700">View Details</Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {modules.map((m) => {
                            const Icon = m.icon;
                            const perf = sectionPerformance[m.key] || {};
                            const current = perf.current;
                            const best = perf.best;
                            const tests = perf.tests ?? 0;
                            const pct = current ? Math.min(100, Math.max(0, (current / 9) * 100)) : 0;
                            return (
                                <div key={m.key} className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="p-5">
                                        <div className="flex items-start justify-between">
                                            <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${m.bg} ${m.tint}`}>
                                                <Icon size={20} />
                                            </div>
                                            {best !== null && best !== undefined && (
                                                <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Best: {best}</div>
                                            )}
                                        </div>
                                        <div className={`mt-4 text-sm font-extrabold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{m.label}</div>
                                        <div className={`mt-1 text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                            {current ?? '—'} <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>/ 9.0</span>
                                        </div>
                                        <div className={`mt-3 h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'}`}>
                                        <div className="h-full bg-red-600" style={{ width: `${pct}%` }} />
                                        </div>
                                        <div className={`mt-3 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{tests} tests</div>
                                    </div>
                                    <div className={`px-5 py-4 ${isDarkMode ? 'bg-slate-900/20' : 'bg-gray-50'}`}>
                                        <Link to={m.to} className="w-full inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-extrabold bg-white border border-gray-200 hover:bg-gray-50">
                                            Practice
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className={`rounded-2xl border shadow-sm p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Your Progress Timeline</div>
                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data?.meta?.updated_at ? `Updated ${new Date(data.meta.updated_at).toLocaleTimeString()}` : ''}</div>
                    </div>
                    <div className="relative">
                        <div className={`h-1 rounded-full ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`} />
                        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {modules.map((m) => {
                                const perf = sectionPerformance[m.key] || {};
                                return (
                                    <div key={m.key} className="flex items-center justify-between gap-3">
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{m.label}</div>
                                        <div className={`text-xs font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{perf.current ?? '—'}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className={`rounded-2xl border shadow-sm p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Smart Tip</div>
                        <div className={`mt-2 text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            For Listening, practice with different accents — British, American, and Australian are common in IELTS.
                        </div>
                    </div>

                    <div className={`rounded-2xl border shadow-sm p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-center justify-between">
                            <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Leaderboard</div>
                            <div className={`text-xs font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>This Week</div>
                        </div>
                        <div className="mt-4 space-y-3">
                            {leaderboard.length === 0 ? (
                                <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>No rankings yet.</div>
                            ) : (
                                leaderboard.map((row, idx) => (
                                    <div key={`${row.name}-${idx}`} className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-extrabold ${idx === 0 ? 'bg-amber-100 text-amber-800' : idx === 1 ? 'bg-gray-100 text-gray-700' : idx === 2 ? 'bg-orange-100 text-orange-800' : (isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-50 text-gray-700')}`}>
                                                {idx + 1}
                                            </div>
                                            <div className={`text-sm font-extrabold truncate ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>{row.name}</div>
                                        </div>
                                        <div className="text-sm font-extrabold text-red-600">{row.score}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
