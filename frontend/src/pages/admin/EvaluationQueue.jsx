import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { 
    CheckCircle, 
    Clock, 
    FileText, 
    Mic, 
    User, 
    AlertCircle,
    PlayCircle,
    Award,
    X,
    ChevronDown,
    ChevronUp,
    Send,
    Search
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeContext } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

const EvaluationQueue = () => {
    const { isDarkMode } = useContext(ThemeContext);
    const location = useLocation();
    const pathFilter = location.pathname.includes('/speaking') ? 'speaking' : location.pathname.includes('/writing') ? 'writing' : null;
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [evaluationData, setEvaluationData] = useState({
        human_score: '',
        human_feedback: { general: '' }
    });
    
    // State to track expanded students
    const [expandedStudents, setExpandedStudents] = useState({});
    
    // Tab State
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'

    useEffect(() => {
        fetchSubmissions();
    }, [activeTab]);

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            // Filter by status based on active tab
            const status = activeTab === 'pending' ? 'pending,processing' : 'evaluated,graded';
            const params = new URLSearchParams({ status });
            if (pathFilter) {
                params.append('type', pathFilter);
            }
            const response = await api.get(`/admin/submissions?${params.toString()}`);
            setSubmissions(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching submissions:', error);
            setLoading(false);
        }
    };

    const handleEvaluateClick = (submission) => {
        setSelectedSubmission(submission);
        setEvaluationData({
            human_score: submission.human_score || '',
            human_feedback: submission.human_feedback || { general: '' }
        });
    };

    const handleEvaluationSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/admin/submissions/${selectedSubmission.id}/evaluate`, evaluationData);
            toast.success('Evaluation submitted successfully!');
            setSelectedSubmission(null);
            fetchSubmissions();
        } catch (error) {
            console.error('Error submitting evaluation:', error);
            toast.error('Failed to submit evaluation.');
        }
    };

    const triggerAiEvaluation = async (id) => {
        toast('We are working on the AI Analysis feature. Stay tuned!', {
            icon: '🚧',
            style: {
                borderRadius: '10px',
                background: '#333',
                color: '#fff',
            },
            duration: 4000,
        });
        
        // Disabled mock AI evaluation
        /*
        try {
            await api.post(`/admin/submissions/${id}/ai-evaluate`, {});
            toast.success('AI Evaluation triggered!');
            fetchSubmissions();
        } catch (error) {
            console.error('Error triggering AI:', error);
            toast.error('Failed to trigger AI evaluation.');
        }
        */
    };

    const toggleStudentExpand = (studentId) => {
        setExpandedStudents(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    // Helper to safely parse and format submission content
    const renderSubmissionContent = (content) => {
        if (!content) return <p className="text-gray-400 italic">No content available.</p>;

        try {
            // Try parsing as JSON first
            const parsed = JSON.parse(content);
            if (typeof parsed === 'object' && parsed !== null) {
                return (
                    <div className="space-y-4">
                        {Object.entries(parsed).map(([key, value]) => (
                            <div key={key} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                                <h5 className="font-bold text-gray-700 mb-2 capitalize">{key.replace(/_/g, ' ')}</h5>
                                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{value}</p>
                            </div>
                        ))}
                    </div>
                );
            }
        } catch (e) {
            // Not JSON, render as plain text
        }

        return <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{content}</p>;
    };

    const formatTestType = (type) => {
        if (!type) return 'Unknown';
        // Fix common typos or formatting
        if (type.toLowerCase().includes('writ')) return 'Writing';
        if (type.toLowerCase().includes('speak')) return 'Speaking';
        if (type.toLowerCase().includes('listen')) return 'Listening';
        if (type.toLowerCase().includes('read')) return 'Reading';
        return type.charAt(0).toUpperCase() + type.slice(1);
    };

    // Group submissions by student
    const groupedSubmissions = submissions.reduce((acc, sub) => {
        const studentId = sub.user?.id || 'unknown';
        if (!acc[studentId]) {
            acc[studentId] = {
                user: sub.user,
                submissions: []
            };
        }
        acc[studentId].submissions.push(sub);
        return acc;
    }, {});

    return (
        <div className="max-w-7xl mx-auto space-y-8 md:space-y-12 pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                <div>
                    <h1 className={`text-3xl md:text-4xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Examiner <span className="text-indigo-500">Dashboard</span>
                    </h1>
                    <p className={`mt-2 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Manage and grade student assessments with AI assistance.
                    </p>
                </div>
                
                {/* Modern Tabs */}
                <div className={`flex p-1.5 rounded-[20px] shadow-sm border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100 border-slate-200'
                }`}>
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-6 py-3 text-xs font-black uppercase tracking-widest rounded-2xl transition-all duration-300 ${
                            activeTab === 'pending'
                                ? (isDarkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-indigo-600 shadow-xl shadow-indigo-200/50')
                                : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')
                        }`}
                    >
                        Pending Reviews
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-3 text-xs font-black uppercase tracking-widest rounded-2xl transition-all duration-300 ${
                            activeTab === 'history'
                                ? (isDarkMode ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-indigo-600 shadow-xl shadow-indigo-200/50')
                                : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')
                        }`}
                    >
                        History
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-8 items-start">
                {/* Submission List (Grid View) */}
                <div className="w-full">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-24">
                            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-indigo-600/20 border-t-indigo-600 mb-6"></div>
                            <p className={`font-black text-xs uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Loading Submissions</p>
                        </div>
                    ) : submissions.length === 0 ? (
                        <div className={`flex flex-col items-center justify-center py-24 rounded-[48px] border-2 border-dashed ${
                            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}>
                            <div className={`p-6 rounded-full mb-6 ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
                                <CheckCircle className={`h-12 w-12 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`} />
                            </div>
                            <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>All Caught Up!</h3>
                            <p className={`mt-2 font-medium text-center max-w-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                There are no pending submissions to review at the moment. Great job!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                             {!selectedSubmission && (
                                <h2 className={`text-xs font-black uppercase tracking-[0.2em] px-2 flex items-center gap-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                    {activeTab === 'pending' ? 'Waiting for Review' : 'Past Evaluations'} 
                                    <span className={`px-3 py-1 rounded-full text-[10px] ${
                                        isDarkMode ? 'bg-slate-800 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
                                    }`}>
                                        {submissions.length}
                                    </span>
                                </h2>
                             )}
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 md:gap-8">
                            {Object.values(groupedSubmissions).map((group, idx) => {
                                const student = group.user || { id: 'unknown', full_name: 'Unknown Student', email: 'N/A' };
                                const studentId = student.id;
                                const isExpanded = expandedStudents[studentId];
                                const pendingCount = group.submissions.filter(s => s.status === 'pending').length;
                                
                                return (
                                    <motion.div 
                                        key={studentId}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className={`rounded-[32px] border overflow-hidden transition-all duration-300 shadow-sm hover:shadow-2xl ${
                                            isDarkMode 
                                            ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/30' 
                                            : 'bg-white border-slate-100 hover:border-indigo-200 shadow-slate-200/40'
                                        }`}
                                    >
                                        <div 
                                            className={`p-6 flex justify-between items-center cursor-pointer transition-colors ${
                                                isDarkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'
                                            }`}
                                            onClick={() => toggleStudentExpand(studentId)}
                                        >
                                            <div className="flex items-center gap-4 overflow-hidden">
                                                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-lg font-black shadow-lg shrink-0 ${
                                                    isDarkMode 
                                                    ? 'bg-slate-800 text-indigo-400 border border-slate-700' 
                                                    : 'bg-indigo-600 text-white'
                                                }`}>
                                                    {student.full_name?.charAt(0) || 'U'}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className={`font-black text-sm truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                        {student.full_name}
                                                    </h3>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                                            isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            {group.submissions.length} Items
                                                        </span>
                                                        {pendingCount > 0 && (
                                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1.5 ${
                                                                isDarkMode ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'
                                                            }`}>
                                                                <Clock size={10} /> {pendingCount} Pending
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className={`shrink-0 ml-4 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-indigo-500' : 'text-slate-400'}`}>
                                                <ChevronDown size={20} />
                                            </div>
                                        </div>

                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div 
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className={`divide-y flex flex-col overflow-hidden ${
                                                        isDarkMode ? 'bg-slate-900/60 divide-slate-800' : 'bg-slate-50/50 divide-slate-100'
                                                    }`}
                                                >
                                                    {group.submissions.map(sub => (
                                                        <div 
                                                            key={sub.id} 
                                                            onClick={() => {
                                                                handleEvaluateClick(sub);
                                                                setTimeout(() => {
                                                                    document.getElementById('grading-panel').scrollIntoView({ behavior: 'smooth' });
                                                                }, 100);
                                                            }}
                                                            className={`p-4 transition-all cursor-pointer border-l-4 ${
                                                                selectedSubmission?.id === sub.id 
                                                                    ? 'bg-indigo-500/10 border-indigo-600' 
                                                                    : 'hover:bg-indigo-500/5 border-transparent'
                                                            }`}
                                                        >
                                                            <div className="flex justify-between items-start mb-2">
                                                                <div className="flex items-center gap-3 min-w-0">
                                                                    <div className={`p-1.5 rounded-lg shrink-0 ${
                                                                        sub.type === 'writing' 
                                                                        ? (isDarkMode ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600')
                                                                        : (isDarkMode ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600')
                                                                    }`}>
                                                                        {sub.type === 'writing' ? <FileText size={14} /> : <Mic size={14} />}
                                                                    </div>
                                                                    <span className={`font-black text-[10px] uppercase tracking-widest truncate ${
                                                                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                                                                    }`}>
                                                                        {formatTestType(sub.type)}
                                                                    </span>
                                                                </div>
                                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shrink-0 ${
                                                                    sub.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 
                                                                    sub.status === 'processing' ? 'bg-blue-500/10 text-blue-400' :
                                                                    'bg-emerald-500/10 text-emerald-400'
                                                                }`}>
                                                                    {sub.status}
                                                                </span>
                                                            </div>
                                                            
                                                            <h4 className={`text-xs font-bold mb-2 line-clamp-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`} title={sub.test?.title}>
                                                                {sub.test?.title || 'Untitled Test'}
                                                            </h4>
                                                            
                                                            <div className="flex items-center justify-between mt-3">
                                                                <span className={`flex items-center gap-1.5 text-[10px] font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                                    <Clock size={12} /> {new Date(sub.submitted_at).toLocaleDateString()}
                                                                </span>
                                                                {sub.human_score && (
                                                                    <span className={`font-black text-[10px] px-2 py-0.5 rounded border ${
                                                                        isDarkMode 
                                                                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                                                                        : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                                                    }`}>
                                                                        BAND {sub.human_score}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Grading Panel (Main Area) */}
                <div id="grading-panel" className={`w-full transition-all duration-500 ease-in-out ${selectedSubmission ? 'opacity-100 translate-y-0' : 'hidden opacity-0 translate-y-10'}`}>
                    {selectedSubmission ? (
                        <div className={`rounded-[32px] shadow-2xl overflow-hidden border ${
                            isDarkMode ? 'bg-slate-900 border-slate-800 shadow-indigo-900/10' : 'bg-white border-slate-100 shadow-slate-200/50'
                        }`}>
                            {/* Panel Header */}
                            <div className={`p-6 md:p-8 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sticky top-0 z-10 backdrop-blur-md ${
                                isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-50'
                            }`}>
                                <div className="flex items-center gap-5">
                                    <div className={`p-4 rounded-2xl shadow-lg ${
                                        selectedSubmission.type === 'writing' 
                                        ? (isDarkMode ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-blue-50 text-blue-600') 
                                        : (isDarkMode ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-purple-50 text-purple-600')
                                    }`}>
                                        {selectedSubmission.type === 'writing' ? <FileText size={28} /> : <Mic size={28} />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                {formatTestType(selectedSubmission.type)} Evaluation
                                            </h2>
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                                isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                                            }`}>
                                                #{selectedSubmission.id.slice(0, 8)}
                                            </span>
                                        </div>
                                        <p className={`text-xs font-bold flex items-center gap-2 mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            <User size={14} className="text-indigo-500" /> 
                                            <span className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>{selectedSubmission.user?.full_name}</span>
                                            <span className="opacity-30">|</span> 
                                            {selectedSubmission.test?.title}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    {activeTab === 'pending' && (
                                        <motion.button 
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => triggerAiEvaluation(selectedSubmission.id)}
                                            className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl ${
                                                isDarkMode 
                                                ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-900/20' 
                                                : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20'
                                            }`}
                                        >
                                            <Award size={16} /> AI Assist
                                        </motion.button>
                                    )}
                                    <motion.button 
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setSelectedSubmission(null)} 
                                        className={`p-3 rounded-2xl transition-all border ${
                                            isDarkMode 
                                            ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' 
                                            : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-slate-900'
                                        }`}
                                    >
                                        <X size={20} />
                                    </motion.button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 h-[800px]">
                                {/* Left Column: Content Viewer */}
                                <div className={`p-8 overflow-y-auto border-r custom-scrollbar ${
                                    isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'
                                }`}>
                                    <div className="flex items-center justify-between mb-6">
                                        <h4 className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                            Submission Content
                                        </h4>
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                            isDarkMode ? 'bg-slate-800 text-slate-600' : 'bg-white text-slate-300'
                                        }`}>Read Only</span>
                                    </div>
                                    
                                    <div className={`p-8 rounded-[32px] border shadow-sm min-h-[500px] leading-relaxed ${
                                        isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-800'
                                    }`}>
                                        {selectedSubmission.type === 'writing' ? (
                                            <div className="prose prose-indigo max-w-none font-medium">
                                                {renderSubmissionContent(selectedSubmission.content)}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-96 gap-8">
                                                <motion.div 
                                                    animate={{ scale: [1, 1.05, 1] }}
                                                    transition={{ duration: 2, repeat: Infinity }}
                                                    className={`p-8 rounded-[40px] shadow-2xl ${
                                                        isDarkMode ? 'bg-indigo-500/10 text-indigo-400 ring-4 ring-indigo-500/5' : 'bg-indigo-50 text-indigo-600 ring-4 ring-indigo-100'
                                                    }`}
                                                >
                                                    <Mic size={56} />
                                                </motion.div>
                                                <div className="text-center space-y-2">
                                                    <h3 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Audio Submission</h3>
                                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Listen to the student's recording</p>
                                                </div>
                                                
                                                <div className="w-full max-w-md space-y-4">
                                                    <audio controls className="w-full h-12" src={selectedSubmission.content} />
                                                    
                                                    <motion.a 
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        href={selectedSubmission.content} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        className={`inline-flex items-center justify-center gap-3 w-full px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl transition-all ${
                                                            isDarkMode 
                                                            ? 'bg-slate-800 text-white hover:bg-slate-700 shadow-indigo-900/40' 
                                                            : 'bg-white text-slate-900 hover:bg-slate-50 shadow-slate-900/30'
                                                        }`}
                                                    >
                                                        <PlayCircle size={18} />
                                                        Open in New Tab
                                                    </motion.a>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Column: Grading Form */}
                                <div className={`p-8 overflow-y-auto custom-scrollbar ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
                                    {/* AI Insight Card */}
                                    {selectedSubmission.ai_score && (
                                        <motion.div 
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={`mb-8 p-6 rounded-[32px] border relative overflow-hidden ${
                                                isDarkMode 
                                                ? 'bg-indigo-500/5 border-indigo-500/20' 
                                                : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100 shadow-sm'
                                            }`}
                                        >
                                            <div className="flex items-start gap-5 relative z-10">
                                                <div className={`p-3 rounded-2xl shadow-sm ${isDarkMode ? 'bg-slate-800 text-indigo-400' : 'bg-white text-indigo-600'}`}>
                                                    <Award size={24} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <h4 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-indigo-400' : 'text-indigo-900'}`}>AI Analysis</h4>
                                                        <span className={`text-xl font-black px-4 py-1.5 rounded-2xl shadow-lg border ${
                                                            isDarkMode 
                                                            ? 'bg-slate-800 text-indigo-400 border-slate-700' 
                                                            : 'bg-white text-indigo-600 border-indigo-50 shadow-indigo-200/20'
                                                        }`}>
                                                            {selectedSubmission.ai_score}
                                                        </span>
                                                    </div>
                                                    <p className={`text-sm font-medium leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                                        {selectedSubmission.ai_feedback?.general || 'AI analysis is ready for your review.'}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    <form onSubmit={handleEvaluationSubmit} className="space-y-8">
                                        <div className="space-y-3">
                                            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                Band Score <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative group">
                                                <input 
                                                    type="number" 
                                                    step="0.5" 
                                                    min="0" 
                                                    max="9" 
                                                    required
                                                    value={evaluationData.human_score}
                                                    onChange={(e) => setEvaluationData({...evaluationData, human_score: e.target.value})}
                                                    className={`w-full px-6 py-5 text-4xl font-black border rounded-[24px] transition-all outline-none ${
                                                        isDarkMode 
                                                        ? 'bg-slate-800/50 border-slate-700 focus:border-indigo-500 text-white' 
                                                        : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                                    }`}
                                                    placeholder="0.0"
                                                />
                                                <div className={`absolute right-6 top-1/2 -translate-y-1/2 font-black text-xl ${isDarkMode ? 'text-slate-600' : 'text-slate-300'}`}>
                                                    / 9.0
                                                </div>
                                            </div>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                                Enter a score between 0 and 9 (e.g., 6.5)
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                Feedback & Comments <span className="text-red-500">*</span>
                                            </label>
                                            <textarea 
                                                rows="12"
                                                required
                                                value={evaluationData.human_feedback.general}
                                                onChange={(e) => setEvaluationData({...evaluationData, human_feedback: { ...evaluationData.human_feedback, general: e.target.value }})}
                                                className={`w-full px-6 py-5 text-sm font-medium leading-relaxed border rounded-[32px] transition-all outline-none resize-none ${
                                                    isDarkMode 
                                                    ? 'bg-slate-800/50 border-slate-700 focus:border-indigo-500 text-white' 
                                                    : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                                }`}
                                                placeholder="Write detailed feedback for the student here..."
                                            ></textarea>
                                            <div className="flex justify-end">
                                                <span className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                                    Markdown supported
                                                </span>
                                            </div>
                                        </div>

                                        <div className="pt-6">
                                            <motion.button 
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                type="submit" 
                                                className={`w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-[0.2em] transition-all shadow-2xl flex items-center justify-center gap-3 ${
                                                    isDarkMode 
                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-900/20' 
                                                    : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/30'
                                                }`}
                                            >
                                                <Send size={18} />
                                                {activeTab === 'history' ? 'Update Evaluation' : 'Submit Evaluation'}
                                            </motion.button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`rounded-[48px] border-2 border-dashed p-16 text-center h-[700px] flex flex-col justify-center items-center ${
                                isDarkMode ? 'bg-slate-900/20 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}
                        >
                            <div className={`w-28 h-28 rounded-[40px] flex items-center justify-center shadow-2xl mb-8 transform -rotate-6 transition-transform hover:rotate-0 duration-500 ${
                                isDarkMode ? 'bg-slate-800 text-indigo-400 border border-slate-700' : 'bg-white text-indigo-200'
                            }`}>
                                <FileText size={56} />
                            </div>
                            <h3 className={`text-2xl font-black mb-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Ready to Grade?</h3>
                            <p className={`max-w-md mx-auto leading-relaxed font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Select a student submission from the list above to start the evaluation process. You can review their work, see AI suggestions, and provide professional feedback.
                            </p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EvaluationQueue;
