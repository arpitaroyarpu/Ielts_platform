import { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { CreditCard, Search, ChevronDown, MessageCircle, PenTool, Mic, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Help = () => {
    const { isDarkMode } = useTheme();
    const [query, setQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('featured');
    const [openId, setOpenId] = useState(null);

    const categories = useMemo(() => ([
        { key: 'featured', label: 'Featured Articles', icon: '★' },
        { key: 'exam', label: 'Exam Preparation', icon: '🧠' },
        { key: 'evaluation', label: 'Evaluation & Scoring', icon: '🧾' },
        { key: 'technical', label: 'Technical issues', icon: '⚙️' }
    ]), []);

    const cards = useMemo(() => ([
        {
            key: 'general',
            title: 'General',
            description: 'Getting started, account settings, and general platform info.',
            icon: HelpCircle,
            tint: 'text-red-600',
            bg: 'bg-red-50'
        },
        {
            key: 'writing',
            title: 'Writing Lab',
            description: 'Everything about Task 1, Task 2, and AI evaluations.',
            icon: PenTool,
            tint: 'text-indigo-600',
            bg: 'bg-indigo-50'
        },
        {
            key: 'speaking',
            title: 'Speaking Coach',
            description: 'Booking sessions with tutors and using the AI coach.',
            icon: Mic,
            tint: 'text-emerald-600',
            bg: 'bg-emerald-50'
        },
        {
            key: 'payments',
            title: 'Payments',
            description: 'Billing cycles, payment methods, and refund policies.',
            icon: CreditCard,
            tint: 'text-amber-600',
            bg: 'bg-amber-50'
        }
    ]), []);

    const questions = useMemo(() => ([
        {
            id: 'q1',
            category: 'evaluation',
            q: 'How long does it take to get my writing evaluated?',
            a: 'Writing evaluations typically appear within minutes. If the system is under heavy load, it may take longer. You can refresh the page or check your Results section.'
        },
        {
            id: 'q2',
            category: 'technical',
            q: 'Can I use the Writing Lab on my mobile phone?',
            a: 'Yes. The platform is responsive and works on mobile devices. For the best experience when writing long responses, we recommend tablets or desktop.'
        },
        {
            id: 'q3',
            category: 'exam',
            q: 'What is the difference between General and Academic training?',
            a: 'Academic is designed for higher education and professional registration, while General is designed for migration and work. The Listening and Speaking are the same; Reading and Writing differ.'
        },
        {
            id: 'q4',
            category: 'payments',
            q: 'How do I cancel my subscription?',
            a: 'You can manage your subscription from the pricing/upgrade screen. If you need assistance, contact support and include your account email.'
        },
        {
            id: 'q5',
            category: 'technical',
            q: 'Audio isn’t playing in Listening tests—what should I do?',
            a: 'Check your browser permissions, volume, and whether another tab is using audio. Try reloading the page and ensure your device output is correct.'
        }
    ]), []);

    const normalizedQuery = query.trim().toLowerCase();

    const filtered = useMemo(() => {
        const byCategory = activeCategory === 'featured'
            ? questions
            : questions.filter(q => q.category === activeCategory);
        if (!normalizedQuery) return byCategory;
        return byCategory.filter(q =>
            q.q.toLowerCase().includes(normalizedQuery) || q.a.toLowerCase().includes(normalizedQuery)
        );
    }, [activeCategory, normalizedQuery, questions]);

    const onSearch = (e) => {
        e.preventDefault();
        setOpenId(null);
    };

    return (
        <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-6xl mx-auto">
                <div className="text-center">
                    <h1 className={`text-4xl sm:text-5xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        How can we <span className="text-red-600">help</span> you today?
                    </h1>
                    <p className={`mt-3 text-sm sm:text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Find answers to your questions about the IELTS exam, our preparation tools, and personalized coaching labs.
                    </p>
                </div>

                <form onSubmit={onSearch} className="mt-8 flex flex-col sm:flex-row items-stretch justify-center gap-3">
                    <div className={`flex items-center gap-2 rounded-full border px-4 py-3 w-full sm:w-[520px] ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <Search size={18} className={`${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={`Search for "Writing Lab", "Mock Tests" or "Refunds"...`}
                            className={`w-full bg-transparent outline-none text-sm ${isDarkMode ? 'text-gray-200 placeholder:text-gray-500' : 'text-gray-800 placeholder:text-gray-400'}`}
                            aria-label="Search help articles"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-7 py-3 rounded-full bg-red-600 text-white text-sm font-extrabold hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        Search
                    </button>
                </form>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {cards.map((c) => {
                        const Icon = c.icon;
                        return (
                            <button
                                key={c.key}
                                type="button"
                                onClick={() => {
                                    setActiveCategory('featured');
                                    setQuery(c.title);
                                    setOpenId(null);
                                }}
                                className={`text-left rounded-2xl border p-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                    isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700/40' : 'bg-white border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${c.bg}`}>
                                    <Icon size={18} className={c.tint} />
                                </div>
                                <div className={`mt-4 font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{c.title}</div>
                                <div className={`mt-1 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{c.description}</div>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className={`lg:col-span-4 rounded-2xl border p-6 h-fit ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Categories</div>
                        <div className="mt-4 space-y-2">
                            {categories.map((cat) => {
                                const active = activeCategory === cat.key;
                                return (
                                    <button
                                        key={cat.key}
                                        type="button"
                                        onClick={() => {
                                            setActiveCategory(cat.key);
                                            setOpenId(null);
                                        }}
                                        className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                            active
                                                ? (isDarkMode ? 'bg-red-900/25 text-red-200' : 'bg-red-50 text-red-700')
                                                : (isDarkMode ? 'text-gray-200 hover:bg-slate-700/40' : 'text-gray-800 hover:bg-gray-50')
                                        }`}
                                    >
                                        <span className={`inline-flex items-center justify-center h-7 w-7 rounded-lg ${active ? (isDarkMode ? 'bg-red-900/40' : 'bg-red-100') : (isDarkMode ? 'bg-slate-700' : 'bg-gray-100')}`}>
                                            <span className="text-xs">{cat.icon}</span>
                                        </span>
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className={`lg:col-span-8 rounded-2xl border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className={`text-lg font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Top Questions</div>
                        <div className={`mt-1 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            The most frequently asked questions from our students worldwide.
                        </div>

                        <div className="mt-6 space-y-3">
                            {filtered.map((item) => {
                                const expanded = openId === item.id;
                                return (
                                    <div key={item.id} className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                        <button
                                            type="button"
                                            onClick={() => setOpenId(expanded ? null : item.id)}
                                            className={`w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                                isDarkMode ? 'bg-slate-800 text-gray-100 hover:bg-slate-700/40' : 'bg-white text-gray-900 hover:bg-gray-50'
                                            }`}
                                            aria-expanded={expanded}
                                            aria-controls={`${item.id}-panel`}
                                        >
                                            <span>{item.q}</span>
                                            <ChevronDown size={18} className={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''} ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                                        </button>
                                        <div
                                            id={`${item.id}-panel`}
                                            className={`${expanded ? 'block' : 'hidden'} px-5 pb-5 text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
                                        >
                                            {item.a}
                                        </div>
                                    </div>
                                );
                            })}
                            {filtered.length === 0 && (
                                <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    No results found. Try a different search.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-12 rounded-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-red-700 to-red-600 text-white px-6 py-6 sm:px-10 sm:py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="text-xl font-extrabold">Still have questions?</div>
                            <div className="text-sm opacity-90">Our support team is available 24/7 to help you with any issues or queries you might have.</div>
                        </div>
                        <Link
                            to="/contact"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-red-700 font-extrabold text-sm hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <MessageCircle size={18} />
                            Contact Support
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Help;

