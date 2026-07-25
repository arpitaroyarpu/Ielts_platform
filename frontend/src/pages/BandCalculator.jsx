import { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Headphones, Mic, PenTool, RotateCcw } from 'lucide-react';

const BandCalculator = () => {
    const { isDarkMode } = useTheme();
    const [scores, setScores] = useState({
        listening: null,
        reading: null,
        writing: null,
        speaking: null
    });

    const bands = useMemo(() => ([
        9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1
    ]), []);

    const sections = useMemo(() => ([
        { key: 'listening', label: 'Listening', icon: Headphones, tint: 'text-blue-600', bg: 'bg-blue-50' },
        { key: 'reading', label: 'Reading', icon: BookOpen, tint: 'text-emerald-600', bg: 'bg-emerald-50' },
        { key: 'writing', label: 'Writing', icon: PenTool, tint: 'text-purple-600', bg: 'bg-purple-50' },
        { key: 'speaking', label: 'Speaking', icon: Mic, tint: 'text-amber-600', bg: 'bg-amber-50' }
    ]), []);

    const roundToHalf = (value) => Math.round(value * 2) / 2;

    const computed = useMemo(() => {
        const values = Object.values(scores).filter(v => typeof v === 'number');
        if (values.length === 0) return { overall: null, count: 0, avg: null };
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        const overall = roundToHalf(avg);
        return { overall, count: values.length, avg };
    }, [scores]);

    const setScore = (key, value) => {
        setScores(prev => ({ ...prev, [key]: prev[key] === value ? null : value }));
    };

    const reset = () => setScores({ listening: null, reading: null, writing: null, speaking: null });

    return (
        <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-6xl mx-auto">
                <div className="text-center">
                    <h1 className={`text-4xl sm:text-5xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        IELTS Band Score <span className="text-red-600">Calculator</span>
                    </h1>
                    <p className={`mt-3 text-sm sm:text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Enter your section scores to calculate your overall band using official IELTS rounding rules.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        {sections.map((s) => {
                            const Icon = s.icon;
                            const current = scores[s.key];
                            return (
                                <div key={s.key} className={`rounded-2xl border p-5 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${s.bg}`}>
                                            <Icon size={20} className={s.tint} />
                                        </div>
                                        <div className={`font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{s.label}</div>
                                        {current !== null && (
                                            <div className={`ml-auto text-sm font-extrabold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                                Selected: <span className="text-red-600">{current.toFixed(1).replace('.0', '')}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
                                        {bands.map((b) => {
                                            const selected = current === b;
                                            return (
                                                <button
                                                    key={`${s.key}-${b}`}
                                                    type="button"
                                                    onClick={() => setScore(s.key, b)}
                                                    aria-pressed={selected}
                                                    className={`h-9 rounded-lg border text-xs font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                                        selected
                                                            ? (isDarkMode ? 'bg-red-600 border-red-600 text-white' : 'bg-red-600 border-red-600 text-white')
                                                            : (isDarkMode ? 'bg-slate-900/30 border-slate-700 text-gray-200 hover:bg-slate-700' : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50')
                                                    }`}
                                                >
                                                    {String(b).replace('.0', '')}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className={`rounded-2xl border p-6 h-fit ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overall Band Score</div>
                        <div className="mt-6 flex items-center justify-center">
                            <div className={`h-40 w-40 rounded-full border-[10px] flex items-center justify-center ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                <div className={`text-5xl font-extrabold ${computed.overall === null ? (isDarkMode ? 'text-gray-500' : 'text-gray-400') : (isDarkMode ? 'text-white' : 'text-gray-900')}`}>
                                    {computed.overall === null ? '—' : computed.overall.toFixed(1).replace('.0', '')}
                                </div>
                            </div>
                        </div>

                        <div className={`mt-6 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {computed.count === 0 ? 'Select section scores' : `Calculated from ${computed.count} section${computed.count === 1 ? '' : 's'}`}
                        </div>

                        <div className="mt-6 space-y-3">
                            {sections.map((s) => (
                                <div key={`sum-${s.key}`} className="flex items-center justify-between text-sm">
                                    <div className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.label}</div>
                                    <div className={`font-extrabold ${scores[s.key] === null ? (isDarkMode ? 'text-gray-500' : 'text-gray-400') : 'text-red-600'}`}>
                                        {scores[s.key] === null ? '—' : String(scores[s.key]).replace('.0', '')}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={`mt-6 text-xs leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            Uses official IELTS rounding: averages are rounded to the nearest 0.5.
                        </div>

                        <button
                            type="button"
                            onClick={reset}
                            className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                isDarkMode ? 'border-slate-700 text-gray-200 hover:bg-slate-700' : 'border-gray-200 text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            <RotateCcw size={18} />
                            Reset
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BandCalculator;

