import { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Check, ShieldCheck, Zap, Headphones, PenTool, Mic, BarChart3, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Pricing = () => {
    const { isDarkMode } = useTheme();
    const [billing, setBilling] = useState('monthly');

    const plans = useMemo(() => ([
        {
            key: 'starter',
            name: 'Starter',
            price: 499,
            badge: null,
            highlight: false,
            features: [
                { label: 'Premium Content Access', icon: Check },
                { label: 'Speaking Evaluation (1)', icon: Mic },
                { label: 'Writing Evaluation (1)', icon: PenTool },
                { label: 'Full Mock Tests (1)', icon: Headphones },
                { label: 'Detailed Analytics', icon: BarChart3 }
            ]
        },
        {
            key: 'pro',
            name: 'Pro',
            price: 1499,
            badge: 'MOST POPULAR',
            highlight: true,
            features: [
                { label: 'Premium Content Access', icon: Check },
                { label: 'Speaking Evaluation (10)', icon: Mic },
                { label: 'Writing Evaluation (10)', icon: PenTool },
                { label: 'Full Mock Tests (10)', icon: Headphones },
                { label: 'Detailed Analytics', icon: BarChart3 }
            ]
        },
        {
            key: 'premium',
            name: 'Premium',
            price: 2599,
            badge: null,
            highlight: false,
            features: [
                { label: 'Premium Content Access', icon: Check },
                { label: 'Speaking Evaluation (30)', icon: Mic },
                { label: 'Writing Evaluation (30)', icon: PenTool },
                { label: 'Full Mock Tests (Unlimited)', icon: Headphones },
                { label: 'Priority Evaluation', icon: Zap }
            ]
        }
    ]), []);

    const handleUpgrade = (planKey) => {
        toast.success(`Selected: ${planKey}. Payment integration can be connected next.`);
    };

    return (
        <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="max-w-6xl mx-auto">
                <div className="text-center">
                    <h1 className={`text-4xl sm:text-5xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Invest in your future,
                        <br />
                        <span className="text-red-600">master the band.</span>
                    </h1>
                    <p className={`mt-4 text-sm sm:text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Transparent pricing designed for every stage of your IELTS journey. From quick diagnostic assessments to intensive elite training modules.
                    </p>
                </div>

                <div className="mt-8 flex items-center justify-center">
                    <div className={`inline-flex items-center gap-1 rounded-full border p-1 ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'}`}>
                        <button
                            type="button"
                            onClick={() => setBilling('monthly')}
                            className={`px-4 py-2 rounded-full text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                billing === 'monthly'
                                    ? 'bg-red-600 text-white'
                                    : (isDarkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50')
                            }`}
                            aria-pressed={billing === 'monthly'}
                        >
                            Monthly
                        </button>
                        <button
                            type="button"
                            onClick={() => setBilling('yearly')}
                            className={`px-4 py-2 rounded-full text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                billing === 'yearly'
                                    ? 'bg-red-600 text-white'
                                    : (isDarkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-50')
                            }`}
                            aria-pressed={billing === 'yearly'}
                        >
                            Yearly
                        </button>
                    </div>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {plans.map((plan) => (
                        <div
                            key={plan.key}
                            className={`relative rounded-2xl border shadow-sm ${
                                plan.highlight
                                    ? (isDarkMode ? 'bg-slate-800 border-red-500/50 shadow-red-900/20' : 'bg-white border-red-200 shadow-red-200/30')
                                    : (isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200')
                            }`}
                        >
                            {plan.badge && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-extrabold tracking-widest border border-slate-800">
                                        {plan.badge}
                                    </span>
                                </div>
                            )}

                            <div className="p-6">
                                <div className={`text-sm font-extrabold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{plan.name}</div>
                                <div className="mt-3 flex items-end gap-1">
                                    <div className={`text-3xl sm:text-4xl font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                        ৳ {plan.price.toLocaleString()}
                                    </div>
                                    <div className={`text-sm font-semibold pb-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        / {billing === 'monthly' ? 'month' : 'year'}
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3">
                                    {plan.features.map((f) => {
                                        const Icon = f.icon;
                                        return (
                                            <div key={f.label} className="flex items-start gap-3">
                                                <div className={`mt-0.5 h-6 w-6 rounded-lg flex items-center justify-center ${
                                                    plan.highlight ? 'bg-red-50 text-red-600' : (isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700')
                                                }`}>
                                                    <Icon size={14} />
                                                </div>
                                                <div className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{f.label}</div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleUpgrade(plan.key)}
                                    className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                        plan.highlight
                                            ? 'bg-red-600 text-white hover:bg-red-700'
                                            : (isDarkMode ? 'bg-slate-900/30 border border-slate-700 text-gray-200 hover:bg-slate-700' : 'bg-gray-50 border border-gray-200 text-gray-900 hover:bg-gray-100')
                                    }`}
                                >
                                    Upgrade Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className={`rounded-2xl border p-5 text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="mx-auto h-10 w-10 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                            <ShieldCheck size={20} />
                        </div>
                        <div className={`mt-3 font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Secure & Trusted</div>
                        <div className={`mt-1 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Encrypted payment processing and 30-day money-back guarantee.</div>
                    </div>

                    <div className={`rounded-2xl border p-5 text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="mx-auto h-10 w-10 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                            <Check size={20} />
                        </div>
                        <div className={`mt-3 font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>98%</div>
                        <div className={`mt-1 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>success rate</div>
                    </div>

                    <div className={`rounded-2xl border p-5 text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                        <div className="mx-auto h-10 w-10 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                            <MessageCircle size={20} />
                        </div>
                        <div className={`mt-3 font-extrabold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>24/7</div>
                        <div className={`mt-1 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>support available</div>
                    </div>
                </div>

                <div className="mt-12 rounded-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-slate-950 to-slate-900 text-white px-6 py-10 sm:px-10 sm:py-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                        <div>
                            <div className="text-xl sm:text-2xl font-extrabold">Start your IELTS journey today</div>
                            <div className="mt-2 text-sm text-gray-300">Join thousands of students. No credit card required to get started.</div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link to="/tests" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-red-600 text-white text-sm font-extrabold hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
                                Start Test Simulation
                            </Link>
                            <Link to="/register" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-slate-900 text-sm font-extrabold hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                                Create Account
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Pricing;

