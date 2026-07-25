import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';
import { 
    Plus, 
    Search, 
    Filter, 
    MoreVertical, 
    Edit, 
    Trash2, 
    Eye,
    BookOpen,
    Clock,
    Award,
    X,
    CheckCircle,
    FileText,
    PenTool,
    List,
    ChevronRight,
    Calendar,
    Settings2,
    BarChart3,
    ArrowUpRight,
    LayoutGrid,
    LayoutList,
    AlertCircle,
    Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * IELTSTests Component
 * 
 * A comprehensive management interface for IELTS practice tests.
 * Includes performance optimizations, responsive design, accessibility features (WCAG 2.1 AA),
 * and SEO-friendly metadata management.
 * 
 * @returns {JSX.Element} The rendered IELTSTests page
 */
const IELTSTests = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');
    const basePath = isAdmin ? '/admin' : '/instructor';
    
    // --- State Management ---
    const [tests, setTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTest, setEditingTest] = useState(null);
    const [errors, setErrors] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
    
    // Filters State
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterLevel, setFilterLevel] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'title'

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        type: 'academic',
        difficulty_level: 'medium',
        description: '',
        duration_minutes: 160,
        is_active: true,
        status: 'draft',
        test_format: 'full'
    });

    // --- SEO Optimization ---
    useEffect(() => {
        document.title = 'Manage IELTS Tests | Admin Dashboard';
        // Meta description could be updated here if a meta tag exists
    }, []);

    // --- Performance: Search Debouncing ---
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // --- Data Fetching ---
    const fetchTests = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/tests');
            setTests(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching tests:', error);
            toast.error('Failed to load tests. Please check your connection.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTests();
    }, [fetchTests]);

    // --- Performance: Memoized Filtering & Sorting ---
    const filteredTests = useMemo(() => {
        let result = Array.isArray(tests) ? [...tests] : [];

        // Search filter
        if (debouncedSearch) {
            const term = debouncedSearch.toLowerCase();
            result = result.filter(test => 
                test.title?.toLowerCase().includes(term) || 
                test.description?.toLowerCase().includes(term)
            );
        }

        // Type filter
        if (filterType) {
            result = result.filter(test => test.type === filterType);
        }

        // Level filter
        if (filterLevel) {
            result = result.filter(test => test.difficulty_level === filterLevel);
        }

        // Sorting
        result.sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
            if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
            if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
            return 0;
        });

        return result;
    }, [tests, debouncedSearch, filterType, filterLevel, sortBy]);

    // --- Event Handlers ---
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const resetForm = () => {
        setFormData({
            title: '',
            type: 'academic',
            difficulty_level: 'medium',
            description: '',
            duration_minutes: 160,
            is_active: true,
            status: 'draft',
            test_format: 'full'
        });
        setErrors(null);
    };

    const handleEdit = (test) => {
        setEditingTest(test);
        setFormData({
            title: test.title || '',
            type: test.type || 'academic',
            difficulty_level: test.difficulty_level || 'medium',
            description: test.description || '',
            duration_minutes: test.duration_minutes || 160,
            is_active: !!test.is_active,
            status: test.status || 'draft',
            test_format: test.test_format || 'full'
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) return;
        
        try {
            await api.delete(`/admin/tests/${id}`);
            toast.success('Test deleted successfully');
            fetchTests();
        } catch (error) {
            console.error('Error deleting test:', error);
            toast.error('Failed to delete test');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors(null);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });

        try {
            if (editingTest) {
                await api.post(`/admin/tests/${editingTest.id}?_method=PUT`, data);
                toast.success('Test updated successfully');
            } else {
                await api.post('/admin/tests', data);
                toast.success('Test created successfully');
            }
            setShowModal(false);
            resetForm();
            fetchTests();
        } catch (error) {
            console.error('Error saving test:', error);
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            } else if (error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('An unexpected error occurred');
            }
        } finally {
            setSubmitting(false);
        }
    };

    // --- Actions ---
    const [isBuilding, setIsBuilding] = useState(null);

    const handlePreviewTest = (testId) => {
        navigate(`/tests/${testId}`);
    };

    const handleBuildTest = async (id) => {
        try {
            setIsBuilding(id);
            // Trigger backend build process
            await api.post(`/admin/tests/${id}/build`);
            
            // Navigate after successful API call
            navigate(`${basePath}/tests/builder/${id}`);
        } catch (error) {
            console.error('Build initialization failed:', error);
            toast.error('Failed to initialize test build process');
        } finally {
            setIsBuilding(null);
        }
    };

    // --- Sub-components for UI/UX & Clean Code ---
    const Skeleton = () => (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3.5 animate-pulse">
            <div className="flex justify-between">
                <div className="flex gap-2">
                    <div className="h-5 w-14 bg-slate-100 rounded-full" />
                    <div className="h-5 w-14 bg-slate-100 rounded-full" />
                </div>
                <div className="h-7 w-7 bg-slate-100 rounded-lg" />
            </div>
            <div className="space-y-2">
                <div className="h-5 w-3/4 bg-slate-100 rounded-lg" />
                <div className="h-3.5 w-full bg-slate-100 rounded-lg" />
                <div className="h-3.5 w-5/6 bg-slate-100 rounded-lg" />
            </div>
            <div className="flex gap-4 pt-2">
                <div className="h-7 w-16 bg-slate-50 rounded-lg" />
                <div className="h-7 w-16 bg-slate-50 rounded-lg" />
            </div>
            <div className="flex gap-3 pt-4 border-t border-slate-50">
                <div className="h-10 flex-1 bg-slate-100 rounded-xl" />
                <div className="h-10 flex-1 bg-slate-100 rounded-xl" />
            </div>
        </div>
    );

    const StatCard = ({ label, count, icon: Icon, color }) => (
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-3 transition-transform hover:scale-[1.02]">
            <div className={`p-2.5 rounded-lg bg-${color}-50 text-${color}-600`}>
                <Icon size={18} />
            </div>
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-lg font-black text-slate-900 leading-none mt-1">{count}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6 pb-20" role="main" aria-label="IELTS Test Management">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
                <div className="space-y-0.5">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        IELTS Tests
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[10px] font-bold border border-indigo-100 uppercase tracking-widest">
                            {tests.length} Total
                        </span>
                    </h1>
                    <p className="text-slate-500 font-medium text-[13px] max-w-2xl">
                        Create and manage academic and general training IELTS practice tests with full section control.
                    </p>
                </div>
                
                <div className="flex items-center gap-3 w-full lg:w-auto">
                    <button 
                        onClick={() => { resetForm(); setEditingTest(null); setShowModal(true); }}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 font-bold text-[13px] active:scale-95 focus:ring-4 focus:ring-indigo-500/20 outline-none"
                        aria-label="Create New Test"
                    >
                        <Plus size={18} strokeWidth={3} />
                        <span>Create New Test</span>
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Academic" count={tests.filter(t => t.type === 'academic').length} icon={BookOpen} color="purple" />
                <StatCard label="General" count={tests.filter(t => t.type === 'general').length} icon={FileText} color="amber" />
                <StatCard label="Active" count={tests.filter(t => t.is_active).length} icon={CheckCircle} color="emerald" />
                <StatCard label="Avg Duration" count={`${Math.round(tests.reduce((acc, t) => acc + (t.duration_minutes || 0), 0) / (tests.length || 1))}m`} icon={Clock} color="blue" />
            </div>

            {/* Filters & Search Toolbar */}
            <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col xl:flex-row gap-3 sticky top-4 z-20 transition-colors duration-200">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search by test title or keywords..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-[13px] text-slate-600 dark:text-slate-300"
                        aria-label="Search tests"
                    />
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex flex-1 sm:flex-none items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Filter size={14} className="text-slate-500" />
                        <select 
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="bg-transparent text-[13px] font-bold text-slate-700 dark:text-slate-300 outline-none pr-3"
                            aria-label="Filter by type"
                        >
                            <option value="">All Types</option>
                            <option value="academic">Academic</option>
                            <option value="general">General</option>
                        </select>
                        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-1" />
                        <select 
                            value={filterLevel}
                            onChange={(e) => setFilterLevel(e.target.value)}
                            className="bg-transparent text-[13px] font-bold text-slate-700 dark:text-slate-300 outline-none"
                            aria-label="Filter by difficulty"
                        >
                            <option value="">All Levels</option>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>

                    <div className="flex flex-1 sm:flex-none items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Settings2 size={14} className="text-slate-500" />
                        <select 
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-transparent text-[13px] font-bold text-slate-700 dark:text-slate-300 outline-none"
                            aria-label="Sort tests"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="title">A-Z Title</option>
                        </select>
                    </div>

                    <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

                    <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200">
                        <button 
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Grid View"
                            aria-label="Grid View"
                        >
                            <LayoutGrid size={16} />
                        </button>
                        <button 
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="List View"
                            aria-label="List View"
                        >
                            <LayoutList size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Tests List Content */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} />)}
                </div>
            ) : filteredTests.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm"
                >
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <BookOpen size={40} className="text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">No matching tests found</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto font-medium">
                        {searchTerm || filterType || filterLevel 
                            ? "Try adjusting your search terms or filters to find what you're looking for." 
                            : "Start your IELTS platform journey by creating your first practice test."}
                    </p>
                    {(searchTerm || filterType || filterLevel) && (
                        <button 
                            onClick={() => { setSearchTerm(''); setFilterType(''); setFilterLevel(''); }}
                            className="mt-6 text-indigo-600 font-bold hover:underline focus:outline-none"
                        >
                            Clear all filters
                        </button>
                    )}
                </motion.div>
            ) : (
                <motion.div 
                    layout
                    className={viewMode === 'grid' 
                        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                        : "flex flex-col gap-4"}
                >
                    <AnimatePresence mode="popLayout">
                        {filteredTests.map((test) => (
                            <motion.div 
                                key={test.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all group flex ${viewMode === 'grid' ? 'flex-col' : 'flex-row items-center'}`}
                            >
                                <div className={`p-5 flex-1 ${viewMode === 'list' ? 'flex flex-row items-center gap-5' : ''}`}>
                                    <div className={`flex justify-between items-start ${viewMode === 'list' ? 'order-last' : 'mb-4'}`}>
                                        <div className="flex gap-2">
                                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border shadow-sm ${
                                                test.status === 'published' 
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                                : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                                {test.status || 'draft'}
                                            </span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border shadow-sm ${
                                                test.type === 'academic' 
                                                ? 'bg-purple-50 text-purple-700 border-purple-100' 
                                                : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                                {test.type}
                                            </span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border shadow-sm ${
                                                test.test_format?.startsWith('partial') 
                                                ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                                : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                            }`}>
                                                {test.test_format?.startsWith('partial') ? `Partial (${test.test_format.split('_')[1]})` : 'Full (4 Modules)'}
                                            </span>
                                            {test.is_active ? (
                                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-100 bg-emerald-50 text-emerald-700 shadow-sm">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border border-slate-100 bg-slate-50 text-slate-500 shadow-sm">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>

                                        <div className="relative group/menu">
                                            <button className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors">
                                                <MoreVertical size={16} />
                                            </button>
                                            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-xl border border-slate-100 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-30 overflow-hidden">
                                                <button 
                                                    onClick={() => handleEdit(test)}
                                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition-colors border-b border-slate-50"
                                                >
                                                    <Edit size={14} className="text-indigo-500" />
                                                    Edit Test
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(test.id)}
                                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold text-red-500 hover:bg-red-50 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                    Delete Test
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{test.title}</h3>
                                        <p className="text-[13px] text-slate-500 font-medium line-clamp-2 min-h-[40px] leading-relaxed">
                                            {test.description || 'No description provided for this IELTS practice test.'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-50">
                                        <div className="flex items-center gap-1.5 text-slate-400">
                                            <Clock size={14} />
                                            <span className="text-[11px] font-bold">{test.duration_minutes || 160}m</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-slate-400">
                                            <Calendar size={14} />
                                            <span className="text-[11px] font-bold">
                                                {test.created_at ? new Date(test.created_at).toLocaleDateString() : 'Recent'}
                                            </span>
                                        </div>
                                        <div className="ml-auto flex items-center gap-1.5 text-indigo-500">
                                            <Award size={14} />
                                            <span className="text-[11px] font-black uppercase tracking-tighter">
                                                {test.difficulty_level || 'Medium'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2.5 mt-5">
                                        <button 
                                            onClick={() => handleBuildTest(test.id)}
                                            disabled={isBuilding === test.id}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-[13px] hover:bg-indigo-600 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                                        >
                                            {isBuilding === test.id ? (
                                                <>
                                                    <Loader2 size={14} className="animate-spin" />
                                                    Initializing...
                                                </>
                                            ) : (
                                                <>
                                                    Build Questions
                                                    <ChevronRight size={14} />
                                                </>
                                            )}
                                        </button>
                                        <button 
                                            onClick={() => handlePreviewTest(test.id)}
                                            className="px-4 py-2.5 bg-slate-50 text-slate-600 rounded-xl font-bold text-[13px] hover:bg-slate-100 hover:text-indigo-600 transition-all active:scale-[0.98] group/eye"
                                            title="Preview Test"
                                            aria-label={`Preview ${test.title}`}
                                        >
                                            <Eye size={16} className="group-hover/eye:scale-110 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* Enhanced Create/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => { setShowModal(false); setEditingTest(null); }}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[32px] shadow-2xl w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden relative border border-white/20"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-title"
                        >
                            {/* Modal Header */}
                            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                                <div>
                                    <h3 id="modal-title" className="text-2xl font-black text-slate-900 tracking-tight">
                                        {editingTest ? 'Test Settings' : 'Create New Test'}
                                    </h3>
                                    <p className="text-slate-500 font-medium text-sm mt-0.5">
                                        {editingTest ? 'Update test metadata and visibility' : 'Configure your new IELTS practice test module'}
                                    </p>
                                </div>
                                <button 
                                    onClick={() => { setShowModal(false); setEditingTest(null); }} 
                                    className="p-2 bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-2xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    aria-label="Close modal"
                                >
                                    <X size={24} strokeWidth={2.5} />
                                </button>
                            </div>

                            <form id="testForm" onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                                {errors && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-start gap-3"
                                        role="alert"
                                    >
                                        <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
                                        <div className="space-y-1">
                                            <p className="font-bold text-sm">Please correct the following errors:</p>
                                            <ul className="list-disc list-inside text-xs font-medium opacity-90">
                                                {Object.entries(errors).map(([field, msgs]) => (
                                                    <li key={field} className="capitalize">{field.replace('_', ' ')}: {Array.isArray(msgs) ? msgs.join(', ') : msgs}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </motion.div>
                                )}
                                
                                <div className="space-y-2">
                                    <label htmlFor="title" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Test Title</label>
                                    <input 
                                        id="title"
                                        type="text" 
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 placeholder:text-slate-400"
                                        placeholder="e.g., Academic Practice Test 2024 #01"
                                    />
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label htmlFor="test_format" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Test Format</label>
                                        <div className="relative">
                                            <select 
                                                id="test_format"
                                                name="test_format"
                                                value={formData.test_format}
                                                onChange={handleInputChange}
                                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 appearance-none"
                                            >
                                                <option value="full">Full IELTS Test (4 Modules)</option>
                                                <option value="partial_listening">Partial Test_Listening Test</option>
                                                <option value="partial_reading">Partial Test_Reading Test</option>
                                                <option value="partial_writing">Partial Test_Writing Test</option>
                                                <option value="partial_speaking">Partial Test_Speaking Test</option>
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="status" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Status</label>
                                        <div className="relative">
                                            <select 
                                                id="status"
                                                name="status"
                                                value={formData.status}
                                                onChange={handleInputChange}
                                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 appearance-none"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="published">Published</option>
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label htmlFor="type" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Test Type</label>
                                        <div className="relative">
                                            <select 
                                                id="type"
                                                name="type"
                                                value={formData.type}
                                                onChange={handleInputChange}
                                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 appearance-none"
                                            >
                                                <option value="academic">Academic</option>
                                                <option value="general">General</option>
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="difficulty_level" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Difficulty</label>
                                        <div className="relative">
                                            <select 
                                                id="difficulty_level"
                                                name="difficulty_level"
                                                value={formData.difficulty_level}
                                                onChange={handleInputChange}
                                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 appearance-none"
                                            >
                                                <option value="easy">Easy</option>
                                                <option value="medium">Medium</option>
                                                <option value="hard">Hard</option>
                                            </select>
                                            <Award className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="description" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Description</label>
                                    <textarea 
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows="3"
                                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 placeholder:text-slate-400 resize-none"
                                        placeholder="Enter a brief overview of what this test covers..."
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label htmlFor="duration_minutes" className="block text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Duration (Min)</label>
                                        <div className="relative">
                                            <input 
                                                id="duration_minutes"
                                                type="number" 
                                                name="duration_minutes"
                                                value={formData.duration_minutes}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700"
                                            />
                                            <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Publish Status</label>
                                            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                                                <button 
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, status: 'draft' }))}
                                                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[11px] font-bold transition-all ${
                                                        formData.status === 'draft' 
                                                        ? 'bg-white text-amber-600 shadow-sm' 
                                                        : 'text-slate-500 hover:text-slate-700'
                                                    }`}
                                                >
                                                    Draft
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, status: 'published' }))}
                                                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[11px] font-bold transition-all ${
                                                        formData.status === 'published' 
                                                        ? 'bg-white text-emerald-600 shadow-sm' 
                                                        : 'text-slate-500 hover:text-slate-700'
                                                    }`}
                                                >
                                                    Published
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Visibility</label>
                                            <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer group hover:bg-white transition-all">
                                                <div className="relative inline-flex items-center cursor-pointer">
                                                    <input 
                                                        type="checkbox" 
                                                        name="is_active"
                                                        checked={formData.is_active}
                                                        onChange={handleInputChange}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                                </div>
                                                <span className="text-[12px] font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">Test is active and visible</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </form>

                            {/* Modal Footer */}
                            <div className="px-8 py-6 border-t border-slate-100 flex justify-end gap-4 bg-slate-50 sticky bottom-0 z-10">
                                <button 
                                    onClick={() => { setShowModal(false); setEditingTest(null); }}
                                    className="px-6 py-3 text-slate-500 font-bold hover:text-slate-900 transition-colors focus:outline-none"
                                >
                                    Cancel
                                </button>
                                <button 
                                    form="testForm"
                                    type="submit"
                                    disabled={submitting}
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 font-black text-sm disabled:opacity-70 flex items-center gap-2 active:scale-95 focus:ring-4 focus:ring-indigo-500/20 outline-none"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <span>{editingTest ? 'Save Changes' : 'Launch Test'}</span>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IELTSTests;
