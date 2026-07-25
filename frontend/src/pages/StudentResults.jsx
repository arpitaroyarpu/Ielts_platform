import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import { ArrowRight, Clock, FileText } from 'lucide-react';

const StudentResults = () => {
    const { isDarkMode } = useTheme();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [results, setResults] = useState([]);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await api.get('/student/results');
                if (!mounted) return;
                setResults(res.data || []);
            } catch (e) {
                if (!mounted) return;
                setError('Failed to load results. Please try again.');
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        };
        load();
        return () => {
            mounted = false;
        };
    }, []);

    return (
        <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-6xl mx-auto">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <h1 className={`text-2xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Results</h1>
                        <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>View your completed and graded tests.</p>
                    </div>
                    <Link to="/tests" className="text-sm font-bold text-red-600 hover:text-red-700">
                        Start a new test
                    </Link>
                </div>

                <div className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                    {loading ? (
                        <div className="p-8">
                            <div className={`h-5 w-40 rounded ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'} animate-pulse`} />
                            <div className="mt-6 space-y-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className={`h-12 rounded ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'} animate-pulse`} />
                                ))}
                            </div>
                        </div>
                    ) : error ? (
                        <div className="p-8">
                            <div className={`rounded-xl border px-4 py-3 text-sm ${isDarkMode ? 'bg-red-900/20 border-red-900/30 text-red-200' : 'bg-red-50 border-red-200 text-red-800'}`}>
                                {error}
                            </div>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className={`mx-auto h-14 w-14 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>
                                <FileText />
                            </div>
                            <div className={`mt-4 font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No results yet</div>
                            <div className={`mt-1 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Complete a test to see your performance here.</div>
                            <Link to="/tests" className="inline-flex mt-6 px-5 py-3 rounded-xl bg-red-600 text-white text-sm font-extrabold hover:bg-red-700">
                                Browse tests
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        <th className="px-6 py-4">Test</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Overall</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className={`${isDarkMode ? 'divide-y divide-slate-700' : 'divide-y divide-gray-100'}`}>
                                    {results.map((r) => (
                                        <tr key={r.id} className={`${isDarkMode ? 'hover:bg-slate-700/30' : 'hover:bg-gray-50'} transition-colors`}>
                                            <td className="px-6 py-4">
                                                <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{r.test?.title || 'IELTS Test'}</div>
                                                <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{String(r.test?.type || '').toUpperCase()}</div>
                                            </td>
                                            <td className={`px-6 py-4 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <span className="inline-flex items-center gap-2">
                                                    <Clock size={16} className={`${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                                                    {r.completed_at ? new Date(r.completed_at).toLocaleDateString() : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold ${
                                                    r.status === 'graded'
                                                        ? (isDarkMode ? 'bg-emerald-900/30 text-emerald-200' : 'bg-emerald-100 text-emerald-800')
                                                        : r.status === 'pending_evaluation'
                                                            ? (isDarkMode ? 'bg-amber-900/30 text-amber-200' : 'bg-amber-100 text-amber-800')
                                                            : (isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700')
                                                }`}>
                                                    {String(r.status || '').replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className={`px-6 py-4 text-right font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                {r.overall_band_score ?? '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link to={`/results/${r.id}`} className="inline-flex items-center gap-2 text-sm font-extrabold text-red-600 hover:text-red-700">
                                                    View <ArrowRight size={16} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentResults;
