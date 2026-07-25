import React, { useState, useEffect, memo, useContext } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import AuthContext from '../../context/AuthContext';
import {
    ArrowLeft,
    Save,
    Plus,
    Trash2,
    Edit,
    Edit2,
    X,
    MoreVertical,
    Layout,
    Type,
    Headphones,
    BookOpen,
    PenTool,
    Mic,
    AlertCircle,
    ChevronDown,
    FileText,
    UploadCloud,
    Volume2,
    Clock,
    Award,
    Layers,
    Eye,
    CheckCircle,
    Check,
    Database,
    List,
    GripVertical,
    Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Error Boundary Component
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("TestBuilder Error Boundary caught an error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center bg-red-50 rounded-3xl border-2 border-red-100 m-6">
                    <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-4">
                        <AlertCircle size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Something went wrong</h2>
                    <p className="text-slate-600 max-w-md mb-6">
                        We encountered an error while rendering the Test Builder. This might be due to missing data or a temporary glitch.
                    </p>
                    <div className="bg-white p-4 rounded-xl border border-red-100 text-left mb-6 max-w-2xl w-full overflow-auto max-h-40">
                        <code className="text-xs text-red-500 font-mono">{this.state.error?.toString()}</code>
                    </div>
                    <button 
                        onClick={() => window.location.reload()}
                        className="px-8 py-3 bg-red-600 text-white font-black rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-200 uppercase tracking-widest text-xs"
                    >
                        Reload Page
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://127.0.0.1:8000';
    return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

const normalizeResources = (resources) => {
    if (Array.isArray(resources)) return resources;
    if (typeof resources === 'string') {
        try {
            const parsed = JSON.parse(resources);
            return Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
        } catch {
            return resources ? [resources] : [];
        }
    }
    return [];
};

const SortableQuestionItem = memo(({ question, index, isDarkMode, passageAlignment, renderFillGapWithAnswers, setEditingQuestion, setQuestionForm, setSubQuestions, handleDeleteQuestion, onEdit, canEdit = true, canDelete = true }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: question.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="relative">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-6 rounded-2xl border shadow-sm hover:shadow-md transition-all relative overflow-visible ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                    }`}
            >
                <div className="absolute top-3 right-3 p-2">
                        <div className="flex gap-2 bg-white/90 dark:bg-slate-700/80 rounded-lg shadow-sm px-2 py-1">
                            <div {...attributes} {...listeners} className="p-2 cursor-grab active:cursor-grabbing text-slate-400 hover:text-indigo-400 transition-all hover:scale-110">
                                <GripVertical size={18} />
                            </div>
                            {canEdit && (
                                <button
                                    onClick={() => {
                                        const parseCorrectAnswer = (ca, type) => {
                                            if (Array.isArray(ca)) return ca;
                                            if (typeof ca === 'string' && (type === 'multiple_choice' || type === 'true_false')) {
                                                return ca.split(',').map(s => s.trim());
                                            }
                                            return ca ? [ca] : [];
                                        };

                                        setEditingQuestion(question);
                                        setQuestionForm({
                                            ...question,
                                            correct_answer: parseCorrectAnswer(question.correct_answer, question.type),
                                            translations: typeof question.translations === 'string' ? JSON.parse(question.translations || '{}') : (question.translations || {})
                                        });
                                        if (question.type === 'group' && question.children) {
                                            setSubQuestions((question.children || []).map(c => ({
                                                ...c,
                                                correct_answer: parseCorrectAnswer(c.correct_answer, c.type),
                                                options: typeof c.options === 'string' ? JSON.parse(c.options || '[]') : c.options
                                            })));
                                        } else {
                                            setSubQuestions([]);
                                        }

                                        if (onEdit) {
                                            onEdit(question);
                                        } else {
                                            const el = document.getElementById('inline-question-form');
                                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                                        }
                                    }}
                                    className={`p-2 rounded-lg transition-all hover:scale-110 ${isDarkMode ? 'text-slate-400 hover:text-indigo-400 hover:bg-indigo-900/30' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                    title="Edit"
                                >
                                    <Edit2 size={18} />
                                </button>
                            )}
                            {canDelete && (
                                <button
                                    onClick={() => handleDeleteQuestion(question.id)}
                                    className={`p-2 rounded-lg transition-all hover:scale-110 ${isDarkMode ? 'text-slate-400 hover:text-rose-400 hover:bg-rose-900/30' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}`}
                                    title="Delete"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-shrink-0">
                        <span className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold text-sm border ${isDarkMode ? 'bg-emerald-900/20 text-emerald-400 border-emerald-900/30' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                            Q{index + 1}
                        </span>
                    </div>
                    <div className="flex-1 pr-16">
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded-md ${isDarkMode ? 'text-slate-400 bg-slate-700' : 'text-slate-500 bg-slate-100'}`}>{question.type.replace('_', ' ')}</span>
                            <span className="text-xs font-medium text-slate-400">{question.marks} marks</span>
                        </div>
                        <p className={`font-medium mb-4 text-lg leading-relaxed whitespace-pre-wrap ${passageAlignment === 'justify' ? 'text-justify' : `text-${passageAlignment}`} ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                            {question.type === 'fill_gap' ? renderFillGapWithAnswers(question.content || question.text, question.correct_answer) : (question.content || question.text)}
                        </p>

                        <div className={`rounded-xl p-4 border space-y-2 ${isDarkMode ? 'bg-slate-700/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                            {question.type === 'speaking' && (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-400">Prep Time</span>
                                            <span className="text-sm font-bold text-rose-500">{typeof question.options === 'string' ? JSON.parse(question.options || '[]')[0] : (question.options?.[0] || 60)}s</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-400">Response Time</span>
                                            <span className="text-sm font-bold text-rose-500">{typeof question.options === 'string' ? JSON.parse(question.options || '[]')[1] : (question.options?.[1] || 120)}s</span>
                                        </div>
                                    </div>
                                    {question.media_url && (
                                        <div className="flex items-center gap-2 pt-2 border-t border-slate-200/50">
                                            <Volume2 size={14} className="text-rose-400" />
                                            <span className="text-xs text-slate-500">Audio Prompt Attached</span>
                                        </div>
                                    )}
                                </div>
                            )}
                            {question.type === 'multiple_choice' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {(typeof question.options === 'string' ? JSON.parse(question.options || '[]') : (question.options || [])).map((opt, i) => {
                                        const isCorrect = Array.isArray(question.correct_answer) 
                                            ? question.correct_answer.includes(opt) 
                                            : opt === question.correct_answer;
                                        return (
                                            <div key={i} className={`flex items-center gap-3 p-2 rounded-lg ${isCorrect ? (isDarkMode ? 'bg-emerald-900/30 border border-emerald-800 text-emerald-400' : 'bg-emerald-50 border border-emerald-100 text-emerald-700') : (isDarkMode ? 'bg-slate-700 border border-slate-600 text-slate-300' : 'bg-white border border-slate-100 text-slate-600')}`}>
                                                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${isCorrect ? 'bg-emerald-500' : (isDarkMode ? 'bg-slate-500' : 'bg-slate-300')}`} />
                                                <span className="text-sm font-medium">{opt}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {question.type === 'true_false' && (
                                <div className="flex gap-2">
                                    {['True', 'False', 'Not Given'].map(opt => {
                                        const isCorrect = Array.isArray(question.correct_answer) 
                                            ? question.correct_answer.includes(opt) 
                                            : opt === question.correct_answer;
                                        return (
                                            <span key={opt} className={`px-3 py-1 rounded-lg text-sm font-medium border ${isCorrect ? (isDarkMode ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800' : 'bg-emerald-100 text-emerald-700 border-transparent') : (isDarkMode ? 'bg-slate-700 text-slate-400 border-slate-600' : 'bg-white text-slate-400 border-slate-200')}`}>{opt}</span>
                                        );
                                    })}
                                </div>
                            )}
                            {question.type === 'group' && question.children && (
                                <div className="space-y-3 pt-1">
                                    {(question.children || []).map((sub, sIdx) => (
                                        <div key={sub.id} className={`p-3 rounded-lg border shadow-sm ${isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-white border-slate-200'}`}>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[10px] font-black uppercase text-indigo-500">Question {index + 1}.{sIdx + 1}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{sub.type.replace('_', ' ')}</span>
                                            </div>
                                            <p className="text-xs font-medium mb-2">{sub.content}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {sub.type === 'multiple_choice' && (typeof sub.options === 'string' ? JSON.parse(sub.options || '[]') : (sub.options || [])).map((o, oi) => {
                                                    const isCorrect = Array.isArray(sub.correct_answer) 
                                                        ? sub.correct_answer.includes(o) 
                                                        : o === sub.correct_answer;
                                                    return (
                                                        <span key={oi} className={`text-[10px] px-2 py-0.5 rounded border ${isCorrect ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>{o}</span>
                                                    );
                                                })}
                                                {sub.type === 'true_false' && (
                                                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold uppercase">
                                                        {Array.isArray(sub.correct_answer) ? sub.correct_answer.join(', ') : sub.correct_answer}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
});

const TestBuilder = () => {
    const { isDarkMode } = useTheme();
    const { user } = useContext(AuthContext);
    const { testId } = useParams();
    const navigate = useNavigate();
    const context = useOutletContext();
    const setBreadcrumbLabels = context?.setBreadcrumbLabels || (() => {});
    const [loading, setLoading] = useState(true);
    const [test, setTest] = useState(null);
    const [sections, setSections] = useState([]);
    const [activeSection, setActiveSection] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});

    // View State: 'dashboard' | 'reading' | 'listening' | 'writing' | 'speaking'
    const [currentView, setCurrentView] = useState('dashboard');

    // Section Form (Passage)
    const [sectionForm, setSectionForm] = useState({
        id: null,
        title: '',
        content: '', // Passage Text
        type: 'reading',
        order: 1,
        duration_minutes: 20,
        total_marks: 13
    });

    // Section Edit Modal
    const [showSectionEditModal, setShowSectionEditModal] = useState(false);
    const [sectionEditForm, setSectionEditForm] = useState({
        id: null,
        title: '',
        content: '',
        type: '',
        duration_minutes: 20,
        total_marks: 13
    });

    // Question Form
    // Speaking Wizard State
    const [showSpeakingWizard, setShowSpeakingWizard] = useState(false);
    const [speakingActivePart, setSpeakingActivePart] = useState('part1');
    const [speakingData, setSpeakingData] = useState({
        part1: [],
        part2: { topic: '', points: ['', '', ''] },
        part3: []
    });

    const handleOpenSpeakingWizard = async (section) => {
        let targetSection = section;
        
        // If it's a temp section, we must initialize it first
        if (section.isTemp) {
            const tid = toast.loading('Initializing speaking part...');
            try {
                targetSection = await initSection({
                    title: `Speaking Part ${section.order}`,
                    content: '',
                    type: 'speaking',
                    order: section.order,
                    duration_minutes: section.order === 1 ? 5 : section.order === 2 ? 4 : 5,
                    total_marks: 10
                });
                toast.dismiss(tid);
                if (!targetSection) return;
            } catch (error) {
                toast.error('Failed to initialize section', { id: tid });
                return;
            }
        }

        setActiveSection(targetSection);
        setSectionEditForm({
            id: targetSection.id,
            title: targetSection.title,
            content: targetSection.content || '',
            type: targetSection.type,
            order: targetSection.order,
            duration_minutes: targetSection.duration_minutes || (targetSection.order === 1 ? 5 : targetSection.order === 2 ? 4 : 5),
            total_marks: targetSection.total_marks || 10
        });
        
        // Try to parse existing HTML content back into speakingData if possible
        // This is a basic parser - for production you'd want more robust logic
        const content = targetSection.content || '';
        if (content.includes('speaking-part')) {
            try {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = content;
                
                const part1 = Array.from(tempDiv.querySelectorAll('.part-1 li')).map(li => li.innerText);
                const part3 = Array.from(tempDiv.querySelectorAll('.part-3 li')).map(li => li.innerText);
                
                const part2Topic = tempDiv.querySelector('.part-2 p strong')?.innerText || '';
                const part2Points = Array.from(tempDiv.querySelectorAll('.part-2 ul li')).map(li => li.innerText);
                
                setSpeakingData({
                    part1: part1.length > 0 ? part1 : [''],
                    part2: { 
                        topic: part2Topic, 
                        points: part2Points.length > 0 ? [...part2Points, '', '', ''].slice(0, 3) : ['', '', ''] 
                    },
                    part3: part3.length > 0 ? part3 : ['']
                });
            } catch (e) {
                console.error('Error parsing speaking content:', e);
            }
        } else {
            // Reset to default if no structured content
            setSpeakingData({
                part1: [''],
                part2: { topic: '', points: ['', '', ''] },
                part3: ['']
            });
        }
        
        setShowSpeakingWizard(true);
    };

    const saveSpeakingWizard = () => {
        // Generate structured HTML from speakingData
        let html = '';
        
        // Part 1
        html += '<div class="speaking-part part-1">';
        html += '<h3>Part 1: Introduction</h3>';
        html += '<ul>' + speakingData.part1.filter(q => q.trim()).map(q => `<li>${q}</li>`).join('') + '</ul>';
        html += '</div>';

        // Part 2
        html += '<div class="speaking-part part-2">';
        html += '<h3>Part 2: Cue Card</h3>';
        html += `<p><strong>${speakingData.part2.topic}</strong></p>`;
        html += '<ul>' + speakingData.part2.points.filter(p => p.trim()).map(p => `<li>${p}</li>`).join('') + '</ul>';
        html += '</div>';

        // Part 3
        html += '<div class="speaking-part part-3">';
        html += '<h3>Part 3: Discussion</h3>';
        html += '<ul>' + speakingData.part3.filter(q => q.trim()).map(q => `<li>${q}</li>`).join('') + '</ul>';
        html += '</div>';

        const updatedData = { ...sectionEditForm, content: html };
        setSectionEditForm(updatedData);
        setShowSpeakingWizard(false);
        // Pass updatedData directly to avoid race condition with state
        handleUpdateSection(updatedData);
    };

    const renderSpeakingWizard = () => {
        return (
            <AnimatePresence>
                {showSpeakingWizard && (
                    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSpeakingWizard(false)}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-5xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            {/* Header */}
                            <div className={`px-10 py-8 border-b flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}>
                                <div>
                                    <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        Speaking Test Builder
                                    </h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Configure Parts 1, 2, and 3</p>
                                </div>
                                <button onClick={() => setShowSpeakingWizard(false)} className="p-4 hover:bg-slate-100 rounded-2xl transition-all">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex-1 flex overflow-hidden">
                                {/* Left: Controls */}
                                <div className={`w-1/2 p-10 overflow-y-auto custom-scrollbar border-r ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                                    <div className="flex gap-2 mb-8 bg-slate-100 p-1.5 rounded-2xl w-fit">
                                        {['part1', 'part2', 'part3'].map(p => (
                                            <button
                                                key={p}
                                                onClick={() => setSpeakingActivePart(p)}
                                                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                                    speakingActivePart === p 
                                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                                                    : 'text-slate-500 hover:text-slate-900'
                                                }`}
                                            >
                                                {p.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>

                                    {speakingActivePart === 'part1' && (
                                        <div className="space-y-6">
                                            <h4 className="font-black text-sm uppercase tracking-widest text-indigo-500">Part 1 Questions</h4>
                                            <div className="space-y-3">
                                                {speakingData.part1.map((q, i) => (
                                                    <div key={i} className="flex gap-3">
                                                        <input
                                                            value={q}
                                                            onChange={(e) => {
                                                                const updated = [...speakingData.part1];
                                                                updated[i] = e.target.value;
                                                                setSpeakingData({ ...speakingData, part1: updated });
                                                            }}
                                                            className={`flex-1 px-4 py-3 rounded-xl border text-sm font-medium ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100'}`}
                                                        />
                                                        <button 
                                                            onClick={() => {
                                                                const updated = speakingData.part1.filter((_, idx) => idx !== i);
                                                                setSpeakingData({ ...speakingData, part1: updated });
                                                            }}
                                                            className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button 
                                                    onClick={() => setSpeakingData({ ...speakingData, part1: [...speakingData.part1, ''] })}
                                                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold text-xs uppercase tracking-widest hover:border-indigo-300 hover:text-indigo-500 transition-all"
                                                >
                                                    + Add Question
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {speakingActivePart === 'part2' && (
                                        <div className="space-y-6">
                                            <h4 className="font-black text-sm uppercase tracking-widest text-indigo-500">Cue Card Setup</h4>
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Main Topic</label>
                                                    <textarea
                                                        placeholder="Describe a person who..."
                                                        value={speakingData.part2.topic}
                                                        onChange={(e) => setSpeakingData({ ...speakingData, part2: { ...speakingData.part2, topic: e.target.value } })}
                                                        className={`w-full px-4 py-3 rounded-xl border text-sm font-medium min-h-[100px] ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100'}`}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bullet Points</label>
                                                    {speakingData.part2.points.map((p, i) => (
                                                        <input
                                                            key={i}
                                                            placeholder={`Point ${i + 1}`}
                                                            value={p}
                                                            onChange={(e) => {
                                                                const updated = [...speakingData.part2.points];
                                                                updated[i] = e.target.value;
                                                                setSpeakingData({ ...speakingData, part2: { ...speakingData.part2, points: updated } });
                                                            }}
                                                            className={`w-full px-4 py-3 rounded-xl border text-sm font-medium ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100'}`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {speakingActivePart === 'part3' && (
                                        <div className="space-y-6">
                                            <h4 className="font-black text-sm uppercase tracking-widest text-indigo-500">Part 3 Questions</h4>
                                            <div className="space-y-3">
                                                {speakingData.part3.map((q, i) => (
                                                    <div key={i} className="flex gap-3">
                                                        <input
                                                            value={q}
                                                            onChange={(e) => {
                                                                const updated = [...speakingData.part3];
                                                                updated[i] = e.target.value;
                                                                setSpeakingData({ ...speakingData, part3: updated });
                                                            }}
                                                            className={`flex-1 px-4 py-3 rounded-xl border text-sm font-medium ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100'}`}
                                                        />
                                                        <button 
                                                            onClick={() => {
                                                                const updated = speakingData.part3.filter((_, idx) => idx !== i);
                                                                setSpeakingData({ ...speakingData, part3: updated });
                                                            }}
                                                            className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button 
                                                    onClick={() => setSpeakingData({ ...speakingData, part3: [...speakingData.part3, ''] })}
                                                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold text-xs uppercase tracking-widest hover:border-indigo-300 hover:text-indigo-500 transition-all"
                                                >
                                                    + Add Question
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Right: Live Preview */}
                                <div className={`w-1/2 p-10 overflow-y-auto custom-scrollbar ${isDarkMode ? 'bg-slate-950/40' : 'bg-slate-50/50'}`}>
                                    <h4 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-8">Live Student View</h4>
                                    
                                    <div className={`p-8 rounded-[2rem] border-2 border-indigo-500/20 shadow-xl relative overflow-hidden bg-white`}>
                                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                                        
                                        {speakingActivePart === 'part1' && (
                                            <div className="space-y-4">
                                                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Part 1</span>
                                                <ul className="space-y-2 list-decimal list-inside font-medium text-slate-700">
                                                    {speakingData.part1.filter(q => q).map((q, i) => <li key={i}>{q}</li>)}
                                                </ul>
                                            </div>
                                        )}

                                        {speakingActivePart === 'part2' && (
                                            <div className="space-y-6">
                                                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Part 2 Cue Card</span>
                                                <h3 className="text-xl font-serif italic text-slate-800 leading-relaxed border-l-4 border-indigo-500 pl-4">
                                                    {speakingData.part2.topic || 'Enter topic on the left...'}
                                                </h3>
                                                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">You should say:</p>
                                                    <ul className="space-y-3">
                                                        {speakingData.part2.points.filter(p => p).map((p, i) => (
                                                            <li key={i} className="flex items-start gap-3 text-sm font-medium text-slate-600">
                                                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"></div>
                                                                <span>{p}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        )}

                                        {speakingActivePart === 'part3' && (
                                            <div className="space-y-4">
                                                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Part 3</span>
                                                <ul className="space-y-2 list-decimal list-inside font-medium text-slate-700">
                                                    {speakingData.part3.filter(q => q).map((q, i) => <li key={i}>{q}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className={`px-10 py-8 border-t flex justify-end gap-4 ${isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                                <button onClick={() => setShowSpeakingWizard(false)} className="px-8 py-4 font-black text-xs uppercase tracking-widest text-slate-500">Cancel</button>
                                <button onClick={saveSpeakingWizard} className="px-10 py-4 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20">Save Structure</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    const [editingQuestion, setEditingQuestion] = useState(null);
    const [questionImage, setQuestionImage] = useState(null); // New State for Image

    // Bulk Question State
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [showQuestionBankModal, setShowQuestionBankModal] = useState(false);
    const [bankTests, setBankTests] = useState([]);
    const [selectedBankTest, setSelectedBankTest] = useState('');
    const [bankSections, setBankSections] = useState([]);
    const [selectedBankSection, setSelectedBankSection] = useState('');
    const [bankQuestions, setBankQuestions] = useState([]);
    const [selectedBankQuestionIds, setSelectedBankQuestionIds] = useState([]);
    const [bulkCount, setBulkCount] = useState(5);
    const [bulkType, setBulkType] = useState('multiple_choice');
    const [bulkQuestions, setBulkQuestions] = useState([]);

    // Auto-save bulk questions to LocalStorage
    useEffect(() => {
        if (showBulkModal && bulkQuestions.length > 0) {
            localStorage.setItem(`bulk_draft_${activeSection?.id || 'default'}`, JSON.stringify(bulkQuestions));
        }
    }, [bulkQuestions, showBulkModal, activeSection]);

    // Restore from LocalStorage
    useEffect(() => {
        if (showBulkModal && activeSection?.id) {
            const saved = localStorage.getItem(`bulk_draft_${activeSection.id}`);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    if (parsed.length > 0 && bulkQuestions.length === 0) {
                        setBulkQuestions(parsed);
                        setBulkStep('fields');
                    }
                } catch (e) { console.error('Error restoring bulk draft', e); }
            }
        }
    }, [showBulkModal, activeSection]);
    const [bulkStep, setBulkStep] = useState('config'); // 'config' | 'fields' | 'preview'

    // Passage Alignment & Styling
    const [passageAlignment, setPassageAlignment] = useState('justify'); // Default to justify for IELTS
    const [passageFontSize, setPassageFontSize] = useState('text-lg');
    const [passageLineHeight, setPassageLineHeight] = useState('leading-relaxed');
    const [showPassagePreview, setShowPassagePreview] = useState(false);

    // DND Sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const can = (permission) => {
        if (!user) return false;
        if (user.role === 'admin') return true; // Admin has all permissions by default or via roles
        return user.all_permissions?.includes(permission);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            const oldIndex = questions.findIndex((q) => q.id === active.id);
            const newIndex = questions.findIndex((q) => q.id === over.id);

            const newQuestions = arrayMove(questions, oldIndex, newIndex);
            setQuestions(newQuestions);

            // Update order in backend
            try {
                await api.post('/admin/questions/reorder', {
                    section_id: activeSection.id,
                    question_ids: newQuestions.filter(q => q.section_id === activeSection.id).map(q => q.id)
                });
                toast.success('Order updated');
            } catch (error) {
                console.error('Failed to update order:', error);
                toast.error('Failed to update order');
            }
        }
    };

    // Question Library State
    const [libraryQuestions, setLibraryQuestions] = useState([]);
    const [libraryLoading, setLibraryLoading] = useState(false);
    const [librarySearch, setLibrarySearch] = useState('');
    const [libraryType, setLibraryType] = useState('all');
    const [libraryPagination, setLibraryPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10
    });

    const fetchLibraryQuestions = async (page = 1) => {
        setLibraryLoading(true);
        try {
            let url = `/admin/questions?page=${page}&per_page=${libraryPagination.per_page}`;
            if (librarySearch) url += `&search=${encodeURIComponent(librarySearch)}`;
            if (libraryType !== 'all') url += `&type=${libraryType}`;
            
            const response = await api.get(url);
            setLibraryQuestions(response.data.data);
            setLibraryPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total,
                per_page: response.data.per_page
            });
        } catch (error) {
            console.error('Error fetching library questions:', error);
            toast.error('Failed to load questions from library');
        } finally {
            setLibraryLoading(false);
        }
    };

    useEffect(() => {
        if (currentView === 'questions_library') {
            fetchLibraryQuestions(1);
        }
    }, [currentView, librarySearch, libraryType]);

    // Fill-in-the-blank integrated view helper
    const renderFillGapWithAnswers = (content, answer) => {
        if (!content) return null;
        
        let answers = [];
        if (Array.isArray(answer)) {
            answers = answer;
        } else if (typeof answer === 'string') {
            answers = answer.split(',').map(a => a.trim());
        } else if (answer) {
            answers = [String(answer)];
        }

        let answerIndex = 0;

        // Replace marker with horizontal line
        const gapRegex = /\[\.\.\.\]|__________/g;
        const parts = content.split(gapRegex);
        if (parts.length === 1) return content;

        return (
            <div className="space-y-4">
                {parts.map((part, i) => (
                    <React.Fragment key={i}>
                        {part && <div className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{part}</div>}
                        {i < parts.length - 1 && (
                            <div className="relative group my-4">
                                <div 
                                    className={`w-full h-0 border-t-2 transition-all duration-300 ease-in-out ${
                                        isDarkMode 
                                        ? 'border-slate-700 group-hover:border-slate-500' 
                                        : 'border-slate-300 group-hover:border-slate-400'
                                    }`}
                                    style={{ borderColor: isDarkMode ? '' : '#d1d5db' }}
                                />
                                <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border transition-all duration-300 ${
                                    isDarkMode
                                    ? 'bg-slate-800 border-slate-700 text-indigo-400'
                                    : 'bg-white border-slate-200 text-indigo-600'
                                }`}>
                                    {answers[answerIndex++] || 'Answer Gap'}
                                </div>
                            </div>
                        )}
                    </React.Fragment>
                ))}
            </div>
        );
    };

    // Group Question State
    const [subQuestions, setSubQuestions] = useState([]);

    const [questionForm, setQuestionForm] = useState({
        type: 'multiple_choice',
        content: '',
        options: ['', '', '', ''],
        correct_answer: [],
        marks: 1,
        explanation: '',
        translations: {}
    });

    // Writing Modal State
    const [showWritingModal, setShowWritingModal] = useState(false);
    // Listening Modal State
    const [showQuestionModal, setShowQuestionModal] = useState(false);

    const fetchTestDetails = async () => {
        try {
            const response = await api.get(`/admin/tests/${testId}`);
            setTest(response.data);
            
            // Set breadcrumb label for this test ID
            if (response.data && response.data.title) {
                setBreadcrumbLabels(prev => ({
                    ...prev,
                    [testId]: response.data.title
                }));
            }

            // Fetch Sections
            const sectionsRes = await api.get(`/admin/sections?test_id=${testId}`);
            const normalized = (sectionsRes.data || []).map(s => ({
                ...s,
                resources: normalizeResources(s.resources)
            }));
            setSections(normalized);

            setLoading(false);
        } catch (error) {
            console.error('Error fetching test:', error);
            toast.error('Failed to load test details');
            setLoading(false);
        }
    };

    // Fetch Test and Sections
    useEffect(() => {
        fetchTestDetails();

        // Cleanup: remove breadcrumb label on unmount
        return () => {
            setBreadcrumbLabels(prev => {
                const newLabels = { ...prev };
                delete newLabels[testId];
                return newLabels;
            });
        };
    }, [testId]);

    // Fetch Questions when Active Section Changes
    useEffect(() => {
        if (activeSection && activeSection.id !== 'new') {
            fetchQuestions(activeSection.id);
        } else {
            setQuestions([]);
        }
    }, [activeSection]);

    const fetchQuestions = async (sectionId) => {
        setLoadingQuestions(true);
        try {
            const response = await api.get(`/admin/questions?section_id=${sectionId}&per_page=100`);
            // Handle paginated or non-paginated response
            const questionData = response.data.data && Array.isArray(response.data.data) 
                ? response.data.data 
                : (Array.isArray(response.data) ? response.data : []);
            setQuestions(questionData);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setQuestions([]);
        } finally {
            setLoadingQuestions(false);
        }
    };

    const handleSaveSection = async () => {
        try {
            const currentTypeSections = sections.filter(s => s.type === sectionForm.type);
            const nextOrder = currentTypeSections.length > 0 
                ? Math.max(...currentTypeSections.map(s => s.order)) + 1 
                : 1;

            const payload = {
                test_id: testId,
                title: sectionForm.title,
                content: sectionForm.content,
                type: sectionForm.type,
                order: sectionForm.order,
                duration_minutes: sectionForm.duration_minutes,
                total_marks: sectionForm.total_marks
            };

            let response;
            const isNew = sectionForm.id === 'new' || !sectionForm.id || (typeof sectionForm.id === 'string' && sectionForm.id.startsWith('temp-'));
            
            if (isNew) {
                // Check test format limits
                const currentFormat = test?.test_format || 'full';
                
                if (currentFormat.startsWith('partial') && sections.length >= 4) {
                    toast.error('Partial tests are limited to 4 sections (1 module) only.');
                    return;
                }

                if (currentFormat === 'full' && sections.length >= 12) {
                    toast.error('Full IELTS tests are limited to 12 sections total.');
                    return;
                }

                response = await api.post('/admin/sections', payload);
                // Update active section with real ID - response.data contains { message, section }
                const newSection = response.data.section;
                setSections([...sections, newSection]);
                setActiveSection(newSection);
                setSectionForm(prev => ({ ...prev, id: newSection.id }));
                toast.success('Section created successfully');
            } else {
                response = await api.put(`/admin/sections/${sectionForm.id}`, payload);
                // Update local list, preserving existing questions_count if response doesn't have it
                const updatedSection = response.data.section;
                
            setSections(prev => prev.map(s => {
                if (s.id === sectionForm.id) {
                    return {
                        ...s,
                        ...updatedSection,
                        questions_count: updatedSection.questions_count !== undefined
                            ? updatedSection.questions_count
                            : s.questions_count
                    };
                }
                return s;
            }));
            
            // Ensure we update activeSection properly
            setActiveSection(prev => {
                if (!prev) return updatedSection;
                return {
                    ...prev,
                    ...updatedSection
                };
            });
            
            toast.success('Section updated successfully');
            }
        } catch (error) {
            console.error('Error saving section:', error);
            const message = error.response?.data?.message || 
                          (error.response?.data ? Object.values(error.response.data).flat().join(', ') : null) ||
                          'Failed to save section';
            toast.error(message);
        }
    };

    const initSection = async (sectionData) => {
        const toastId = toast.loading('Initializing section...');
        try {
            const res = await api.post('/admin/sections', {
                test_id: testId,
                title: sectionData.title,
                content: sectionData.content || '',
                type: sectionData.type,
                order: sectionData.order,
                duration_minutes: sectionData.duration_minutes || 10,
                total_marks: sectionData.total_marks || 10
            });
            const newSection = res.data.section;
            setSections(prev => [...prev, newSection]);
            toast.dismiss(toastId);
            return newSection;
        } catch (e) {
            console.error(e);
            toast.error('Failed to initialize section');
            toast.dismiss(toastId);
            return null;
        }
    };

    const handleAudioUpload = async (e, section) => {
        const file = e.target.files[0];
        if (!file) return;

        let targetSection = section;
        if (section.isTemp) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }
            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            targetSection = await initSection({
                title: section.title,
                content: section.type === 'listening' ? 'Listening Section Instructions' : '',
                type: section.type,
                order: section.order,
                duration_minutes: section.type === 'listening' ? 10 : 20,
                total_marks: section.type === 'listening' ? 10 : 13
            });
            if (!targetSection) return;
        }

        const formData = new FormData();
        formData.append('files[]', file);
        formData.append('_method', 'PUT');
        
        // Also send basic section info to ensure validation passes and fields are preserved
        formData.append('title', targetSection.title);
        formData.append('type', targetSection.type);
        formData.append('order', targetSection.order);
        formData.append('duration_minutes', targetSection.duration_minutes || (targetSection.type === 'listening' ? 10 : 20));
        formData.append('total_marks', targetSection.total_marks || (targetSection.type === 'listening' ? 10 : 13));

        const toastId = toast.loading('Uploading audio...');
        try {
            // Remove manual Content-Type header to let the browser set it with correct boundary
            const response = await api.post(`/admin/sections/${targetSection.id}`, formData);

            const updatedSection = {
                ...response.data.section,
                resources: normalizeResources(response.data.section?.resources)
            };
            setSections(prev => prev.map(s => s.id === targetSection.id ? updatedSection : s));
            
            // Sync with active section and form if they match
            if (activeSection?.id === targetSection.id || activeSection?.id === section.id) {
                setActiveSection(updatedSection);
                setSectionForm(prev => ({
                    ...prev,
                    id: updatedSection.id,
                    title: updatedSection.title,
                    content: updatedSection.content,
                    order: updatedSection.order,
                    duration_minutes: updatedSection.duration_minutes,
                    total_marks: updatedSection.total_marks
                }));
            }
            
            toast.success('Audio uploaded successfully', { id: toastId });
        } catch (error) {
            console.error('Upload failed:', error);
            toast.error('Failed to upload audio', { id: toastId });
        }
    };

    const handleSaveQuestion = async () => {
        if (!can('create_questions')) {
            toast.error('Forbidden. Permission "create_questions" required.');
            return;
        }
        if (!activeSection || activeSection.id === 'new') {
            toast.error('Please save the passage first before adding questions');
            return;
        }

        try {
            // Validation
            if (!questionForm.content.trim() && questionForm.type !== 'speaking') {
                toast.error('Question content is required');
                return;
            }

            // Correct answer validation
            const hasCorrectAnswer = Array.isArray(questionForm.correct_answer) 
                ? questionForm.correct_answer.length > 0 
                : (questionForm.correct_answer && questionForm.correct_answer.trim());

            if (!hasCorrectAnswer && questionForm.type !== 'speaking' && questionForm.type !== 'group' && currentView !== 'writing') {
                toast.error('Correct answer is required');
                return;
            }

            // Duplicate options validation
            if (questionForm.type === 'multiple_choice') {
                const filledOptions = questionForm.options.filter(opt => opt.trim() !== '');
                if (filledOptions.length < 2) {
                    toast.error('Please provide at least 2 options');
                    return;
                }
                const uniqueOptions = new Set(filledOptions);
                if (uniqueOptions.size !== filledOptions.length) {
                    toast.error('Duplicate options are not allowed');
                    return;
                }
            }

            if (questionForm.type === 'group' && subQuestions.length === 0) {
                toast.error('Please add at least one sub-question');
                return;
            }

            // Sub-questions validation
            if (questionForm.type === 'group') {
                for (let i = 0; i < subQuestions.length; i++) {
                    const sub = subQuestions[i];
                    if (!sub.content.trim()) {
                        toast.error(`Sub-question ${i + 1} content is required`);
                        return;
                    }
                    const subHasCorrect = Array.isArray(sub.correct_answer) 
                        ? sub.correct_answer.length > 0 
                        : (sub.correct_answer && sub.correct_answer.trim());
                    
                    if (!subHasCorrect) {
                        toast.error(`Correct answer for sub-question ${i + 1} is required`);
                        return;
                    }

                    if (sub.type === 'multiple_choice') {
                        const filledOpts = sub.options.filter(o => o.trim() !== '');
                        if (filledOpts.length < 2) {
                            toast.error(`Sub-question ${i + 1} must have at least 2 options`);
                            return;
                        }
                        if (new Set(filledOpts).size !== filledOpts.length) {
                            toast.error(`Sub-question ${i + 1} has duplicate options`);
                            return;
                        }
                    }
                }
            }

            const formData = new FormData();
            formData.append('section_id', activeSection.id);
            // Default to 'essay' or 'writing_task' if in writing view
            const qType = currentView === 'writing' ? 'essay' : questionForm.type;
            formData.append('type', qType);
            formData.append('content', questionForm.content);

            console.log('Submitting question form:', {
                type: qType,
                content: questionForm.content,
                options: questionForm.options,
                correct_answer: questionForm.correct_answer,
                subQuestions: subQuestions
            });

            // Set marks: use section total_marks for writing tasks (since no input exists), otherwise form value
            if (currentView === 'writing') {
                const defaultMarks = activeSection?.total_marks || (activeSection?.title?.includes('Task 1') ? 3 : 6);
                formData.append('marks', defaultMarks);
            } else {
                formData.append('marks', questionForm.marks);
            }

            // Send array/object fields as JSON strings for consistent handling with multipart/form-data
            formData.append('options', JSON.stringify(questionForm.options || []));
            
            const caValue = Array.isArray(questionForm.correct_answer) 
                ? questionForm.correct_answer 
                : (questionForm.correct_answer ? [questionForm.correct_answer] : []);
            formData.append('correct_answer', JSON.stringify(caValue));

            if (questionForm.explanation) formData.append('explanation', questionForm.explanation);
            formData.append('translations', JSON.stringify(questionForm.translations || {}));

            // Handle Group Questions
            if (qType === 'group') {
                formData.append('sub_questions', JSON.stringify((subQuestions || []).map((sub, index) => {
                    let subOptions = sub.options;
                    if (sub.type === 'true_false') {
                        subOptions = ['True', 'False', 'Not Given'];
                    }
                    
                    const subCaValue = Array.isArray(sub.correct_answer) 
                        ? sub.correct_answer 
                        : (sub.correct_answer ? [sub.correct_answer] : []);
                        
                    return {
                        ...sub,
                        options: subOptions,
                        correct_answer: subCaValue,
                        order: index + 1
                    };
                })));
            }

            // Image Upload
            if (questionImage) {
                formData.append('image', questionImage);
            }

            if (editingQuestion) {
                formData.append('_method', 'PUT'); // Required for Laravel file upload on update
                const response = await api.post(`/admin/questions/${editingQuestion.id}`, formData);

                // Update local state
                setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? response.data.question : q));
                toast.success('Question updated');
            } else {
                const response = await api.post('/admin/questions', formData);

                // Update local state and scroll
                const newQuestion = response.data.question;
                setQuestions(prev => [...prev, newQuestion]);

                // Update section questions count locally
                setSections(prev => prev.map(s =>
                    s.id === activeSection.id
                        ? { ...s, questions_count: (s.questions_count || 0) + (newQuestion.type === 'group' ? (newQuestion.children?.length || 1) : 1) }
                        : s
                ));

                toast.success('Question added');

                // Scroll to bottom to show new question
                setTimeout(() => {
                    const container = document.getElementById('questions-container');
                    if (container) {
                        container.scrollTo({
                            top: container.scrollHeight,
                            behavior: 'smooth'
                        });
                    }
                }, 100);
            }

            resetQuestionForm();
            setQuestionImage(null);
            setEditingQuestion(null);
        } catch (error) {
            console.error('Error saving question:', error);
            if (error.response?.status === 422 && error.response?.data?.errors) {
                setValidationErrors(error.response.data.errors);
                toast.error('Validation failed. Please check the highlighted fields.');
            } else {
                const msg = error.response?.data?.message || Object.values(error.response?.data || {}).flat().join(', ') || 'Failed to save question';
                toast.error(msg);
            }
        }
    };

    const handleDeleteQuestion = async (id) => {
        if (!window.confirm('Are you sure you want to delete this question?')) return;
        try {
            const questionToDelete = questions.find(q => q.id === id);
            await api.delete(`/admin/questions/${id}`);
            setQuestions(prev => prev.filter(q => q.id !== id));

            // Update section questions count locally
            if (activeSection) {
                setSections(prev => prev.map(s =>
                    s.id === activeSection.id
                        ? { ...s, questions_count: Math.max(0, (s.questions_count || 0) - (questionToDelete?.type === 'group' ? (questionToDelete?.children?.length || 1) : 1)) }
                        : s
                ));
            }

            toast.success('Question deleted');
        } catch (error) {
            console.error('Error deleting question:', error);
            toast.error('Failed to delete question');
        }
    };

    // Auto-save question form to localStorage
    useEffect(() => {
        if (!editingQuestion) {
            localStorage.setItem('ielts_draft_question', JSON.stringify(questionForm));
            localStorage.setItem('ielts_draft_subquestions', JSON.stringify(subQuestions));
        }
    }, [questionForm, subQuestions, editingQuestion]);

    // Restore from localStorage on mount
    useEffect(() => {
        const draftQuestion = localStorage.getItem('ielts_draft_question');
        const draftSubQuestions = localStorage.getItem('ielts_draft_subquestions');
        
        if (draftQuestion) {
            try {
                const parsed = JSON.parse(draftQuestion);
                // Only restore if it's not the default empty form
                if (parsed.content || parsed.correct_answer) {
                    setQuestionForm(parsed);
                }
            } catch (e) { console.error('Failed to parse draft question'); }
        }
        
        if (draftSubQuestions) {
            try {
                const parsed = JSON.parse(draftSubQuestions);
                if (parsed.length > 0) {
                    setSubQuestions(parsed);
                }
            } catch (e) { console.error('Failed to parse draft subquestions'); }
        }
    }, []);

    const resetQuestionForm = () => {
        localStorage.removeItem('ielts_draft_question');
        localStorage.removeItem('ielts_draft_subquestions');
        setQuestionForm({
            type: 'multiple_choice',
            content: '',
            options: ['', '', '', ''],
            correct_answer: [],
            marks: 1,
            explanation: ''
        });
        setSubQuestions([]);
        setQuestionImage(null);
        setValidationErrors({});
    };

    // Real-time validation effect
    useEffect(() => {
        const errors = {};
        
        // Content validation
        if (questionForm.content && !questionForm.content.trim() && questionForm.type !== 'speaking') {
            errors.content = 'Question content cannot be empty';
        }

        // Marks validation
        if (questionForm.marks < 0) {
            errors.marks = 'Marks cannot be negative';
        }

        // Options validation for MCQ
        if (questionForm.type === 'multiple_choice') {
            const filledOptions = questionForm.options.filter(opt => opt.trim() !== '');
            if (filledOptions.length > 0 && filledOptions.length < 2) {
                errors.options = 'At least 2 options are required';
            }
            
            // Duplicate options check
            const uniqueOptions = new Set(filledOptions.map(o => o.trim().toLowerCase()));
            if (uniqueOptions.size !== filledOptions.length) {
                errors.options = 'Duplicate options are not allowed';
            }
        }

        // Correct answer validation
        if (questionForm.type !== 'speaking' && questionForm.type !== 'group' && currentView !== 'writing') {
            const hasCorrect = Array.isArray(questionForm.correct_answer) 
                ? questionForm.correct_answer.length > 0 
                : (questionForm.correct_answer && questionForm.correct_answer.toString().trim());
            
            if (questionForm.content && !hasCorrect) {
                errors.correct_answer = 'Please select at least one correct answer';
            }
        }

        // Sub-questions validation for Group
        if (questionForm.type === 'group' && subQuestions.length > 0) {
            subQuestions.forEach((sub, idx) => {
                if (sub.content && !sub.content.trim()) {
                    errors[`sub_${idx}_content`] = `Question ${idx + 1} content is required`;
                }
                
                const subHasCorrect = Array.isArray(sub.correct_answer) 
                    ? sub.correct_answer.length > 0 
                    : (sub.correct_answer && sub.correct_answer.toString().trim());
                
                if (sub.content && !subHasCorrect) {
                    errors[`sub_${idx}_correct_answer`] = `Correct answer for question ${idx + 1} is required`;
                }

                if (sub.type === 'multiple_choice') {
                    const filled = sub.options.filter(o => o.trim() !== '');
                    if (filled.length > 0 && filled.length < 2) {
                        errors[`sub_${idx}_options`] = `Question ${idx + 1} needs at least 2 options`;
                    }
                }
            });
        }

        setValidationErrors(errors);
    }, [questionForm, subQuestions]);

    // Sub-question Helpers
    const handleAddSubQuestion = () => {
        setSubQuestions([
            ...subQuestions,
            {
                type: 'multiple_choice',
                content: '',
                options: ['', '', '', ''],
                correct_answer: [],
                marks: 1
            }
        ]);
    };

    const handleRemoveSubQuestion = (index) => {
        const newSubs = [...subQuestions];
        newSubs.splice(index, 1);
        setSubQuestions(newSubs);
    };

    const handleSubQuestionChange = (index, field, value) => {
        const newSubs = [...subQuestions];
        newSubs[index][field] = value;
        setSubQuestions(newSubs);
    };

    const handleSubQuestionOptionChange = (qIndex, optIndex, value) => {
        const newSubs = [...subQuestions];
        if (!newSubs[qIndex].options) newSubs[qIndex].options = ['', '', '', ''];
        const newOptions = [...(Array.isArray(newSubs[qIndex].options) ? newSubs[qIndex].options : [])];
        newOptions[optIndex] = value;
        newSubs[qIndex].options = newOptions;
        setSubQuestions(newSubs);
    };

    const handleEnterModule = async (type) => {
        setCurrentView(type);

        // For modules with dedicated dashboards (Listening, Reading, Writing, Speaking),
        // we don't want to auto-select a section or create one immediately.
        // The dashboard view handles section management.
        if (['listening', 'reading', 'writing', 'speaking'].includes(type)) {
            setActiveSection(null);
            return;
        }

        // Find first section of this type or create new
        const typeSections = sections.filter(s => s.type === type);

        if (type === 'writing' && typeSections.length === 0) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }

            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            const toastId = toast.loading('Initializing Writing Tasks...');
            try {
                // Auto-create Task 1 and Task 2 using initSection for consistency
                const task1 = await initSection({
                    title: 'Writing Task 1',
                    content: 'Task 1 Instructions',
                    type: 'writing',
                    order: 1,
                    duration_minutes: 20,
                    total_marks: 3
                });
                
                const task2 = await initSection({
                    title: 'Writing Task 2',
                    content: 'Task 2 Instructions',
                    type: 'writing',
                    order: 2,
                    duration_minutes: 40,
                    total_marks: 6
                });

                if (task1 && task2) {
                    setActiveSection(task1);
                    setSectionForm({
                        id: task1.id,
                        title: task1.title,
                        content: task1.content || '',
                        type: task1.type,
                        order: task1.order,
                        duration_minutes: task1.duration_minutes || 20,
                        total_marks: task1.total_marks || 3
                    });
                    toast.success('Writing Tasks Initialized', { id: toastId });
                } else {
                    toast.dismiss(toastId);
                }
            } catch (err) {
                console.error("Failed to init writing tasks", err);
                toast.error('Failed to create default tasks', { id: toastId });
            }
            return;
        }

        if (typeSections.length > 0) {
            const firstSec = typeSections[0];
            setActiveSection(firstSec);
            setSectionForm({
                id: firstSec.id,
                title: firstSec.title,
                content: firstSec.content || '',
                type: firstSec.type,
                order: firstSec.order,
                duration_minutes: firstSec.duration_minutes || (firstSec.type === 'listening' ? 10 : firstSec.type === 'speaking' ? 5 : 20),
            total_marks: firstSec.total_marks || (firstSec.type === 'listening' ? 10 : firstSec.type === 'speaking' ? 10 : 13)
            });
        } else {
            // Setup new placeholder
            const newSec = { 
                id: 'new', 
                title: `${type.charAt(0).toUpperCase() + type.slice(1)} Section 1`, 
                content: '', 
                type: type,
                order: 1,
                duration_minutes: type === 'listening' ? 10 : 20,
                total_marks: type === 'listening' ? 10 : 13
            };
            // Don't add to sections array yet until saved
            setActiveSection(newSec);
            setSectionForm(newSec);
        }
    };

    // Writing Task Helpers
    const handleOpenWritingTask = (section) => {
        setActiveSection(section);
        setSectionForm({
            id: section.id,
            title: section.title,
            content: section.content || '',
            type: section.type,
            order: section.order,
            duration_minutes: section.duration_minutes || (section.title?.includes('Task 1') ? 20 : 40),
            total_marks: section.total_marks || (section.title?.includes('Task 1') ? 3 : 6)
        });
        setShowWritingModal(true);
        // Questions will be fetched by existing useEffect dependent on activeSection
    };

    const handleInitWritingTask = async (taskName, order) => {
        // Find existing task by title OR order
        const existingTask = sections.find(s => s.type === 'writing' && (s.title.includes(taskName) || s.order === order));

        if (existingTask) {
            handleOpenWritingTask(existingTask);
        } else {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }

            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            // Use initSection for consistent creation
            const newSection = await initSection({
                title: `Writing ${taskName}`,
                content: `${taskName} Instructions`,
                type: 'writing',
                order: order,
                duration_minutes: taskName.includes('Task 1') ? 20 : 40,
                total_marks: taskName.includes('Task 1') ? 3 : 6
            });

            if (newSection) {
                toast.success(`${taskName} initialized`);
                // Open the newly created section immediately
                handleOpenWritingTask(newSection);
            }
        }
    };

    // Populate form when questions load in writing modal
    useEffect(() => {
        if (showWritingModal && !loadingQuestions) {
            const parseCorrectAnswer = (ca, type) => {
                if (Array.isArray(ca)) return ca;
                if (typeof ca === 'string' && (type === 'multiple_choice' || type === 'true_false')) {
                    return ca.split(',').map(s => s.trim());
                }
                return ca ? [ca] : [];
            };

            if (questions.length > 0) {
                const q = questions[0];
                setEditingQuestion(q);
                setQuestionForm({
                    ...q,
                    correct_answer: parseCorrectAnswer(q.correct_answer, q.type),
                    options: typeof q.options === 'string' ? JSON.parse(q.options || '[]') : q.options || ['', '', '', '']
                });
            } else {
                setEditingQuestion(null);
                resetQuestionForm();
                // Ensure type is essay/writing for new question
                setQuestionForm(prev => ({ ...prev, type: 'essay' }));
            }
        }
    }, [questions, showWritingModal, loadingQuestions]);

    const renderWritingView = () => {
        const writingSections = sections.filter(s => s.type === 'writing').sort((a, b) => a.order - b.order);

        const tasks = [
            {
                id: 1,
                title: 'Task 1: Visual Description',
                description: 'Minimum 150 words • 20 minutes',
                icon: '📊',
                accent: 'amber',
                tip: 'Students describe a graph, table, chart, or diagram.'
            },
            {
                id: 2,
                title: 'Task 2: Essay Writing',
                description: 'Minimum 250 words • 40 minutes',
                icon: '📝',
                accent: 'amber',
                tip: 'Students write an essay in response to a point of view, argument or problem.'
            }
        ];

        return (
            <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`max-w-5xl mx-auto p-4 md:p-8 font-sans ${isDarkMode ? 'text-white' : ''}`}
            >
                <div className="mb-6 md:mb-10">
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 mb-2 text-center sm:text-left">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-amber-500 rounded-2xl md:rounded-3xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
                            <PenTool size={24} className="md:w-8 md:h-8" />
                        </div>
                        <div>
                            <h2 className={`text-2xl sm:text-3xl md:text-5xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Writing Module</h2>
                            <p className={`text-sm md:text-base font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>2 Tasks • 60 minutes Total</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 md:gap-8">
                    {tasks.map((task) => {
                        const existingSection = writingSections.find(s => s.order === task.id || s.title.includes(`Task ${task.id}`));
                        const isSet = !!existingSection;

                        return (
                            <motion.div
                                key={task.id}
                                whileHover={{ y: -5 }}
                                className={`relative group rounded-[24px] md:rounded-[32px] border p-6 md:p-8 transition-all ${
                                    isDarkMode 
                                    ? 'bg-slate-900/50 border-slate-800 hover:border-amber-500/50 shadow-2xl' 
                                    : 'bg-white border-slate-100 hover:border-amber-200 shadow-xl shadow-indigo-100/10'
                                }`}
                            >
                                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4 md:mb-6">
                                    <div className="text-2xl sm:text-3xl md:text-4xl">{task.icon}</div>
                                    <span className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[7px] sm:text-[8px] md:text-[10px] font-black uppercase tracking-widest border shrink-0 ${
                                        isSet 
                                        ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-100')
                                        : (isDarkMode ? 'bg-slate-800 text-slate-500 border-slate-700' : 'bg-slate-50 text-slate-400 border-slate-100')
                                    }`}>
                                        {isSet ? 'Configured' : 'Not Set'}
                                    </span>
                                </div>

                                <div className="mb-4 md:mb-8">
                                    <h3 className={`text-sm sm:text-base md:text-xl font-black mb-1 md:mb-2 tracking-tight line-clamp-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        {task.title}
                                    </h3>
                                    <p className={`text-[9px] sm:text-xs md:text-sm font-medium mb-3 md:mb-4 line-clamp-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {task.description}
                                    </p>
                                    <div className={`p-2 sm:p-3 md:p-4 rounded-xl md:rounded-2xl text-[8px] sm:text-[10px] md:text-xs font-medium leading-relaxed border ${
                                        isDarkMode ? 'bg-slate-800/50 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'
                                    }`}>
                                        <span className="font-bold text-amber-500 block mb-0.5 md:mb-1 uppercase tracking-tighter sm:tracking-normal">PRO TIP</span>
                                        <p className="line-clamp-2 sm:line-clamp-none">{task.tip}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleInitWritingTask(`Task ${task.id}`, task.id)}
                                    className={`w-full py-3 sm:py-4 rounded-xl md:rounded-2xl font-black text-[9px] sm:text-xs md:text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 md:gap-3 ${
                                        isSet
                                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20'
                                        : (isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700' : 'bg-slate-900 hover:bg-slate-800 text-white shadow-lg')
                                    } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    disabled={!can('create_questions')}
                                >
                                    {isSet ? <Edit size={14} className="sm:w-[18px]" /> : <Plus size={14} className="sm:w-[18px]" />}
                                    <span className="truncate">{isSet ? 'Edit Content' : 'Setup Now'}</span>
                                </button>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Writing Task Modal */}
                <AnimatePresence>
                    {showWritingModal && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowWritingModal(false)}
                                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className={`relative rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden border ${
                                    isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
                                }`}
                            >
                                <div className={`px-10 py-8 border-b flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                                    <div>
                                        <h3 className={`text-2xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                            {activeSection?.title || 'Set Writing Task'}
                                        </h3>
                                        <p className="text-sm font-medium text-amber-500 uppercase tracking-widest">Question Editor</p>
                                    </div>
                                    <button 
                                        onClick={() => setShowWritingModal(false)} 
                                        className={`p-3 rounded-2xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-50 text-slate-400 hover:text-slate-900'}`}
                                    >
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                    {/* Task 1 Specific Fields */}
                                    {activeSection?.title?.includes('Task 1') && (
                                        <div className="space-y-6">
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase tracking-[0.2em] mb-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Visual Information Type</label>
                                                <div className="relative">
                                                    <select
                                                        value={questionForm.options?.[0] || ''}
                                                        onChange={(e) => {
                                                            const newOpts = [...(questionForm.options || [])];
                                                            newOpts[0] = e.target.value;
                                                            setQuestionForm({ ...questionForm, options: newOpts });
                                                        }}
                                                        className={`w-full px-6 py-4 border rounded-2xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none font-bold appearance-none cursor-pointer transition-all ${isDarkMode
                                                            ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                                                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                                                            }`}
                                                    >
                                                        <option value="">Select Category...</option>
                                                        <option value="Bar Chart">📊 Bar Chart</option>
                                                        <option value="Line Graph">📈 Line Graph</option>
                                                        <option value="Pie Chart">🥧 Pie Chart</option>
                                                        <option value="Table">📋 Table</option>
                                                        <option value="Diagram/Process">🔄 Diagram/Process</option>
                                                        <option value="Map">🗺️ Map</option>
                                                        <option value="Combination">🔀 Combination</option>
                                                    </select>
                                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                        <ChevronDown size={20} />
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className={`block text-[10px] font-black uppercase tracking-[0.2em] mb-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Visual Material (Image)</label>
                                                <div className={`relative group rounded-2xl border-2 border-dashed transition-all p-8 flex flex-col items-center justify-center gap-4 ${
                                                    isDarkMode ? 'bg-slate-800/50 border-slate-700 hover:border-amber-500/50' : 'bg-slate-50 border-slate-200 hover:border-amber-500/50'
                                                }`}>
                                                    <UploadCloud size={40} className="text-amber-500 opacity-50" />
                                                    <div className="text-center">
                                                        <p className={`text-sm font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                            {questionImage ? questionImage.name : 'Choose an image file'}
                                                        </p>
                                                        <p className="text-xs font-medium text-slate-500">PNG, JPG or SVG up to 5MB</p>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => setQuestionImage(e.target.files[0])}
                                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                                    />
                                                </div>
                                                {editingQuestion && editingQuestion.media_url && !questionImage && (
                                                    <div className="mt-4 flex items-center gap-2">
                                                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200">
                                                            <img src={editingQuestion.media_url} alt="Current" className="w-full h-full object-cover" />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-400">Current visual active</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <label className={`block text-[10px] font-black uppercase tracking-[0.2em] mb-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Question Prompt / Instructions</label>
                                        <textarea
                                            value={questionForm.content}
                                            onChange={(e) => setQuestionForm({ ...questionForm, content: e.target.value })}
                                            className={`w-full px-6 py-5 border rounded-[32px] focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none min-h-[200px] resize-none font-medium leading-relaxed transition-all ${isDarkMode
                                                ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-600 shadow-inner'
                                                : 'bg-slate-50 border-slate-200 text-slate-700 placeholder-slate-400 shadow-inner'
                                                }`}
                                            placeholder="Write the exact instructions for the student..."
                                        />
                                    </div>

                                    <div className={`rounded-3xl p-6 flex gap-4 border ${
                                        isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100 shadow-sm'
                                    }`}>
                                        <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center flex-shrink-0">
                                            <AlertCircle size={20} />
                                        </div>
                                        <div>
                                            <p className={`text-xs font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-amber-500' : 'text-amber-700'}`}>Standard Timing</p>
                                            <p className={`text-sm font-medium leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                                For {activeSection?.title}, students are advised to spend exactly <span className="font-bold text-amber-500">{activeSection?.title?.includes('Task 1') ? '20' : '40'} minutes</span> on this task.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className={`px-10 py-8 flex items-center justify-between border-t ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-50'}`}>
                                    <button
                                        onClick={() => setShowWritingModal(false)}
                                        className={`px-8 py-4 font-black text-xs uppercase tracking-widest rounded-2xl transition-all ${isDarkMode
                                            ? 'text-slate-400 hover:text-white'
                                            : 'text-slate-500 hover:text-slate-900'
                                            }`}
                                    >
                                        Discard Changes
                                    </button>
                                    <button
                                        onClick={async () => {
                                            const tid = toast.loading('Saving task data...');
                                            await handleSaveQuestion();
                                            toast.dismiss(tid);
                                            setShowWritingModal(false);
                                        }}
                                        className="px-10 py-4 bg-amber-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/20"
                                    >
                                        Save & Apply Task
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </motion.div>
        );
    };

    const handleOpenListeningModal = async (section) => {
        let targetSection = section;
        if (section.isTemp) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }
            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            targetSection = await initSection({
                title: section.title,
                content: 'Listening Section Instructions',
                type: 'listening',
                order: section.order,
                duration_minutes: 10,
                total_marks: 10
            });
            if (!targetSection) return;
        }

        setActiveSection(targetSection);
        setSectionForm({
            id: targetSection.id,
            title: targetSection.title,
            content: targetSection.content || '',
            type: targetSection.type,
            order: targetSection.order,
            duration_minutes: targetSection.duration_minutes || 10,
            total_marks: targetSection.total_marks || 10
        });
        setShowQuestionModal(true);
        // Reset form
        setQuestionForm({
            type: 'multiple_choice',
            content: '',
            options: ['', '', '', ''],
            correct_answer: '',
            marks: 1,
            explanation: ''
        });
        setSubQuestions([]);
        setQuestionImage(null);
        setEditingQuestion(null);
    };

    const renderSectionEditModal = () => {
        return (
            <AnimatePresence>
                {showSectionEditModal && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSectionEditModal(false)}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            {/* Modal Header */}
                            <div className={`px-10 py-8 border-b flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-xs font-black uppercase tracking-widest text-indigo-500">Settings</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-400" />
                                        <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            Edit {sectionEditForm.type === 'reading' ? 'Passage' : 'Part'}
                                        </span>
                                    </div>
                                    <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        Section Configuration
                                    </h3>
                                </div>
                                <button 
                                    onClick={() => setShowSectionEditModal(false)} 
                                    className={`p-4 rounded-2xl transition-all ${
                                        isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-50 text-slate-500'
                                    }`}
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                            Section Title
                                        </label>
                                        <input
                                            type="text"
                                            value={sectionEditForm.title}
                                            onChange={(e) => setSectionEditForm({ ...sectionEditForm, title: e.target.value })}
                                            className={`w-full px-6 py-4 rounded-2xl border text-sm font-black outline-none transition-all ${
                                                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white'
                                            }`}
                                            placeholder="e.g. Passage 1: The History of Tea"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                Duration (Minutes)
                                            </label>
                                            <div className="relative">
                                                <Clock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    type="number"
                                                    value={sectionEditForm.duration_minutes}
                                                    onChange={(e) => setSectionEditForm({ ...sectionEditForm, duration_minutes: parseInt(e.target.value) })}
                                                    className={`w-full pl-14 pr-6 py-4 rounded-2xl border text-sm font-black outline-none transition-all ${
                                                        isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                Total Marks
                                            </label>
                                            <div className="relative">
                                                <Award className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    type="number"
                                                    value={sectionEditForm.total_marks}
                                                    onChange={(e) => setSectionEditForm({ ...sectionEditForm, total_marks: parseInt(e.target.value) })}
                                                    className={`w-full pl-14 pr-6 py-4 rounded-2xl border text-sm font-black outline-none transition-all ${
                                                        isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                            Instructions / Content
                                        </label>
                                        <textarea
                                            value={sectionEditForm.content}
                                            onChange={(e) => setSectionEditForm({ ...sectionEditForm, content: e.target.value })}
                                            className={`w-full px-6 py-4 rounded-2xl border min-h-[150px] text-sm font-medium outline-none transition-all ${
                                                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white'
                                            }`}
                                            placeholder="Enter instructions or passage text..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className={`px-10 py-8 border-t flex justify-end gap-4 ${
                                isDarkMode ? 'border-slate-800 bg-slate-800/50' : 'border-slate-100 bg-slate-50'
                            }`}>
                                <button
                                    onClick={() => setShowSectionEditModal(false)}
                                    className={`px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                                        isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                                    }`}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateSection}
                                    className="px-8 py-4 bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20 flex items-center gap-3"
                                >
                                    <Save size={18} />
                                    Save Changes
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    const handleEnterListeningEditor = async (section) => {
        let targetSection = section;
        if (section.isTemp) {
            targetSection = await initSection({
                title: section.title,
                content: 'Listening Section Instructions',
                type: 'listening',
                order: section.order,
                duration_minutes: 10,
                total_marks: 10
            });
            if (!targetSection) return;
        }

        setActiveSection(targetSection);
        setSectionForm({
            id: targetSection.id,
            title: targetSection.title,
            content: targetSection.content || '',
            type: targetSection.type,
            order: targetSection.order,
            duration_minutes: targetSection.duration_minutes || 10,
            total_marks: targetSection.total_marks || 10
        });
        setEditingQuestion(null);
        resetQuestionForm();
        setCurrentView('listening_editor');
    };

    const renderListeningView = () => {
        const listeningSections = sections.filter(s => s.type === 'listening').sort((a, b) => a.order - b.order);

        const displaySections = [1, 2, 3, 4].map(order => {
            const existing = listeningSections.find(s => s.order === order);
            return existing || { id: `temp-${order}`, order, title: `Section ${order}`, type: 'listening', isTemp: true };
        });

        const sectionDescriptions = [
            'Conversation between two people in an everyday social context.',
            'Monologue on a social topic, e.g., a speech about local facilities.',
            'Conversation between up to four people in an educational or training context.',
            'Monologue on an academic subject, e.g., a university lecture.'
        ];

        return (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`max-w-7xl mx-auto p-4 md:p-10 font-sans ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}
            >
                {/* Header Section */}
                <div className="mb-8 md:mb-14">
                        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8">
                            <div className="space-y-4 md:space-y-6">
                                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 md:gap-6 text-center sm:text-left">
                                    <motion.div 
                                        initial={{ scale: 0.8, rotate: -10 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        className="w-16 h-16 md:w-20 md:h-20 rounded-[24px] md:rounded-[32px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl md:text-4xl shadow-2xl shadow-indigo-500/20 shrink-0"
                                    >
                                        🎧
                                    </motion.div>
                                    <div>
                                        <h2 className={`text-2xl sm:text-3xl md:text-5xl font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                            Listening <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">Module</span>
                                        </h2>
                                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 md:gap-4 mt-2 sm:mt-3">
                                            <div className="flex -space-x-2">
                                                {[1,2,3,4].map(i => (
                                                    <div key={i} className={`w-6 h-6 md:w-8 md:h-8 rounded-full border-2 ${isDarkMode ? 'border-slate-900 bg-slate-800 text-slate-400' : 'border-white bg-slate-100 text-slate-600'} flex items-center justify-center text-[8px] md:text-[10px] font-black`}>
                                                        {i}
                                                    </div>
                                                ))}
                                            </div>
                                            <span className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest ${
                                                isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
                                            }`}>
                                                4 Parts
                                            </span>
                                            <span className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest ${
                                                isDarkMode ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                40 Qs
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`p-4 md:p-6 rounded-[24px] md:rounded-[32px] border backdrop-blur-sm ${
                                isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'
                            }`}>
                                <div className="flex items-center gap-3 md:gap-4">
                                    <div className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-amber-500 text-white shadow-lg shadow-amber-500/20 shrink-0">
                                        <AlertCircle size={16} md:size={18} />
                                    </div>
                                    <div>
                                        <p className={`text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-0.5 md:mb-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                            Quality Assurance
                                        </p>
                                        <p className={`text-[10px] md:text-sm font-bold leading-relaxed max-w-[180px] sm:max-w-[240px] md:max-w-[280px] ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                            Check audio clarity and verify all questions before publishing.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                </div>

                {/* Section Cards Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-6 md:gap-8">
                    {displaySections.map((section, idx) => {
                        const hasAudio = section.resources && (Array.isArray(section.resources) ? section.resources.length > 0 : section.resources);
                        const qCount = section.questions_count || 0;
                        
                        return (
                            <motion.div 
                                key={section.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                className={`relative group rounded-[32px] border p-6 md:p-8 transition-all ${
                                    isDarkMode 
                                    ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/60 shadow-2xl' 
                                    : 'bg-white border-slate-100 hover:border-indigo-200 shadow-xl shadow-slate-200/40'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-6 md:mb-8">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
                                                Part 0{section.order}
                                            </span>
                                            {hasAudio && (
                                                <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    <span className="text-[7px] font-black uppercase tracking-widest text-emerald-500">Live Audio</span>
                                                </div>
                                            )}
                                        </div>
                                        <h3 className={`text-xl sm:text-2xl md:text-3xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'} truncate max-w-[150px] sm:max-w-[200px] md:max-w-none`} title={section.order === 1 ? 'Social Dialogue' : section.order === 2 ? 'Social Monologue' : section.order === 3 ? 'Educational Context' : 'Academic Lecture'}>
                                            {section.order === 1 ? 'Social Dialogue' :
                                             section.order === 2 ? 'Social Monologue' :
                                             section.order === 3 ? 'Educational Context' :
                                             'Academic Lecture'}
                                        </h3>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center transition-all ${
                                            qCount > 0 
                                            ? (isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600')
                                            : (isDarkMode ? 'bg-slate-800 text-slate-600' : 'bg-slate-50 text-slate-300')
                                        }`}>
                                            {section.order === 1 ? <Volume2 size={22} /> :
                                             section.order === 2 ? <Mic size={22} /> :
                                             section.order === 3 ? <Headphones size={22} /> :
                                             <Volume2 size={22} />}
                                        </div>
                                    </div>
                                </div>

                                <p className={`text-sm md:text-base leading-relaxed mb-6 md:mb-8 font-medium line-clamp-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {sectionDescriptions[idx]}
                                </p>

                                {/* Audio Status & Upload */}
                                <div className={`mb-6 md:mb-8 p-5 md:p-6 rounded-2xl md:rounded-[24px] border transition-all ${
                                    isDarkMode 
                                    ? (hasAudio ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-slate-800/30 border-slate-700/50')
                                    : (hasAudio ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50/50 border-slate-100')
                                }`}>
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 md:gap-6">
                                        <div className="flex items-center gap-3 md:gap-4 self-start sm:self-center">
                                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center transition-all ${
                                                hasAudio 
                                                ? (isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white text-emerald-600 shadow-sm')
                                                : (isDarkMode ? 'bg-slate-700 text-slate-500' : 'bg-white text-slate-300 shadow-sm')
                                            }`}>
                                                {hasAudio ? <Volume2 size={18} /> : <Volume2 size={18} className="opacity-40" />}
                                            </div>
                                            <div>
                                                <p className={`text-[9px] font-black uppercase tracking-widest mb-0.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                    Recording File
                                                </p>
                                                <p className={`text-xs md:text-sm font-black ${hasAudio ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-700') : (isDarkMode ? 'text-slate-400' : 'text-slate-500')}`}>
                                                    {hasAudio ? 'Ready to play' : 'No audio source'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
                                            <input
                                                id={`audio-upload-${section.id}`}
                                                type="file"
                                                accept="audio/*"
                                                className="hidden"
                                                onChange={(e) => handleAudioUpload(e, section)}
                                            />
                                            <label
                                                htmlFor={`audio-upload-${section.id}`}
                                                className={`group/btn w-full sm:w-auto cursor-pointer px-4 sm:px-6 md:px-8 py-3.5 md:py-4 rounded-xl md:rounded-2xl text-[10px] sm:text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 md:gap-3 transition-all shrink-0 ${
                                                    isDarkMode 
                                                        ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-xl shadow-indigo-500/20' 
                                                        : 'bg-white text-indigo-600 hover:bg-indigo-50 shadow-xl shadow-indigo-100/50 border border-indigo-100'
                                                }`}
                                            >
                                                <UploadCloud size={16} className="group-hover/btn:-translate-y-1 transition-transform" />
                                                {hasAudio ? 'Replace' : 'Upload Audio'}
                                            </label>

                                            {hasAudio && (
                                                <div className="flex items-center gap-3 bg-emerald-500/10 text-emerald-500 px-4 py-3 md:py-3.5 rounded-xl border border-emerald-500/20 w-full sm:w-auto justify-center sm:justify-start shrink-0">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    <span className="text-[8px] font-black uppercase tracking-widest">Live Audio</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-2 gap-3 md:gap-5 mb-3">
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleOpenListeningModal(section)}
                                        className={`flex items-center justify-center gap-2 md:gap-3 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[9px] uppercase tracking-widest transition-all ${
                                            isDarkMode
                                            ? 'bg-slate-800 text-white hover:bg-slate-700 border border-slate-700 shadow-lg'
                                            : 'bg-slate-900 text-white hover:bg-slate-800 shadow-2xl shadow-slate-900/20'
                                        } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!can('create_questions')}
                                    >
                                        <Plus size={16} className="text-indigo-400" /> New
                                    </motion.button>

                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setActiveSection(section);
                                            setBulkStep('config');
                                            setShowBulkModal(true);
                                        }}
                                        className={`flex items-center justify-center gap-2 md:gap-3 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[9px] uppercase tracking-widest transition-all ${
                                            isDarkMode
                                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
                                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 shadow-xl shadow-indigo-100/10'
                                        } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!can('create_questions')}
                                    >
                                        <Layers size={16} /> Bulk Add
                                    </motion.button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:gap-5 mb-3">
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleEnterListeningEditor(section)}
                                        className={`flex items-center justify-center gap-2 md:gap-3 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[9px] uppercase tracking-widest transition-all ${
                                            isDarkMode 
                                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20' 
                                                : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 shadow-xl shadow-indigo-100/10'
                                        }`}
                                    >
                                        <FileText size={16} /> Manage Questions ({qCount})
                                    </motion.button>
                                </div>

                                {!section.isTemp && (
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleOpenSectionEdit(section)}
                                        className={`w-full flex items-center justify-center gap-2 md:gap-3 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[9px] uppercase tracking-widest transition-all ${
                                            isDarkMode
                                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20'
                                            : 'bg-amber-50 text-amber-600 border border-amber-100 hover:bg-amber-100 shadow-xl shadow-amber-100/10'
                                        }`}
                                    >
                                        <Edit size={16} /> Edit Section
                                    </motion.button>
                                )}

                                {/* Pro Tip Tooltip-like section */}
                                <div className={`mt-6 md:mt-8 pt-6 md:pt-8 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                                    <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
                                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                                            <AlertCircle size={12} className="text-amber-500" />
                                        </div>
                                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-500">Design Strategy</p>
                                    </div>
                                    <p className={`text-[10px] md:text-xs font-bold leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                                        {section.order === 1 ? 'Focus on names, numbers, and dates. Ensure distractors are included in the dialogue.' :
                                         section.order === 2 ? 'Use clear signposting words to help students follow the monologue structure.' :
                                         section.order === 3 ? 'Ensure speakers have distinct voices for easier identification in complex conversations.' :
                                         'Avoid overly complex academic jargon; focus on the main arguments and supporting evidence.'}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Footer Status */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className={`mt-14 p-8 rounded-[40px] border text-center ${
                        isDarkMode ? 'bg-slate-900/30 border-slate-800/50' : 'bg-slate-50 border-slate-100'
                    }`}
                >
                    <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Total Test Progress: <span className="text-indigo-500">{sections.length} Sections Configured</span>
                    </p>
                </motion.div>
            </motion.div>
        );
    };

    const getValidationError = (q) => {
        if (!q.content || !q.content.trim()) return "Question content is required";
        
        // Correct Answer Validation
        const hasCorrectAnswer = Array.isArray(q.correct_answer) 
            ? q.correct_answer.length > 0 
            : (q.correct_answer && String(q.correct_answer).trim());

        if (q.type !== 'speaking' && q.type !== 'writing' && q.type !== 'essay' && !hasCorrectAnswer) return "Correct answer is required";
        
        if (q.type === 'multiple_choice' || q.type === 'mcq') {
            if (!q.options || q.options.length < 2) return "At least 2 options are required";
            if (q.options.length > 8) return "Maximum 8 options allowed";
            if (q.options.some(opt => !opt || !opt.trim())) return "All options must be filled";
            
            // Duplicate options check
            const uniqueOptions = new Set((q.options || []).map(opt => opt.trim()));
            if (uniqueOptions.size !== (q.options || []).length) return "Duplicate options are not allowed";

            // Correct answer validation for MCQ
            const options = (q.options || []).map(opt => opt.trim());
            if (Array.isArray(q.correct_answer)) {
                const invalidAnswers = q.correct_answer.filter(ans => !options.includes(ans.trim()));
                if (invalidAnswers.length > 0) return "All correct answers must match one of the options";
            } else {
                if (!options.includes(q.correct_answer.trim())) return "Correct answer must match one of the options";
            }
        }
        return null;
    };

    const handleSaveBulkQuestion = async (idx) => {
        if (!activeSection || activeSection.id === 'new') {
            toast.error('Please save the passage/section first before adding questions');
            return;
        }

        const q = bulkQuestions[idx];
        if (q.isSaved) return;

        const error = getValidationError(q);
        if (error) {
            toast.error(`Question ${idx + 1}: ${error}`);
            return;
        }

        const tid = toast.loading(`Saving question ${idx + 1}...`);
        try {
            const formData = new FormData();
            formData.append('section_id', activeSection.id);
            formData.append('type', q.type);
            formData.append('content', q.content);
            formData.append('marks', q.marks);
            formData.append('correct_answer', q.correct_answer);
            
            if (q.type === 'multiple_choice' && q.options) {
                q.options.forEach((opt, oIdx) => {
                    formData.append(`options[${oIdx}]`, opt);
                });
            }

            const response = await api.post('/admin/questions', formData);
            const newQuestion = response.data.question;
            
            setQuestions(prev => [...prev, newQuestion]);
            setSections(prev => prev.map(s =>
                s.id === activeSection.id
                    ? { ...s, questions_count: (s.questions_count || 0) + 1 }
                    : s
            ));
            
            // Mark as saved locally
            setBulkQuestions(prev => {
                const updated = [...prev];
                updated[idx].isSaved = true;
                return updated;
            });
            
            toast.success(`Question ${idx + 1} saved`, { id: tid });
        } catch (e) {
            console.error(e);
            toast.error(`Failed to save question ${idx + 1}`, { id: tid });
        }
    };

    const handleBulkSave = async () => {
        if (!activeSection || activeSection.id === 'new') {
            toast.error('Please save the passage/section first before adding questions');
            return;
        }

        const unsavedQuestions = bulkQuestions.filter(q => !q.isSaved);
        if (unsavedQuestions.length === 0) return;

        // Validate all first
        const validationErrors = unsavedQuestions
            .map((q, idx) => {
                const error = getValidationError(q);
                return error ? `Question ${idx + 1}: ${error}` : null;
            })
            .filter(Boolean);

        if (validationErrors.length > 0) {
            toast.error(validationErrors[0]);
            return;
        }

        const tid = toast.loading(`Saving ${unsavedQuestions.length} questions...`);

        try {
            const response = await api.post('/admin/questions/bulk', {
                section_id: activeSection.id,
                questions: (unsavedQuestions || []).map(q => ({
                    type: q.type,
                    content: q.content,
                    marks: q.marks,
                    options: q.options || [],
                    correct_answer: q.correct_answer
                }))
            });

            const newQuestions = response.data.questions;
            
            setQuestions(prev => [...prev, ...newQuestions]);
            setSections(prev => (prev || []).map(s =>
                s.id === activeSection.id
                    ? { ...s, questions_count: (s.questions_count || 0) + newQuestions.length }
                    : s
            ));
            
            // Mark all as saved locally
            setBulkQuestions(prev => (prev || []).map(q => ({ ...q, isSaved: true })));
            
            // Clear draft
            localStorage.removeItem(`bulk_draft_${activeSection?.id || 'default'}`);
            
            toast.dismiss(tid);
            toast.success(`Successfully added ${newQuestions.length} questions`);
            setShowBulkModal(false);
        } catch (error) {
            toast.dismiss(tid);
            console.error(error);
            const message = error.response?.data?.message || 'Bulk save failed. Please check your data and try again.';
            toast.error(message);
        }
    };

    const handleBulkUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target.result;
            let importedQuestions = [];

            try {
                if (file.name.endsWith('.csv')) {
                    Papa.parse(data, {
                        header: true,
                        skipEmptyLines: true,
                        complete: (results) => {
                            importedQuestions = results.data.map(row => {
                                const type = row.type || bulkType;
                                let options = [];
                                if (row.options) {
                                    options = String(row.options).split('|').map(o => o.trim());
                                } else if (type === 'multiple_choice' || type === 'mcq') {
                                    options = ['', '', '', ''];
                                }
                                
                                // Parse correct_answer: handle comma or pipe separated multiple answers
                                let correct_answer = row.correct_answer || row.answer || '';
                                if (typeof correct_answer === 'string' && (correct_answer.includes('|') || correct_answer.includes(','))) {
                                    const separator = correct_answer.includes('|') ? '|' : ',';
                                    correct_answer = correct_answer.split(separator).map(a => a.trim());
                                } else if (typeof correct_answer === 'string') {
                                    correct_answer = correct_answer.trim();
                                }
                                
                                return {
                                    type,
                                    content: row.content || row.question || '',
                                    options,
                                    correct_answer,
                                    marks: row.marks || 1,
                                    isSaved: false
                                };
                            }).filter(q => q.content);
                            
                            if (importedQuestions.length > 0) {
                                setBulkQuestions(importedQuestions);
                                setBulkStep('fields');
                                toast.success(`Successfully imported ${importedQuestions.length} questions`);
                            } else {
                                toast.error('No valid questions found in file');
                            }
                        },
                        error: () => {
                            toast.error('Failed to parse CSV file');
                        }
                    });
                } else {
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const json = XLSX.utils.sheet_to_json(worksheet);

                    importedQuestions = json.map(row => {
                        const type = row.type || bulkType;
                        let options = [];
                        if (row.options) {
                            options = String(row.options).split('|').map(o => o.trim());
                        } else if (type === 'multiple_choice' || type === 'mcq') {
                            options = ['', '', '', ''];
                        }

                        // Parse correct_answer: handle comma or pipe separated multiple answers
                        let correct_answer = row.correct_answer || row.answer || '';
                        if (typeof correct_answer === 'string' && (correct_answer.includes('|') || correct_answer.includes(','))) {
                            const separator = correct_answer.includes('|') ? '|' : ',';
                            correct_answer = correct_answer.split(separator).map(a => a.trim());
                        } else if (typeof correct_answer === 'string') {
                            correct_answer = String(correct_answer).trim();
                        }

                        return {
                            type,
                            content: row.content || row.question || '',
                            options,
                            correct_answer,
                            marks: row.marks || 1,
                            isSaved: false
                        };
                    }).filter(q => q.content);

                    if (importedQuestions.length > 0) {
                        setBulkQuestions(importedQuestions);
                        setBulkStep('fields');
                        toast.success(`Successfully imported ${importedQuestions.length} questions`);
                    } else {
                        toast.error('No valid questions found in file');
                    }
                }
            } catch (err) {
                console.error(err);
                toast.error('Failed to read file');
            }
        };

        if (file.name.endsWith('.csv')) {
            reader.readAsText(file);
        } else {
            reader.readAsArrayBuffer(file);
        }
    };

    // Fetch bank tests when modal opens
    useEffect(() => {
        if (showQuestionBankModal) {
            const fetchBankTests = async () => {
                try {
                    const response = await api.get('/admin/tests');
                    setBankTests(response.data);
                } catch (error) {
                    console.error('Error fetching bank tests:', error);
                }
            };
            fetchBankTests();
        }
    }, [showQuestionBankModal]);

    // Fetch bank sections when a test is selected
    useEffect(() => {
        if (selectedBankTest) {
            const fetchBankSections = async () => {
                try {
                    const response = await api.get(`/admin/sections?test_id=${selectedBankTest}`);
                    setBankSections(response.data);
                    setSelectedBankSection('');
                    setBankQuestions([]);
                } catch (error) {
                    console.error('Error fetching bank sections:', error);
                }
            };
            fetchBankSections();
        }
    }, [selectedBankTest]);

    // Fetch bank questions when a section is selected
    useEffect(() => {
        if (selectedBankSection) {
            const fetchBankQuestions = async () => {
                try {
                    const response = await api.get(`/admin/questions?section_id=${selectedBankSection}`);
                    const qData = response.data.data && Array.isArray(response.data.data) 
                        ? response.data.data 
                        : (Array.isArray(response.data) ? response.data : []);
                    setBankQuestions(qData);
                } catch (error) {
                    console.error('Error fetching bank questions:', error);
                }
            };
            fetchBankQuestions();
        }
    }, [selectedBankSection]);

    const handleImportFromBank = async () => {
        if (!activeSection || activeSection.id === 'new') {
            toast.error('Please save the section first');
            return;
        }

        if (selectedBankQuestionIds.length === 0) {
            toast.error('Please select at least one question');
            return;
        }

        const tid = toast.loading('Importing questions...');
        try {
            await api.post('/admin/questions/import', {
                section_id: activeSection.id,
                question_ids: selectedBankQuestionIds
            });
            
            // Refresh questions
            const response = await api.get(`/admin/questions?section_id=${activeSection.id}&per_page=100`);
            const questionData = response.data.data && Array.isArray(response.data.data) 
                ? response.data.data 
                : (Array.isArray(response.data) ? response.data : []);
            setQuestions(questionData);
            
            toast.success('Questions imported successfully', { id: tid });
            setShowQuestionBankModal(false);
            setSelectedBankQuestionIds([]);
        } catch (error) {
            console.error('Error importing questions:', error);
            toast.error('Failed to import questions', { id: tid });
        }
    };

    const renderQuestionBankModal = () => {
        return (
            <AnimatePresence>
                {showQuestionBankModal && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowQuestionBankModal(false)}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-5xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            {/* Header */}
                            <div className={`px-10 py-8 border-b flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-xs font-black uppercase tracking-widest text-indigo-500">Resource Library</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-400" />
                                        <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            Question Bank
                                        </span>
                                    </div>
                                    <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        Import from Question Bank
                                    </h3>
                                </div>
                                <button 
                                    onClick={() => setShowQuestionBankModal(false)} 
                                    className={`p-4 rounded-2xl transition-all ${
                                        isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-50 text-slate-500'
                                    }`}
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-10 space-y-8 overflow-hidden flex-1 flex flex-col">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Test Selection */}
                                    <div className="space-y-3">
                                        <label className={`block text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Select Test</label>
                                        <div className="relative">
                                            <select
                                                value={selectedBankTest}
                                                onChange={(e) => setSelectedBankTest(e.target.value)}
                                                className={`w-full px-6 py-4 border rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold appearance-none cursor-pointer transition-all ${
                                                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-700'
                                                }`}
                                            >
                                                <option value="">Choose a test...</option>
                                                { (bankTests || []).map(test => (
                                                    <option key={test.id} value={test.id}>{test.title}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                <ChevronDown size={20} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section Selection */}
                                    <div className="space-y-3">
                                        <label className={`block text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Select Section</label>
                                        <div className="relative">
                                            <select
                                                value={selectedBankSection}
                                                disabled={!selectedBankTest}
                                                onChange={(e) => setSelectedBankSection(e.target.value)}
                                                className={`w-full px-6 py-4 border rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold appearance-none cursor-pointer transition-all ${
                                                    !selectedBankTest ? 'opacity-50 cursor-not-allowed' : ''
                                                } ${
                                                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-700'
                                                }`}
                                            >
                                                <option value="">Choose a section...</option>
                                                { (bankSections || []).map(section => (
                                                    <option key={section.id} value={section.id}>{section.title}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                <ChevronDown size={20} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Questions List */}
                                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                                    {!selectedBankSection ? (
                                        <div className={`h-full flex flex-col items-center justify-center text-center p-12 rounded-[32px] border-2 border-dashed ${
                                            isDarkMode ? 'border-slate-800 bg-slate-800/20' : 'border-slate-100 bg-slate-50/50'
                                        }`}>
                                            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 ${
                                                isDarkMode ? 'bg-slate-800 text-slate-600' : 'bg-white text-slate-200 shadow-sm'
                                            }`}>
                                                <Database size={40} />
                                            </div>
                                            <h4 className={`text-xl font-black mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-400'}`}>Select a section to view questions</h4>
                                            <p className={`text-sm max-w-sm font-medium ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                                Choose a test and then a section from the dropdowns above to browse available questions.
                                            </p>
                                        </div>
                                    ) : bankQuestions.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-center p-12">
                                            <p className="text-slate-400 font-bold">No questions found in this section.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-4">
                                            {(bankQuestions || []).map((question) => (
                                                <div 
                                                    key={question.id}
                                                    onClick={() => {
                                                        setSelectedBankQuestionIds(prev => 
                                                            prev.includes(question.id)
                                                            ? prev.filter(id => id !== question.id)
                                                            : [...prev, question.id]
                                                        );
                                                    }}
                                                    className={`p-6 rounded-3xl border-2 transition-all cursor-pointer group ${
                                                        selectedBankQuestionIds.includes(question.id)
                                                        ? 'border-indigo-500 bg-indigo-500/5'
                                                        : (isDarkMode ? 'border-slate-800 bg-slate-800/40 hover:border-slate-700' : 'border-slate-100 bg-white hover:border-indigo-200 shadow-sm')
                                                    }`}
                                                >
                                                    <div className="flex gap-4">
                                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border-2 transition-all ${
                                                            selectedBankQuestionIds.includes(question.id)
                                                            ? 'bg-indigo-500 border-indigo-500 text-white'
                                                            : (isDarkMode ? 'border-slate-700' : 'border-slate-200')
                                                        }`}>
                                                            {selectedBankQuestionIds.includes(question.id) && <Check size={14} strokeWidth={4} />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-3 mb-2">
                                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                                                                    isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
                                                                }`}>
                                                                    {question.type.replace('_', ' ')}
                                                                </span>
                                                                <span className="text-[10px] font-bold text-slate-400">{question.marks} marks</span>
                                                            </div>
                                                            <p className={`font-bold leading-relaxed ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                                {question.content || question.text}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer */}
                            <div className={`px-10 py-8 border-t flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'
                            }`}>
                                <p className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                    {selectedBankQuestionIds.length} Questions Selected
                                </p>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setShowQuestionBankModal(false)}
                                        className={`px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                                            isDarkMode ? 'text-slate-400 hover:text-white bg-slate-800' : 'text-slate-500 hover:text-slate-900 bg-white border border-slate-200'
                                        }`}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleImportFromBank}
                                        disabled={selectedBankQuestionIds.length === 0}
                                        className="px-8 py-4 bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                                    >
                                        Import Selected
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    const renderBulkModal = () => {
        return (
            <AnimatePresence>
                {showBulkModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowBulkModal(false)}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            {/* Modal Header */}
                            <div className={`px-10 py-8 border-b flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-xs font-black uppercase tracking-widest text-indigo-500">Bulk Create</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-400" />
                                        <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {activeSection?.title || 'Section'}
                                        </span>
                                    </div>
                                    <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        Bulk Add Questions
                                    </h3>
                                </div>
                                <button 
                                    onClick={() => setShowBulkModal(false)} 
                                    className={`p-4 rounded-2xl transition-all ${
                                        isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-50 text-slate-500'
                                    }`}
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                                {bulkStep === 'config' ? (
                                    <div className="max-w-md mx-auto space-y-8 py-10">
                                        <div className="space-y-4">
                                            <label className={`block text-xs font-black uppercase tracking-widest text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>How many questions?</label>
                                            <div className="flex items-center justify-center gap-4 flex-wrap">
                                                {[3, 5, 10, 20, 30, 40, 50].map(n => (
                                                    <button
                                                        key={n}
                                                        onClick={() => setBulkCount(n)}
                                                        className={`w-14 h-14 rounded-2xl font-black text-lg transition-all ${
                                                            bulkCount === n 
                                                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 scale-110' 
                                                            : (isDarkMode ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100')
                                                        }`}
                                                    >
                                                        {n}
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="pt-4">
                                                <input 
                                                    type="range" min="1" max="50" value={bulkCount} 
                                                    onChange={(e) => setBulkCount(parseInt(e.target.value))}
                                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                                />
                                                <div className="flex justify-between mt-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                    <span>1 Question</span>
                                                    <span>{bulkCount} Selected</span>
                                                    <span>50 Questions</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className={`block text-xs font-black uppercase tracking-widest text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Default Type</label>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                                                <button
                                                    onClick={() => setBulkType('true_false')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'true_false'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <CheckCircle size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest">T / F</span>
                                                </button>
                                                <button
                                                    onClick={() => setBulkType('multiple_choice')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'multiple_choice'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <List size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest text-center">Choice</span>
                                                </button>
                                                <button
                                                    onClick={() => setBulkType('fill_gap')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'fill_gap'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <Type size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest text-center">Gap Fill</span>
                                                </button>
                                                <button
                                                    onClick={() => setBulkType('speaking')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'speaking'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <Mic size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest text-center">Speak</span>
                                                </button>
                                                <button
                                                    onClick={() => setBulkType('short_answer')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'short_answer'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <FileText size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest text-center">Short</span>
                                                </button>
                                                <button
                                                    onClick={() => setBulkType('descriptive')}
                                                    className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                        bulkType === 'descriptive'
                                                        ? 'border-indigo-500 bg-indigo-500/5 text-indigo-500'
                                                        : (isDarkMode ? 'border-slate-800 text-slate-500 hover:border-slate-700' : 'border-slate-100 text-slate-400 hover:border-slate-200')
                                                    }`}
                                                >
                                                    <PenTool size={24} />
                                                    <span className="font-black text-[9px] uppercase tracking-widest text-center">Desc</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Quick Import from Question Bank hidden per user request */}
                                        {/* <div className="pt-8 border-t border-slate-800 space-y-4">
                                            <label className={`block text-xs font-black uppercase tracking-widest text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Quick Import</label>
                                            <button
                                                onClick={() => {
                                                    setShowBulkModal(false);
                                                    setShowQuestionBankModal(true);
                                                }}
                                                className={`w-full py-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-3 transition-all ${
                                                    isDarkMode ? 'border-indigo-500/30 bg-indigo-500/5 text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500/50' : 'border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300'
                                                }`}
                                            >
                                                <Database size={20} />
                                                <span className="font-black text-[10px] uppercase tracking-widest">Import from Question Bank</span>
                                            </button>
                                        </div> */}

                                        <div className="pt-8 border-t border-slate-800 space-y-4">
                                            <label className={`block text-xs font-black uppercase tracking-widest text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Or Upload File (Excel/CSV)</label>
                                            <div className="flex justify-center">
                                                <div className="w-full space-y-4">
                                                    <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-[32px] cursor-pointer transition-all ${
                                                        isDarkMode ? 'border-slate-700 bg-slate-800/50 hover:bg-slate-800 hover:border-indigo-500/50' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-500/50 shadow-inner'
                                                    }`}>
                                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                            <UploadCloud className={`w-10 h-10 mb-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                                                            <p className={`mb-2 text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Click to upload or drag and drop</p>
                                                            <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>XLSX, XLS, or CSV</p>
                                                        </div>
                                                        <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={handleBulkUpload} />
                                                    </label>
                                                    
                                                    <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-blue-50/50 border-blue-100'}`}>
                                                        <div className="flex gap-3">
                                                            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
                                                                <FileText size={16} />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Download Template</p>
                                                                <p className={`text-[9px] font-medium leading-relaxed mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>Use our template for perfect formatting (type, content, options, correct_answer, marks)</p>
                                                                <div className="flex gap-2">
                                                                    <button 
                                                                        onClick={() => {
                                                                            const ws = XLSX.utils.json_to_sheet([
                                                                                { type: 'multiple_choice', content: 'Sample Question?', options: 'Option A|Option B|Option C|Option D', correct_answer: 'Option A', marks: 1 },
                                                                                { type: 'true_false', content: 'Sample Statement', options: '', correct_answer: 'TRUE', marks: 1 },
                                                                                { type: 'fill_gap', content: 'This is a [...] question.', options: '', correct_answer: 'gap fill', marks: 1 }
                                                                            ]);
                                                                            const wb = XLSX.utils.book_new();
                                                                            XLSX.utils.book_append_sheet(wb, ws, "Questions");
                                                                            XLSX.writeFile(wb, "ielts_bulk_upload_template.xlsx");
                                                                        }}
                                                                        className="px-3 py-1.5 bg-indigo-500 text-white rounded-lg font-black text-[9px] uppercase tracking-widest hover:bg-indigo-600 transition-all"
                                                                    >
                                                                        Excel Template
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => {
                                                                            const csvContent = "type,content,options,correct_answer,marks\nmultiple_choice,Sample Question?,\"Option A|Option B|Option C|Option D\",Option A,1\ntrue_false,Sample Statement,,TRUE,1\nfill_gap,This is a [...] question.,,gap fill,1";
                                                                            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                                                                            const link = document.createElement("a");
                                                                            const url = URL.createObjectURL(blob);
                                                                            link.setAttribute("href", url);
                                                                            link.setAttribute("download", "ielts_bulk_upload_template.csv");
                                                                            link.style.visibility = 'hidden';
                                                                            document.body.appendChild(link);
                                                                            link.click();
                                                                            document.body.removeChild(link);
                                                                        }}
                                                                        className={`px-3 py-1.5 rounded-lg font-black text-[9px] uppercase tracking-widest transition-all ${
                                                                            isDarkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm'
                                                                        }`}
                                                                    >
                                                                        CSV Template
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => {
                                                const questions = Array.from({ length: bulkCount }, () => ({
                                                    type: bulkType,
                                                    content: '',
                                                    marks: 1,
                                                    correct_answer: bulkType === 'true_false' ? 'TRUE' : '',
                                                    options: bulkType === 'multiple_choice' ? ['', '', '', ''] : [],
                                                    isSaved: false
                                                }));
                                                setBulkQuestions(questions);
                                                setBulkStep('fields');
                                            }}
                                            className="w-full py-6 bg-indigo-500 text-white rounded-[32px] font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20"
                                        >
                                            Start Bulk Creation
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-12">
                                        <div className="flex items-center justify-between mb-4 px-2">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                                    <Layout size={20} />
                                                </div>
                                                <div>
                                                    <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Progress</p>
                                                    <p className={`text-lg font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                        {bulkQuestions.filter(q => q.isSaved).length} of {bulkQuestions.length} Questions Saved
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => setBulkStep('config')}
                                                    className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                                        isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'
                                                    }`}
                                                >
                                                    Reset Config
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-8">
                                            {(bulkQuestions || []).map((q, idx) => (
                                                <div 
                                                    key={idx} 
                                                    className={`relative rounded-[32px] p-8 border transition-all ${
                                                        q.isSaved 
                                                        ? (isDarkMode ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60' : 'bg-emerald-50 border-emerald-100 opacity-60')
                                                        : (isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100 shadow-sm')
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between mb-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                                                                q.isSaved 
                                                                ? 'bg-emerald-500 text-white' 
                                                                : (isDarkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500')
                                                            }`}>
                                                                {idx + 1}
                                                            </div>
                                                            <span className={`font-black text-xs uppercase tracking-widest ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                                                Question {idx + 1}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <select
                                                                value={q.type}
                                                                disabled={q.isSaved}
                                                                onChange={(e) => {
                                                                    const updated = [...bulkQuestions];
                                                                    updated[idx].type = e.target.value;
                                                                    if (e.target.value === 'true_false') {
                                                                        updated[idx].correct_answer = 'TRUE';
                                                                        updated[idx].options = [];
                                                                    } else if (e.target.value === 'multiple_choice') {
                                                                        updated[idx].correct_answer = '';
                                                                        updated[idx].options = ['', '', '', ''];
                                                                    } else {
                                                                        updated[idx].correct_answer = '';
                                                                        updated[idx].options = [];
                                                                    }
                                                                    setBulkQuestions(updated);
                                                                }}
                                                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest outline-none ${
                                                                    isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                                                                }`}
                                                            >
                                                                <option value="multiple_choice">Choice</option>
                                                                <option value="fill_gap">Gap Fill</option>
                                                                <option value="true_false">T / F</option>
                                                                <option value="speaking">Speaking</option>
                                                                <option value="short_answer">Short</option>
                                                                <option value="descriptive">Desc</option>
                                                            </select>
                                                            <div className="flex items-center gap-2">
                                                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Marks:</label>
                                                                <input
                                                                    type="number"
                                                                    value={q.marks}
                                                                    disabled={q.isSaved}
                                                                    onChange={(e) => {
                                                                        const updated = [...bulkQuestions];
                                                                        updated[idx].marks = e.target.value;
                                                                        setBulkQuestions(updated);
                                                                    }}
                                                                    className={`w-14 px-2 py-2 rounded-lg text-center font-black text-xs ${
                                                                        isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                                                                    }`}
                                                                />
                                                            </div>
                                                            {!q.isSaved && (
                                                                <button
                                                                    onClick={() => handleSaveBulkQuestion(idx)}
                                                                    className={`px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${
                                                                        isDarkMode
                                                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                                                                            : 'bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100'
                                                                    }`}
                                                                >
                                                                    Save
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="space-y-6">
                                                        <div className="space-y-2">
                                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Question Content</label>
                                                            <textarea
                                                                value={q.content}
                                                                disabled={q.isSaved}
                                                                onChange={(e) => {
                                                                    const updated = [...bulkQuestions];
                                                                    updated[idx].content = e.target.value;
                                                                    setBulkQuestions(updated);
                                                                }}
                                                                rows={2}
                                                                placeholder="Enter question text..."
                                                                className={`w-full px-6 py-4 rounded-2xl font-bold outline-none transition-all ${
                                                                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-700 focus:border-indigo-500'
                                                                }`}
                                                            />
                                                        </div>

                                                        {q.type === 'multiple_choice' && (
                                                                    <div className="space-y-4">
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                            {(q.options || []).map((opt, optIdx) => (
                                                                                <div key={optIdx} className="space-y-2">
                                                                            <div className="flex items-center justify-between">
                                                                                <div className="flex items-center gap-2">
                                                                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Option {optIdx + 1}</label>
                                                                                    {q.options.length > 2 && !q.isSaved && (
                                                                                        <button 
                                                                                            onClick={() => {
                                                                                                const updated = [...bulkQuestions];
                                                                                                updated[idx].options = updated[idx].options.filter((_, i) => i !== optIdx);
                                                                                                // Also remove from correct_answer if it was there
                                                                                                if (Array.isArray(updated[idx].correct_answer)) {
                                                                                                    updated[idx].correct_answer = updated[idx].correct_answer.filter(a => a !== opt);
                                                                                                } else if (updated[idx].correct_answer === opt) {
                                                                                                    updated[idx].correct_answer = '';
                                                                                                }
                                                                                                setBulkQuestions(updated);
                                                                                            }}
                                                                                            className="text-red-500 hover:text-red-600 p-1"
                                                                                        >
                                                                                            <Trash2 size={12} />
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const updated = [...bulkQuestions];
                                                                                        let currentAnswers = Array.isArray(updated[idx].correct_answer) 
                                                                                            ? updated[idx].correct_answer 
                                                                                            : (updated[idx].correct_answer ? [updated[idx].correct_answer] : []);
                                                                                        
                                                                                        if (currentAnswers.includes(opt)) {
                                                                                            currentAnswers = currentAnswers.filter(a => a !== opt);
                                                                                        } else {
                                                                                            currentAnswers.push(opt);
                                                                                        }
                                                                                        updated[idx].correct_answer = currentAnswers;
                                                                                        setBulkQuestions(updated);
                                                                                    }}
                                                                                    className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md transition-all ${
                                                                                        (Array.isArray(q.correct_answer) ? q.correct_answer.includes(opt) : q.correct_answer === opt) && opt !== ''
                                                                                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                                                                        : (isDarkMode ? 'bg-slate-700 text-slate-500 hover:text-slate-400' : 'bg-slate-100 text-slate-400 hover:text-slate-600')
                                                                                    }`}
                                                                                >
                                                                                    { (Array.isArray(q.correct_answer) ? q.correct_answer.includes(opt) : q.correct_answer === opt) ? '✓ Correct' : 'Correct?' }
                                                                                </button>
                                                                            </div>
                                                                            <input
                                                                                type="text"
                                                                                value={opt}
                                                                                disabled={q.isSaved}
                                                                                onChange={(e) => {
                                                                                    const updated = [...bulkQuestions];
                                                                                    const oldVal = updated[idx].options[optIdx];
                                                                                    updated[idx].options[optIdx] = e.target.value;
                                                                                    
                                                                                    // Sync correct_answer if it was the old value
                                                                                    if (Array.isArray(updated[idx].correct_answer)) {
                                                                                        updated[idx].correct_answer = updated[idx].correct_answer.map(a => a === oldVal ? e.target.value : a);
                                                                                    } else if (updated[idx].correct_answer === oldVal) {
                                                                                        updated[idx].correct_answer = e.target.value;
                                                                                    }
                                                                                    setBulkQuestions(updated);
                                                                                }}
                                                                                className={`w-full px-6 py-3 rounded-xl font-bold outline-none ${
                                                                                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-700'
                                                                                }`}
                                                                            />
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                {!q.isSaved && q.options.length < 8 && (
                                                                    <button
                                                                        onClick={() => {
                                                                            const updated = [...bulkQuestions];
                                                                            updated[idx].options.push('');
                                                                            setBulkQuestions(updated);
                                                                        }}
                                                                        className={`w-full py-3 rounded-xl border-2 border-dashed font-black text-[10px] uppercase tracking-widest transition-all ${
                                                                            isDarkMode ? 'border-slate-700 text-slate-500 hover:border-indigo-500/50 hover:text-indigo-400' : 'border-slate-100 text-slate-400 hover:border-indigo-500/50 hover:text-indigo-600'
                                                                        }`}
                                                                    >
                                                                        + Add Option
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}

                                                        {(q.type === 'fill_gap' || q.type === 'true_false' || q.type === 'speaking' || q.type === 'short_answer') && (
                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Correct Answer</label>
                                                                {q.type === 'true_false' ? (
                                                                    <div className="flex gap-4">
                                                                        {['TRUE', 'FALSE', 'NOT GIVEN'].map(val => (
                                                                            <button
                                                                                key={val}
                                                                                disabled={q.isSaved}
                                                                                onClick={() => {
                                                                                    const updated = [...bulkQuestions];
                                                                                    updated[idx].correct_answer = val;
                                                                                    setBulkQuestions(updated);
                                                                                }}
                                                                                className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                                                                                    q.correct_answer === val
                                                                                    ? 'bg-indigo-500 text-white'
                                                                                    : (isDarkMode ? 'bg-slate-900 text-slate-500 hover:bg-slate-800' : 'bg-slate-50 text-slate-400 hover:bg-slate-100')
                                                                                }`}
                                                                            >
                                                                                {val}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <input
                                                                        type="text"
                                                                        value={q.correct_answer}
                                                                        disabled={q.isSaved}
                                                                        onChange={(e) => {
                                                                            const updated = [...bulkQuestions];
                                                                            updated[idx].correct_answer = e.target.value;
                                                                            setBulkQuestions(updated);
                                                                        }}
                                                                        placeholder="Enter correct answer..."
                                                                        className={`w-full px-6 py-3 rounded-xl font-bold outline-none ${
                                                                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 text-slate-700'
                                                                        }`}
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="pt-10 flex justify-center">
                                            <button
                                                onClick={handleBulkSave}
                                                disabled={bulkQuestions.every(q => q.isSaved)}
                                                className="px-12 py-6 bg-emerald-500 text-white rounded-[32px] font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Save All Questions
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    const [showPreview, setShowPreview] = useState(false);

    const renderQuestionModal = () => {
        return (
            <AnimatePresence>
                {showQuestionModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                setShowQuestionModal(false);
                                setShowPreview(false);
                            }}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={`relative w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            {/* Modal Header */}
                            <div className={`px-10 py-8 border-b flex justify-between items-center ${
                                isDarkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="text-xs font-black uppercase tracking-widest text-indigo-500">Add Content</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-400" />
                                        <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {activeSection?.title || 'Section'}
                                        </span>
                                    </div>
                                    <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        {showPreview ? 'Question Preview' : (editingQuestion ? 'Edit Question' : 'New Question')}
                                    </h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setShowPreview(!showPreview)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                                            showPreview 
                                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                                            : (isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900')
                                        }`}
                                    >
                                        <Eye size={14} />
                                        {showPreview ? 'Edit' : 'Preview'}
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setShowQuestionModal(false);
                                            setShowPreview(false);
                                        }} 
                                        className={`p-4 rounded-2xl transition-all ${
                                            isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-50 text-slate-500'
                                        }`}
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                                {showPreview ? (
                                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                        <div className={`p-8 rounded-[32px] border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100 shadow-sm'}`}>
                                            <div className="flex items-start gap-4 mb-6">
                                                <div className="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black shrink-0 shadow-lg shadow-indigo-500/20">
                                                    ?
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`text-lg font-bold leading-relaxed ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                        {questionForm.content || 'No content provided yet...'}
                                                    </p>
                                                    {questionForm.type === 'multiple_choice' && (
                                                        <div className="mt-6 grid grid-cols-1 gap-3">
                                                            {(questionForm.options || []).filter(o => o.trim()).map((opt, i) => {
                                                                const label = String.fromCharCode(65 + i);
                                                                const isCorrect = Array.isArray(questionForm.correct_answer) 
                                                                    ? questionForm.correct_answer.includes(label) || questionForm.correct_answer.includes(opt)
                                                                    : questionForm.correct_answer === label || questionForm.correct_answer === opt;
                                                                
                                                                return (
                                                                    <div key={i} className={`px-6 py-4 rounded-2xl border flex items-center gap-4 transition-all ${
                                                                        isCorrect 
                                                                        ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm')
                                                                        : (isDarkMode ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-white border-slate-100 text-slate-600')
                                                                    }`}>
                                                                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                                                                            isCorrect ? 'bg-emerald-500 text-white' : (isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400')
                                                                        }`}>
                                                                            {label}
                                                                        </span>
                                                                        <span className="font-bold text-sm">{opt}</span>
                                                                        {isCorrect && <Check size={16} className="ml-auto" />}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {questionForm.type === 'group' && (subQuestions || []).length > 0 && (
                                                <div className="mt-8 space-y-6">
                                                    <div className="h-px bg-slate-200 dark:bg-slate-800 w-full" />
                                                    {(subQuestions || []).map((sub, idx) => (
                                                        <div key={idx} className="space-y-4">
                                                            <div className="flex items-start gap-3">
                                                                <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-[10px] font-black shrink-0">
                                                                    {idx + 1}
                                                                </span>
                                                                <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                                    {sub.content || 'Untitled sub-question...'}
                                                                </p>
                                                            </div>
                                                            {sub.type === 'multiple_choice' && (
                                                                <div className="ml-9 grid grid-cols-1 gap-2">
                                                                    {(sub.options || []).filter(o => o.trim()).map((opt, i) => {
                                                                        const label = String.fromCharCode(65 + i);
                                                                        const isCorrect = Array.isArray(sub.correct_answer) 
                                                                            ? sub.correct_answer.includes(label) || sub.correct_answer.includes(opt)
                                                                            : sub.correct_answer === label || sub.correct_answer === opt;

                                                                        return (
                                                                            <div key={i} className={`px-4 py-3 rounded-xl border flex items-center gap-3 text-xs ${
                                                                                isCorrect 
                                                                                ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700')
                                                                                : (isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-white border-slate-100 text-slate-500')
                                                                            }`}>
                                                                                <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black ${
                                                                                    isCorrect ? 'bg-emerald-500 text-white' : (isDarkMode ? 'bg-slate-800' : 'bg-slate-100')
                                                                                }`}>
                                                                                    {label}
                                                                                </span>
                                                                                <span className="font-bold">{opt}</span>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}
                                                            <div className={`ml-9 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-emerald-500/60' : 'text-emerald-600/60'}`}>
                                                                Correct: {Array.isArray(sub.correct_answer) ? sub.correct_answer.join(', ') : sub.correct_answer || 'None'}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="mt-8 flex flex-wrap gap-4">
                                                <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-slate-900 text-slate-500' : 'bg-white border border-slate-100 text-slate-400'}`}>
                                                    Marks: {questionForm.marks}
                                                </div>
                                                <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-slate-900 text-slate-500' : 'bg-white border border-slate-100 text-slate-400'}`}>
                                                    Type: {questionForm.type}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Question Type */}
                                    <div className="space-y-3">
                                        <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${
                                            isDarkMode ? 'text-slate-500' : 'text-slate-400'
                                        }`}>Question Type</label>
                                        <div className="relative group">
                                            <select
                                                value={questionForm.type}
                                                onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value })}
                                                className={`w-full pl-6 pr-12 py-4 border rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold appearance-none cursor-pointer transition-all text-sm ${
                                                    isDarkMode
                                                    ? 'bg-slate-800 border-slate-700 text-white hover:border-slate-600'
                                                    : 'bg-slate-50 border-slate-100 text-slate-900 hover:bg-white hover:border-slate-200 shadow-sm'
                                                }`}
                                            >
                                                <option value="multiple_choice">Multiple Choice</option>
                                                <option value="fill_gap">Fill Gap</option>
                                                <option value="true_false">True / False</option>
                                                <option value="group">Question Set (Group)</option>
                                                <option value="speaking">Speaking Prompt</option>
                                            </select>
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                                                <ChevronDown size={20} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Marks */}
                                    <div className="space-y-3">
                                        <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${
                                            isDarkMode ? 'text-slate-500' : 'text-slate-400'
                                        }`}>Point Value</label>
                                        <input
                                            type="number"
                                            min="0.5"
                                            step="0.5"
                                            value={questionForm.marks}
                                            onChange={(e) => setQuestionForm({ ...questionForm, marks: parseFloat(e.target.value) || 1 })}
                                            className={`w-full px-6 py-4 border rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-black text-sm transition-all ${
                                                validationErrors.marks ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                            } ${
                                                isDarkMode
                                                ? 'bg-slate-800 border-slate-700 text-white'
                                                : 'bg-slate-50 border-slate-100 text-slate-900 shadow-sm'
                                            }`}
                                        />
                                        {validationErrors.marks && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors.marks}</p>}
                                    </div>
                                </div>

                                {/* Question Text / Group Instruction */}
                                <div className="space-y-3">
                                    <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${
                                        isDarkMode ? 'text-slate-500' : 'text-slate-400'
                                    }`}>
                                        {questionForm.type === 'group' ? 'Common Instruction / Context' : 'Question Prompt'}
                                        {questionForm.type === 'fill_gap' && (
                                            <span className="ml-2 lowercase text-indigo-500 font-bold normal-case tracking-normal">
                                                (Use the button below to insert [...] gaps)
                                            </span>
                                        )}
                                    </label>
                                    <div className="relative">
                                        <textarea
                                            id="modalQuestionContent"
                                            value={questionForm.content}
                                            onChange={(e) => setQuestionForm({ ...questionForm, content: e.target.value })}
                                            className={`w-full px-8 py-6 border rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none min-h-[160px] resize-none font-bold transition-all text-sm leading-relaxed ${
                                                validationErrors.content ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                            } ${
                                                isDarkMode
                                                ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-600'
                                                : 'bg-slate-50 border-slate-100 text-slate-900 placeholder-slate-400 shadow-sm hover:bg-white focus:bg-white'
                                            }`}
                                            placeholder={questionForm.type === 'group' ? "e.g., Answer the questions based on the following audio segment..." : "Enter the question content here..."}
                                        />
                                        {validationErrors.content && <p className="mt-2 ml-4 text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={12} /> {validationErrors.content}</p>}
                                        {questionForm.type === 'fill_gap' && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const textarea = document.getElementById('modalQuestionContent');
                                                    if (textarea) {
                                                        const start = textarea.selectionStart;
                                                        const end = textarea.selectionEnd;
                                                        const text = questionForm.content;
                                                        const newText = text.substring(0, start) + '__________' + text.substring(end);
                                                        setQuestionForm(prev => ({ ...prev, content: newText }));
                                                        setTimeout(() => {
                                                            textarea.focus();
                                                            textarea.setSelectionRange(start + 10, start + 10);
                                                        }, 0);
                                                    }
                                                }}
                                                className={`absolute bottom-4 right-4 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${
                                                    isDarkMode 
                                                    ? 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30' 
                                                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 shadow-sm'
                                                }`}
                                            >
                                                <Plus size={14} />
                                                Insert Gap
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Multi-language Translations */}
                                <div className="space-y-3">
                                    <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${
                                        isDarkMode ? 'text-slate-500' : 'text-slate-400'
                                    }`}>Translations (Multi-language Support)</label>
                                    <div className={`rounded-[32px] p-6 border ${
                                        isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100 shadow-sm'
                                    }`}>
                                        <div className="space-y-4">
                                            {Object.entries(questionForm.translations || {}).map(([lang, text]) => (
                                                <div key={lang} className="flex gap-4 items-start">
                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{lang}</span>
                                                            <button 
                                                                onClick={() => {
                                                                    const newTrans = { ...questionForm.translations };
                                                                    delete newTrans[lang];
                                                                    setQuestionForm({ ...questionForm, translations: newTrans });
                                                                }}
                                                                className="text-slate-400 hover:text-rose-500 transition-colors"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                        <textarea
                                                            value={text}
                                                            onChange={(e) => {
                                                                setQuestionForm({
                                                                    ...questionForm,
                                                                    translations: {
                                                                        ...questionForm.translations,
                                                                        [lang]: e.target.value
                                                                    }
                                                                });
                                                            }}
                                                            rows={2}
                                                            className={`w-full px-4 py-3 rounded-xl font-bold outline-none text-xs transition-all ${
                                                                isDarkMode 
                                                                ? 'bg-slate-900 border-slate-700 text-white focus:border-indigo-500' 
                                                                : 'bg-white border-slate-200 text-slate-900 shadow-sm focus:border-indigo-500'
                                                            }`}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                            
                                            <div className="flex gap-4">
                                                <select 
                                                    id="newLangSelect"
                                                    className={`px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest outline-none ${
                                                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                                                    }`}
                                                >
                                                    <option value="bn">Bengali</option>
                                                    <option value="es">Spanish</option>
                                                    <option value="fr">French</option>
                                                    <option value="de">German</option>
                                                    <option value="zh">Chinese</option>
                                                </select>
                                                <button
                                                    onClick={() => {
                                                        const lang = document.getElementById('newLangSelect').value;
                                                        if (questionForm.translations[lang] !== undefined) {
                                                            toast.error('Language already added');
                                                            return;
                                                        }
                                                        setQuestionForm({
                                                            ...questionForm,
                                                            translations: {
                                                                ...questionForm.translations,
                                                                [lang]: ''
                                                            }
                                                        });
                                                    }}
                                                    className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                                        isDarkMode ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                                    }`}
                                                >
                                                    + Add Language Translation
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Speaking Prompt Specific Fields */}
                                {questionForm.type === 'speaking' && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="space-y-6"
                                    >
                                        <div className={`rounded-[32px] p-8 border ${
                                            isDarkMode ? 'bg-rose-500/5 border-rose-500/10' : 'bg-rose-50/50 border-rose-100'
                                        }`}>
                                            <h4 className={`text-sm font-black uppercase tracking-widest mb-6 ${isDarkMode ? 'text-rose-400' : 'text-rose-900'}`}>
                                                Speaking Timer Settings
                                            </h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                <div className="space-y-3">
                                                    <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Preparation (sec)</label>
                                                    <input
                                                        type="number"
                                                        value={questionForm.options?.[0] || 60}
                                                        onChange={(e) => {
                                                            const newOpts = [...(questionForm.options || [])];
                                                            newOpts[0] = e.target.value;
                                                            setQuestionForm({ ...questionForm, options: newOpts });
                                                        }}
                                                        className={`w-full px-6 py-4 border rounded-[20px] font-bold text-sm outline-none transition-all ${
                                                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-rose-500' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
                                                        }`}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Response (sec)</label>
                                                    <input
                                                        type="number"
                                                        value={questionForm.options?.[1] || 120}
                                                        onChange={(e) => {
                                                            const newOpts = [...(questionForm.options || [])];
                                                            newOpts[1] = e.target.value;
                                                            setQuestionForm({ ...questionForm, options: newOpts });
                                                        }}
                                                        className={`w-full px-6 py-4 border rounded-[20px] font-bold text-sm outline-none transition-all ${
                                                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-rose-500' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
                                                        }`}
                                                    />
                                                </div>
                                            </div>
                                            <div className="mt-6 space-y-3">
                                                <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Prompt Audio (Optional)</label>
                                                <input
                                                    type="file"
                                                    accept="audio/*"
                                                    onChange={(e) => setQuestionImage(e.target.files[0])}
                                                    className={`w-full px-6 py-4 border rounded-[20px] text-xs transition-all ${
                                                        isDarkMode 
                                                        ? 'bg-slate-900 border-slate-700 text-slate-400 file:bg-rose-500/10 file:text-rose-400 hover:file:bg-rose-500/20' 
                                                        : 'bg-white border-slate-100 text-slate-500 file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100'
                                                    } file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:uppercase file:tracking-widest cursor-pointer`}
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Group Question Settings */}
                                {questionForm.type === 'group' && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="space-y-6"
                                    >
                                        <div className={`rounded-[32px] p-8 border ${
                                            isDarkMode ? 'bg-indigo-500/5 border-indigo-500/10' : 'bg-indigo-50/50 border-indigo-100'
                                        }`}>
                                                        <div className="flex items-center justify-between mb-8">
                                                            <div>
                                                                <h4 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-indigo-400' : 'text-indigo-900'}`}>
                                                                    Sub-Question Set
                                                                </h4>
                                                                <p className={`text-[11px] font-medium mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                                    Add multiple questions that share the same context.
                                                                </p>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSubQuestions([...subQuestions, {
                                                                            type: 'multiple_choice',
                                                                            content: `Question ${subQuestions.length + 1}`,
                                                                            options: ['', '', '', ''],
                                                                            correct_answer: '',
                                                                            marks: 1
                                                                        }]);
                                                                    }}
                                                                    className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                                                        isDarkMode ? 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 shadow-sm'
                                                                    } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                    disabled={!can('create_questions')}
                                                                >
                                                                    + Add Question
                                                                </button>
                                                                <div className="flex items-center gap-4 bg-white/10 p-2 rounded-2xl border border-white/10">
                                                                    <span className="text-[10px] font-black uppercase tracking-widest ml-2">Count:</span>
                                                                    <input
                                                                        type="number"
                                                                        min="1"
                                                                        max="10"
                                                                        value={subQuestions.length || 1}
                                                                        onChange={(e) => {
                                                                            const count = Math.min(10, Math.max(1, parseInt(e.target.value) || 1));
                                                                            const newSubs = Array(count).fill(null).map((_, idx) => {
                                                                                return subQuestions[idx] || {
                                                                                    type: 'multiple_choice',
                                                                                    content: `Question ${idx + 1}`,
                                                                                    options: ['', '', '', ''],
                                                                                    correct_answer: '',
                                                                                    marks: 1
                                                                                };
                                                                            });
                                                                            setSubQuestions(newSubs);
                                                                        }}
                                                                        className={`w-16 px-3 py-2 border rounded-xl text-center font-black focus:outline-none transition-all ${
                                                                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
                                                                        }`}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                                {(subQuestions || []).map((sub, idx) => (
                                                    <div key={idx} className={`p-6 rounded-[24px] border transition-all ${
                                                        isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'
                                                    }`}>
                                                        <div className="flex justify-between items-center mb-6">
                                                            <div className="flex items-center gap-3">
                                                                <span className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center text-xs font-black">
                                                                    {idx + 1}
                                                                </span>
                                                                <select
                                                                    value={sub.type}
                                                                    onChange={(e) => handleSubQuestionChange(idx, 'type', e.target.value)}
                                                                    className={`text-[10px] font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer ${isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                                                                >
                                                                    <option value="multiple_choice">Multiple Choice</option>
                                                                    <option value="fill_gap">Fill Gap</option>
                                                                    <option value="true_false">True / False</option>
                                                                </select>
                                                            </div>
                                                            {subQuestions.length > 1 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const newSubs = subQuestions.filter((_, i) => i !== idx);
                                                                        setSubQuestions(newSubs);
                                                                    }}
                                                                    className="text-slate-400 hover:text-rose-500 transition-colors"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            )}
                                                        </div>

                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                id={`subQuestionContent-${idx}`}
                                                                value={sub.content}
                                                                onChange={(e) => handleSubQuestionChange(idx, 'content', e.target.value)}
                                                                className={`w-full px-6 py-4 border rounded-[20px] text-sm font-bold mb-1 outline-none transition-all ${
                                                                    validationErrors[`sub_${idx}_content`] ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                                                } ${
                                                                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-600 focus:border-indigo-500' : 'bg-slate-50 border-slate-100 text-slate-900 placeholder-slate-400 focus:bg-white'
                                                                }`}
                                                                placeholder="Question content..."
                                                            />
                                                            {validationErrors[`sub_${idx}_content`] && <p className="mt-1 mb-3 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors[`sub_${idx}_content`]}</p>}
                                                            {sub.type === 'fill_gap' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const input = document.getElementById(`subQuestionContent-${idx}`);
                                                                        if (input) {
                                                                            const start = input.selectionStart;
                                                                            const end = input.selectionEnd;
                                                                            const text = sub.content;
                                                                            const newText = text.substring(0, start) + '__________' + text.substring(end);
                                                                            handleSubQuestionChange(idx, 'content', newText);
                                                                            setTimeout(() => {
                                                                                input.focus();
                                                                                input.setSelectionRange(start + 10, start + 10);
                                                                            }, 0);
                                                                        }
                                                                    }}
                                                                    className="absolute right-3 top-2.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center gap-1.5 shadow-sm"
                                                                >
                                                                    <Plus size={12} />
                                                                    Gap
                                                                </button>
                                                            )}
                                                        </div>

                                                        {sub.type === 'multiple_choice' && (
                                                            <div className="space-y-4">
                                                                <div className="flex items-center justify-between ml-1 mb-2">
                                                                    <label className={`block text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Options (2-8)</label>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (sub.options.length < 8) {
                                                                                const newOpts = [...sub.options, ''];
                                                                                handleSubQuestionChange(idx, 'options', newOpts);
                                                                            } else {
                                                                                toast.error('Max 8 options');
                                                                            }
                                                                        }}
                                                                        className="text-[8px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-2 py-1 rounded-md hover:bg-indigo-500/20"
                                                                    >
                                                                        + Option
                                                                    </button>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-3">
                                                                    {(sub.options || ['', '', '', '']).map((opt, optIdx) => {
                                                                        const optionLabel = String.fromCharCode(65 + optIdx);
                                                                        const isCorrect = Array.isArray(sub.correct_answer)
                                                                            ? sub.correct_answer.includes(opt) || sub.correct_answer.includes(optionLabel)
                                                                            : sub.correct_answer === opt || sub.correct_answer === optionLabel;

                                                                        return (
                                                                            <div key={optIdx} className="relative group">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        let newCorrect;
                                                                                        const currentCorrect = Array.isArray(sub.correct_answer) 
                                                                                            ? sub.correct_answer 
                                                                                            : (sub.correct_answer ? [sub.correct_answer] : []);
                                                                                        
                                                                                        if (currentCorrect.includes(optionLabel)) {
                                                                                            newCorrect = currentCorrect.filter(ca => ca !== optionLabel);
                                                                                        } else {
                                                                                            newCorrect = [...currentCorrect, optionLabel];
                                                                                        }
                                                                                        handleSubQuestionChange(idx, 'correct_answer', newCorrect);
                                                                                    }}
                                                                                    className={`absolute left-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center transition-all z-10 ${
                                                                                        isCorrect 
                                                                                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                                                                                        : (isDarkMode ? 'bg-slate-700 text-slate-400 hover:text-white' : 'bg-white text-slate-400 hover:text-indigo-500 shadow-sm border border-slate-100')
                                                                                    }`}
                                                                                >
                                                                                    {isCorrect ? <Check size={10} /> : <span className="text-[9px] font-black">{optionLabel}</span>}
                                                                                </button>
                                                                                <input
                                                                                    type="text"
                                                                                    value={opt}
                                                                                    onChange={(e) => {
                                                                                        const newValue = e.target.value;
                                                                                        handleSubQuestionOptionChange(idx, optIdx, newValue);
                                                                                    }}
                                                                                    className={`w-full pl-9 pr-8 py-3 border rounded-xl text-xs font-bold transition-all ${
                                                                                        validationErrors[`sub_${idx}_options`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''
                                                                                    } ${
                                                                                        isCorrect
                                                                                        ? (isDarkMode ? 'bg-emerald-500/5 border-emerald-500/30 text-white' : 'bg-emerald-50 border-emerald-200 text-slate-900')
                                                                                        : (isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-600' : 'bg-white border-slate-200 text-slate-900')
                                                                                    }`}
                                                                                    placeholder={`Opt ${optionLabel}`}
                                                                                />
                                                                                {sub.options.length > 2 && (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => {
                                                                                            const newOpts = sub.options.filter((_, i) => i !== optIdx);
                                                                                            const optionToRemove = String.fromCharCode(65 + optIdx);
                                                                                            let newCorrect = Array.isArray(sub.correct_answer) 
                                                                                                ? sub.correct_answer.filter(ca => ca !== optionToRemove)
                                                                                                : (sub.correct_answer === optionToRemove ? [] : sub.correct_answer);
                                                                                            
                                                                                            if (Array.isArray(newCorrect)) {
                                                                                                newCorrect = newCorrect.map(ca => {
                                                                                                    if (ca.length === 1 && ca >= 'A' && ca <= 'Z') {
                                                                                                        const oldIdx = ca.charCodeAt(0) - 65;
                                                                                                        if (oldIdx > optIdx) {
                                                                                                            return String.fromCharCode(ca.charCodeAt(0) - 1);
                                                                                                        }
                                                                                                    }
                                                                                                    return ca;
                                                                                                });
                                                                                            }
                                                                                            handleSubQuestionChange(idx, 'options', newOpts);
                                                                                            handleSubQuestionChange(idx, 'correct_answer', newCorrect);
                                                                                        }}
                                                                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                                                                                    >
                                                                                        <X size={10} />
                                                                                    </button>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                                {validationErrors[`sub_${idx}_options`] && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors[`sub_${idx}_options`]}</p>}
                                                                <div className="relative">
                                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                                                        <CheckCircle size={14} className="text-emerald-500" />
                                                                    </div>
                                                                    <input
                                                                        type="text"
                                                                        value={Array.isArray(sub.correct_answer) ? sub.correct_answer.join(', ') : sub.correct_answer}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            handleSubQuestionChange(idx, 'correct_answer', val.split(',').map(s => s.trim()));
                                                                        }}
                                                                        className={`w-full pl-10 pr-4 py-3 border rounded-xl text-xs font-black transition-all ${
                                                                            validationErrors[`sub_${idx}_correct_answer`] ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                                                        } ${
                                                                            isDarkMode ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400 placeholder-emerald-900/30' : 'bg-emerald-50 border-emerald-100 text-emerald-700 placeholder-emerald-200'
                                                                        }`}
                                                                        placeholder="Selected correct answers (A, B...)"
                                                                    />
                                                                    {validationErrors[`sub_${idx}_correct_answer`] && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors[`sub_${idx}_correct_answer`]}</p>}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {sub.type === 'fill_gap' && (
                                                            <input
                                                                type="text"
                                                                value={sub.correct_answer}
                                                                onChange={(e) => handleSubQuestionChange(idx, 'correct_answer', e.target.value)}
                                                                className={`w-full px-6 py-4 border rounded-xl text-sm font-black ${
                                                                    isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-700'
                                                                }`}
                                                                placeholder="Enter Correct Answer"
                                                            />
                                                        )}

                                                        {sub.type === 'true_false' && (
                                                            <div className="flex gap-2">
                                                                {['True', 'False', 'Not Given'].map(val => {
                                                                    const isSelected = Array.isArray(sub.correct_answer) ? sub.correct_answer.includes(val) : sub.correct_answer === val;
                                                                    return (
                                                                        <button
                                                                            key={val}
                                                                            onClick={() => handleSubQuestionChange(idx, 'correct_answer', [val])}
                                                                            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                                                                isSelected
                                                                                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                                                                                : (isDarkMode ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')
                                                                            }`}
                                                                        >
                                                                            {val}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Standard Question Fields */}
                                {questionForm.type !== 'group' && questionForm.type !== 'speaking' && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-6"
                                    >
                                        {questionForm.type === 'multiple_choice' && (
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between ml-1">
                                                    <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                        Answer Options
                                                    </label>
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if ((questionForm.options || []).length < 8) {
                                                                    setQuestionForm({ ...questionForm, options: [...(questionForm.options || []), ''] });
                                                                } else {
                                                                    toast.error('Maximum 8 options allowed');
                                                                }
                                                            }}
                                                            className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-2 py-1 rounded-md hover:bg-indigo-500/20 transition-all"
                                                        >
                                                            + Add Option
                                                        </button>
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                            Click A, B, C... to toggle correct
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {(questionForm.options || []).map((opt, i) => {
                                                        const optionLabel = String.fromCharCode(65 + i);
                                                        const isCorrect = Array.isArray(questionForm.correct_answer) 
                                                            ? questionForm.correct_answer.includes(opt) || questionForm.correct_answer.includes(optionLabel)
                                                            : questionForm.correct_answer === opt || questionForm.correct_answer === optionLabel;

                                                        return (
                                                            <div key={i} className="space-y-1">
                                                                <div className="relative group">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            let newCorrect;
                                                                            const currentCorrect = Array.isArray(questionForm.correct_answer) 
                                                                                ? questionForm.correct_answer 
                                                                                : (questionForm.correct_answer ? [questionForm.correct_answer] : []);
                                                                            
                                                                            if (currentCorrect.includes(optionLabel)) {
                                                                                newCorrect = currentCorrect.filter(ca => ca !== optionLabel);
                                                                            } else {
                                                                                newCorrect = [...currentCorrect, optionLabel];
                                                                            }
                                                                            setQuestionForm({ ...questionForm, correct_answer: newCorrect });
                                                                        }}
                                                                        className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl flex items-center justify-center transition-all z-10 ${
                                                                            isCorrect 
                                                                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                                                                            : (isDarkMode ? 'bg-slate-700 text-slate-400 hover:text-white' : 'bg-white text-slate-400 hover:text-indigo-500 shadow-sm border border-slate-100')
                                                                        }`}
                                                                    >
                                                                        {isCorrect ? <Check size={14} /> : <span className="text-[10px] font-black">{optionLabel}</span>}
                                                                    </button>
                                                                    <input
                                                                        type="text"
                                                                        value={opt}
                                                                        onChange={(e) => {
                                                                            const newValue = e.target.value;
                                                                            const newOpts = [...questionForm.options];
                                                                            newOpts[i] = newValue;
                                                                            setQuestionForm({ ...questionForm, options: newOpts });
                                                                        }}
                                                                        className={`w-full pl-12 pr-12 py-4 border rounded-[20px] font-bold text-sm transition-all ${
                                                                            validationErrors.options ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                                                        } ${
                                                                            isCorrect
                                                                            ? (isDarkMode ? 'bg-emerald-500/5 border-emerald-500/30 text-white' : 'bg-emerald-50 border-emerald-200 text-slate-900')
                                                                            : (isDarkMode
                                                                                ? 'bg-slate-800 border-slate-700 text-white focus:border-indigo-500'
                                                                                : 'bg-slate-50 border-slate-100 text-slate-900 focus:bg-white focus:shadow-md')
                                                                        }`}
                                                                        placeholder={`Option ${optionLabel}`}
                                                                    />
                                                                    {questionForm.options.length > 2 && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const newOpts = questionForm.options.filter((_, idx) => idx !== i);
                                                                                const optionToRemove = String.fromCharCode(65 + i);
                                                                                let newCorrect = Array.isArray(questionForm.correct_answer) 
                                                                                    ? questionForm.correct_answer.filter(ca => ca !== optionToRemove)
                                                                                    : (questionForm.correct_answer === optionToRemove ? [] : questionForm.correct_answer);
                                                                                
                                                                                // Re-adjust labels for correct answers if they were letters
                                                                                if (Array.isArray(newCorrect)) {
                                                                                    newCorrect = newCorrect.map(ca => {
                                                                                        if (ca.length === 1 && ca >= 'A' && ca <= 'Z') {
                                                                                            const oldIdx = ca.charCodeAt(0) - 65;
                                                                                            if (oldIdx > i) {
                                                                                                return String.fromCharCode(ca.charCodeAt(0) - 1);
                                                                                            }
                                                                                        }
                                                                                        return ca;
                                                                                    });
                                                                                }

                                                                                setQuestionForm({ ...questionForm, options: newOpts, correct_answer: newCorrect });
                                                                            }}
                                                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                                                                        >
                                                                            <X size={14} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                {validationErrors.options && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors.options}</p>}
                                            </div>
                                        )}

                                        <div className="space-y-4">
                                            <label className={`block text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                Correct Answer
                                            </label>
                                            {questionForm.type === 'true_false' ? (
                                                <div className="space-y-2">
                                                    <div className="flex gap-4">
                                                        {['True', 'False', 'Not Given'].map(val => (
                                                            <button
                                                                key={val}
                                                                onClick={() => setQuestionForm({ ...questionForm, correct_answer: [val], options: ['True', 'False', 'Not Given'] })}
                                                                className={`flex-1 py-4 rounded-[20px] font-black text-xs uppercase tracking-widest transition-all ${
                                                                    validationErrors.correct_answer ? 'border-rose-500 ring-2 ring-rose-500/20' : ''
                                                                } ${
                                                                    (Array.isArray(questionForm.correct_answer) ? questionForm.correct_answer.includes(val) : questionForm.correct_answer === val)
                                                                    ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/20'
                                                                    : (isDarkMode ? 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700' : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-white hover:shadow-md')
                                                                }`}
                                                            >
                                                                {val}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {validationErrors.correct_answer && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors.correct_answer}</p>}
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <input
                                                        type="text"
                                                        value={Array.isArray(questionForm.correct_answer) ? questionForm.correct_answer.join(', ') : questionForm.correct_answer}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            setQuestionForm({ 
                                                                ...questionForm, 
                                                                correct_answer: questionForm.type === 'multiple_choice' ? val.split(',').map(s => s.trim()) : val 
                                                            });
                                                        }}
                                                        className={`w-full px-8 py-5 border rounded-[24px] font-black text-sm transition-all ${
                                                            validationErrors.correct_answer ? 'border-rose-500 ring-4 ring-rose-500/10' : ''
                                                        } ${
                                                            isDarkMode
                                                            ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400 placeholder-emerald-900/30'
                                                            : 'bg-emerald-50 border-emerald-100 text-emerald-700 placeholder-emerald-200 shadow-inner'
                                                        }`}
                                                        placeholder={questionForm.type === 'multiple_choice' ? "A, B, C... or exact option text" : "Enter the exact correct answer..."}
                                                    />
                                                    {validationErrors.correct_answer && <p className="mt-1 ml-4 text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={10} /> {validationErrors.correct_answer}</p>}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Modal Footer */}
                            <div className={`px-10 py-8 flex justify-end gap-4 border-t ${
                                isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50/50 border-slate-100'
                            }`}>
                                <button
                                    onClick={() => setShowQuestionModal(false)}
                                    className={`px-8 py-4 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all ${
                                        isDarkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-white shadow-sm border border-slate-100'
                                    }`}
                                >
                                    Discard
                                </button>
                                <button
                                    onClick={async () => {
                                        const tid = toast.loading('Saving question data...');
                                        await handleSaveQuestion();
                                        toast.dismiss(tid);
                                        setShowQuestionModal(false);
                                    }}
                                    className="px-10 py-4 bg-indigo-500 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20"
                                >
                                    Save & Apply Question
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    const renderQuestionsLibrary = () => {
        return (
            <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`max-w-7xl mx-auto p-4 md:p-8 font-sans ${isDarkMode ? 'text-white' : ''}`}
            >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-500 rounded-2xl md:rounded-3xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
                            <Database size={24} className="md:w-8 md:h-8" />
                        </div>
                        <div>
                            <h2 className={`text-2xl sm:text-3xl md:text-5xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Question Library</h2>
                            <p className={`text-sm md:text-base font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Search and filter through all system questions</p>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className={`p-6 rounded-[32px] border mb-8 flex flex-col md:flex-row gap-4 items-center ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-xl shadow-indigo-100/10'}`}>
                    <div className="relative flex-1 w-full">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">
                            <Plus size={20} className="rotate-45" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search question content..."
                            value={librarySearch}
                            onChange={(e) => setLibrarySearch(e.target.value)}
                            className={`w-full pl-14 pr-6 py-4 rounded-2xl border outline-none transition-all font-medium ${
                                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white focus:ring-4 focus:ring-indigo-500/5'
                            }`}
                        />
                    </div>
                    
                    <select
                        value={libraryType}
                        onChange={(e) => setLibraryType(e.target.value)}
                        className={`px-6 py-4 rounded-2xl border outline-none transition-all font-black text-xs uppercase tracking-widest min-w-[200px] w-full md:w-auto ${
                            isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-100 focus:bg-white'
                        }`}
                    >
                        <option value="all">All Types</option>
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="true_false">True/False/NG</option>
                        <option value="fill_gap">Fill in the Gap</option>
                        <option value="essay">Essay/Writing</option>
                        <option value="speaking">Speaking</option>
                        <option value="group">Group Question</option>
                    </select>
                </div>

                {/* Questions Grid */}
                {libraryLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <p className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Fetching Questions...</p>
                    </div>
                ) : libraryQuestions.length === 0 ? (
                    <div className={`flex flex-col items-center justify-center py-20 rounded-[40px] border-2 border-dashed ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'}`}>
                        <div className="text-6xl mb-6 opacity-20">🔍</div>
                        <h3 className={`text-xl font-black mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No questions found</h3>
                        <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-6">
                            {libraryQuestions.map((question, idx) => (
                                <SortableQuestionItem
                                    key={question.id}
                                    question={question}
                                    index={idx + (libraryPagination.current_page - 1) * libraryPagination.per_page}
                                    isDarkMode={isDarkMode}
                                    passageAlignment={passageAlignment}
                                    renderFillGapWithAnswers={renderFillGapWithAnswers}
                                    setEditingQuestion={setEditingQuestion}
                                    setQuestionForm={setQuestionForm}
                                    setSubQuestions={setSubQuestions}
                                    canEdit={can('edit_questions')}
                                    canDelete={can('delete_questions')}
                                    handleDeleteQuestion={async (id) => {
                                        if (!window.confirm('Are you sure you want to delete this question? This will remove it from all tests.')) return;
                                        try {
                                            await api.delete(`/admin/questions/${id}`);
                                            setLibraryQuestions(prev => prev.filter(q => q.id !== id));
                                            toast.success('Question deleted from library');
                                        } catch (error) {
                                            console.error('Error deleting question:', error);
                                            toast.error('Failed to delete question');
                                        }
                                    }}
                                    onEdit={(q) => {
                                        setActiveSection(null); // No specific section when editing from library
                                        setShowQuestionModal(true);
                                    }}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        {libraryPagination.last_page > 1 && (
                            <div className="flex justify-center items-center gap-4 mt-12">
                                <button
                                    disabled={libraryPagination.current_page === 1}
                                    onClick={() => fetchLibraryQuestions(libraryPagination.current_page - 1)}
                                    className={`p-4 rounded-2xl border transition-all ${
                                        libraryPagination.current_page === 1
                                        ? 'opacity-30 cursor-not-allowed'
                                        : (isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50')
                                    }`}
                                >
                                    <ArrowLeft size={20} />
                                </button>
                                <span className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    Page {libraryPagination.current_page} of {libraryPagination.last_page}
                                </span>
                                <button
                                    disabled={libraryPagination.current_page === libraryPagination.last_page}
                                    onClick={() => fetchLibraryQuestions(libraryPagination.current_page + 1)}
                                    className={`p-4 rounded-2xl border transition-all ${
                                        libraryPagination.current_page === libraryPagination.last_page
                                        ? 'opacity-30 cursor-not-allowed'
                                        : (isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50')
                                    }`}
                                >
                                    <div className="rotate-180"><ArrowLeft size={20} /></div>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        );
    };

    const renderDashboard = () => {
        let modules = [
            { id: 'listening', title: 'Listening', icon: <Headphones size={32} />, color: 'from-emerald-500 to-emerald-600', description: 'Manage audio sections and questions', subLabel: 'Sections', accent: 'emerald' },
            { id: 'reading', title: 'Reading', icon: <BookOpen size={32} />, color: 'from-blue-500 to-blue-600', description: 'Manage passages and questions', subLabel: 'Passages', accent: 'blue' },
            { id: 'writing', title: 'Writing', icon: <PenTool size={32} />, color: 'from-amber-500 to-amber-600', description: 'Task 1 & Task 2', subLabel: 'Tasks', accent: 'amber' },
            { id: 'speaking', title: 'Speaking', icon: <Mic size={32} />, color: 'from-rose-500 to-rose-600', description: 'Part 1, 2 & 3', subLabel: 'Parts', accent: 'rose' }
        ];

        // Filter modules based on test format
        const format = test?.test_format || 'full';
        if (format !== 'full') {
            const partialModule = format.split('_')[1]; // e.g. 'listening' from 'partial_listening'
            if (partialModule) {
                modules = modules.filter(mod => mod.id === partialModule);
            }
        }

        return (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`max-w-7xl mx-auto p-4 md:p-8 ${isDarkMode ? 'text-white' : ''}`}
            >
                <div className="mb-10">
                    <button 
                        onClick={() => navigate('/admin/tests')} 
                        className={`group flex items-center gap-2 mb-6 transition-all px-4 py-2 rounded-xl border ${
                            isDarkMode 
                            ? 'text-slate-400 hover:text-white border-slate-700 hover:bg-slate-800' 
                            : 'text-slate-500 hover:text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-semibold text-sm">Back to All Tests</span>
                    </button>
                    
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <h2 className={`text-3xl md:text-4xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    {test?.title || 'Loading...'}
                                </h2>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                }`}>
                                    Active
                                </span>
                                {test?.test_format && (
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                        test.test_format === 'full' 
                                            ? (isDarkMode ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-100 text-indigo-700 border border-indigo-200')
                                            : (isDarkMode ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-100 text-amber-700 border border-amber-200')
                                    }`}>
                                        {test.test_format} Test
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-4">
                                <p className={`text-base font-medium flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    <Layout size={18} className="text-indigo-500" />
                                    {test?.type ? (test.type.charAt(0).toUpperCase() + test.type.slice(1) + ' Test') : 'IELTS Test'}
                                </p>
                                <span className={`w-1 h-1 rounded-full ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
                                <p className={`text-base font-medium flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    <Clock size={18} className="text-amber-500" />
                                    {test?.duration_minutes || 0} Minutes
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {modules.map((mod, idx) => {
                        const moduleSections = sections.filter(s => s.type === mod.id);
                        return (
                            <motion.div
                                key={mod.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                onClick={() => handleEnterModule(mod.id)}
                                className={`group relative overflow-hidden rounded-3xl p-1 cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl active:scale-95`}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${mod.color} opacity-90 group-hover:opacity-100 transition-opacity`} />
                                
                                <div className="relative h-full bg-black/5 backdrop-blur-[2px] p-6 flex flex-col min-h-[220px]">
                                    {/* Decorative background icon */}
                                    <div className="absolute -right-4 -bottom-4 text-white opacity-10 group-hover:scale-125 group-hover:-rotate-12 transition-all duration-500">
                                        {React.cloneElement(mod.icon, { size: 120 })}
                                    </div>

                                    <div className="flex items-start justify-between mb-auto">
                                        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30 shadow-inner">
                                            {React.cloneElement(mod.icon, { size: 28, className: "text-white" })}
                                        </div>
                                        <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
                                            <span className="text-white text-[11px] font-black uppercase tracking-wider">
                                                {moduleSections.length} {mod.subLabel}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-8 space-y-1">
                                        <h3 className="text-2xl font-black text-white tracking-tight">{mod.title}</h3>
                                        <p className="text-white/70 text-sm font-medium leading-tight pr-8">{mod.description}</p>
                                    </div>

                                    <div className="mt-6 flex items-center text-xs font-black text-white uppercase tracking-widest group-hover:gap-3 gap-2 transition-all">
                                        <span>Manage Module</span>
                                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                            <ArrowLeft size={14} className="rotate-180" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                <div className={`rounded-[32px] border p-8 md:p-10 transition-all ${
                    isDarkMode 
                    ? 'bg-slate-900/50 border-slate-800 shadow-2xl shadow-black/50' 
                    : 'bg-white border-slate-100 shadow-xl shadow-indigo-100/20'
                }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
                        <div className="space-y-1">
                            <h4 className={`text-xl font-black tracking-tight flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                                    <Layout size={24} />
                                </div>
                                Test Configuration
                            </h4>
                            <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Overall statistics and global settings for this practice test</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { label: 'Total Sections', value: sections.length, icon: <FileText className="text-blue-500" />, sub: 'Across all modules' },
                            { label: 'Total Questions', value: sections.reduce((acc, s) => acc + (s.questions_count || 0), 0), icon: <Type className="text-emerald-500" />, sub: 'Gradable items' },
                            { label: 'Total Duration', value: `${sections.reduce((acc, s) => acc + (s.duration_minutes || 0), 0)}m`, icon: <Clock className="text-amber-500" />, sub: 'Time limit' },
                            { label: 'Max Score', value: sections.reduce((acc, s) => acc + (s.total_marks || 0), 0), icon: <Award className="text-rose-500" />, sub: 'Total raw marks' }
                        ].map((stat, i) => (
                            <div key={i} className={`group p-6 rounded-3xl transition-all border ${
                                isDarkMode 
                                ? 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600' 
                                : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-lg hover:border-transparent'
                            }`}>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-slate-900/50' : 'bg-white shadow-sm'}`}>
                                        {React.cloneElement(stat.icon, { size: 20 })}
                                    </div>
                                    <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                        {stat.label}
                                    </p>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <p className={`text-3xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        {stat.value}
                                    </p>
                                    <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                        {stat.sub}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Quick Actions / New Features */}
                    <div className="mt-12">
                        <div className="flex items-center gap-4 mb-6">
                            <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                <Layers size={20} />
                            </div>
                            <h4 className={`text-lg font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Quick Actions</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <button
                                onClick={() => setCurrentView('questions_library')}
                                className={`flex items-center gap-6 p-6 rounded-[32px] border transition-all text-left group ${
                                    isDarkMode 
                                    ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800' 
                                    : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/20'
                                }`}
                            >
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
                                    isDarkMode ? 'bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white' : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-500 group-hover:text-white'
                                }`}>
                                    <Database size={28} />
                                </div>
                                <div>
                                    <h5 className={`text-xl font-black mb-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Question Library</h5>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Browse, search, and manage all questions across all tests.</p>
                                </div>
                                <div className="ml-auto p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-indigo-500 transition-all">
                                    <Plus size={20} className="rotate-[-45deg]" />
                                </div>
                            </button>

                            <button
                                onClick={() => setShowBulkModal(true)}
                                className={`flex items-center gap-6 p-6 rounded-[32px] border transition-all text-left group ${
                                    isDarkMode 
                                    ? 'bg-slate-900/40 border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800' 
                                    : 'bg-white border-slate-100 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-100/20'
                                }`}
                            >
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
                                    isDarkMode ? 'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white' : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white'
                                }`}>
                                    <UploadCloud size={28} />
                                </div>
                                <div>
                                    <h5 className={`text-xl font-black mb-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Bulk Import</h5>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Import questions from Excel, CSV, or the Question Bank.</p>
                                </div>
                                <div className="ml-auto p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-emerald-500 transition-all">
                                    <Plus size={20} className="rotate-[-45deg]" />
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    };

    const handleOpenSpeakingModal = async (section) => {
        let targetSection = section;
        if (section.isTemp) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }
            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            targetSection = await initSection({
                title: section.title,
                content: 'Speaking Part Instructions',
                type: 'speaking',
                order: section.order,
                duration_minutes: section.order === 1 ? 5 : section.order === 2 ? 4 : 5,
                total_marks: 10
            });
            if (!targetSection) return;
        }

        setActiveSection(targetSection);
        setShowQuestionModal(true);
        // Reset form
        setQuestionForm({
            type: 'speaking',
            content: '',
            options: [],
            correct_answer: '',
            marks: 1,
            explanation: ''
        });
        setSubQuestions([]);
        setQuestionImage(null);
        setEditingQuestion(null);
    };

    const handleEnterSpeakingEditor = async (section) => {
        let targetSection = section;
        if (section.isTemp) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }
            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            targetSection = await initSection({
                title: `Speaking Part ${section.order}`,
                content: 'Speaking Part Instructions',
                type: 'speaking',
                order: section.order,
                duration_minutes: section.order === 1 ? 5 : section.order === 2 ? 4 : 5,
                total_marks: 10
            });
            if (!targetSection) return;
        }

        setActiveSection(targetSection);
        setSectionForm({
            id: targetSection.id,
            title: targetSection.title,
            content: targetSection.content || '',
            type: targetSection.type,
            order: targetSection.order,
            duration_minutes: targetSection.duration_minutes || 5,
            total_marks: targetSection.total_marks || 10
        });
        setEditingQuestion(null);
        resetQuestionForm();
        setCurrentView('speaking_editor');
    };

    const renderSpeakingView = () => {
        const speakingSections = sections.filter(s => s.type === 'speaking').sort((a, b) => a.order - b.order);

        const displaySections = [1, 2, 3].map(order => {
            const existing = speakingSections.find(s => s.order === order);
            return existing || { id: `temp-speaking-${order}`, order, title: `Part ${order}`, type: 'speaking', isTemp: true };
        });

        return (
            <div className={`max-w-5xl mx-auto p-4 md:p-8 font-sans ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                <div className="mb-6 md:mb-8">
                    <button onClick={() => setCurrentView('dashboard')} className={`flex items-center gap-2 mb-4 transition-colors font-medium ${isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
                        <ArrowLeft size={20} /> Back to Test
                    </button>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl md:text-3xl">🎙️</span>
                        <h2 className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Speaking Module</h2>
                    </div>
                    <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} font-medium text-sm md:text-base`}>3 Parts • 11-14 minutes</p>
                </div>

                <div className="space-y-4 md:space-y-6">
                    {displaySections.map((section) => (
                        <div key={section.id} className={`rounded-2xl p-4 md:p-6 shadow-sm border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
                                <div>
                                    <h3 className={`text-xl font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Part {section.order}</h3>
                                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {section.order === 1 ? 'Introduction and Interview (4-5 minutes)' :
                                            section.order === 2 ? 'Individual Long Turn (3-4 minutes)' :
                                                'Two-way Discussion (4-5 minutes)'}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${isDarkMode ? 'bg-rose-900/30 text-rose-400' : 'bg-rose-100 text-rose-700'}`}>
                                        {section.questions_count || 0} Questions
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <button
                                    onClick={() => handleOpenSpeakingWizard(section)}
                                    className={`w-full py-4 px-6 border font-black rounded-2xl transition-all flex items-center justify-center gap-3 text-sm tracking-widest uppercase shadow-sm ${isDarkMode
                                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white hover:border-indigo-500/50'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-indigo-300'
                                        }`}
                                >
                                    <Edit2 size={18} className="text-indigo-500" /> 
                                    {section.isTemp ? 'Initialize & Build Structure' : 'Manage Module Content'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Use the shared Question Modal */}
                {renderQuestionModal()}
            </div>
        );
    };

    const handleEnterPassage = async (section) => {
        let targetSection = section;
        if (section.isTemp) {
            // Check test format limits
            const currentFormat = test?.test_format || 'full';
            
            if (currentFormat.startsWith('partial') && sections.length >= 4) {
                toast.error('Partial tests are limited to 4 sections (1 module) only.');
                return;
            }

            if (currentFormat === 'full' && sections.length >= 12) {
                toast.error('Full IELTS tests are limited to 12 sections total.');
                return;
            }

            targetSection = await initSection({
                title: `Passage ${section.order}`,
                content: '', // Empty content for reading passage initially
                type: 'reading',
                order: section.order,
                duration_minutes: 20, // Standard 20 mins per passage
                total_marks: 13 // Approx 13-14 marks per passage (40 total)
            });
            if (!targetSection) return;
        }

        setActiveSection(targetSection);
        // Sync section form with active section data to ensure save works correctly
        setSectionForm({
            id: targetSection.id,
            title: targetSection.title,
            content: targetSection.content || '',
            type: targetSection.type,
            order: targetSection.order,
            duration_minutes: targetSection.duration_minutes || 20,
            total_marks: targetSection.total_marks || 13
        });
        setEditingQuestion(null);
        resetQuestionForm();
        setCurrentView('reading_editor');
    };

    const handleOpenSectionEdit = (section) => {
        setSectionEditForm({
            id: section.id,
            title: section.title,
            content: section.content || '',
            type: section.type,
            duration_minutes: section.duration_minutes || (section.type === 'listening' ? 10 : section.type === 'speaking' ? 5 : 20),
            total_marks: section.total_marks || (section.type === 'listening' ? 10 : section.type === 'speaking' ? 10 : 13)
        });
        setShowSectionEditModal(true);
    };

    const handleUpdateSection = async (overrides = null) => {
        const dataToSave = overrides || sectionEditForm;

        if (!dataToSave.title.trim()) {
            toast.error('Section title is required');
            return;
        }

        const toastId = toast.loading('Updating section...');
        try {
            const response = await api.put(`/admin/sections/${dataToSave.id}`, {
                title: dataToSave.title,
                content: dataToSave.content,
                duration_minutes: dataToSave.duration_minutes,
                total_marks: dataToSave.total_marks
            });

            const updatedSection = response.data.section;
            setSections(prev => prev.map(s => s.id === updatedSection.id ? updatedSection : s));
            if (activeSection?.id === updatedSection.id) {
                setActiveSection(updatedSection);
                // Sync sectionForm as well if it's the active section
                setSectionForm({
                    id: updatedSection.id,
                    title: updatedSection.title,
                    content: updatedSection.content || '',
                    type: updatedSection.type,
                    order: updatedSection.order,
                    duration_minutes: updatedSection.duration_minutes,
                    total_marks: updatedSection.total_marks
                });
            }
            
            setShowSectionEditModal(false);
            toast.success('Section updated successfully', { id: toastId });
        } catch (error) {
            console.error(error);
            toast.error('Failed to update section', { id: toastId });
        }
    };

    const renderReadingView = () => {
        // We expect 3 passages for a standard IELTS Reading test
        const readingSections = sections.filter(s => s.type === 'reading');

        // Helper to ensure we have 3 slots (filled or empty)
        const passages = [1, 2, 3].map(order => {
            const existing = readingSections.find(s => s.order === order);
            return existing || {
                id: `temp-reading-${order}`,
                order: order,
                title: `Passage ${order}`,
                type: 'reading',
                isTemp: true,
                content: '',
                questions: []
            };
        });

        return (
            <div className={`max-w-7xl mx-auto p-4 md:p-8 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                <div className="mb-8 md:mb-12">
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 md:gap-6 text-center sm:text-left">
                        <div className={`p-3 md:p-5 rounded-xl md:rounded-3xl shrink-0 ${isDarkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                            <BookOpen size={28} className="md:w-10 md:h-10" />
                        </div>
                        <div>
                            <h2 className={`text-2xl sm:text-3xl md:text-5xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Reading Module</h2>
                            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} font-medium text-xs md:text-base`}>3 Passages • 40 Questions Total • 60 minutes</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6 md:space-y-8">
                    {passages.map((passage) => (
                        <div key={passage.id} className={`rounded-2xl md:rounded-[32px] p-6 md:p-8 border shadow-sm hover:shadow-md transition-all ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 md:mb-8">
                                <div className="min-w-0 flex-1">
                                    <h3 className={`text-lg sm:text-xl md:text-2xl font-black mb-1 md:mb-2 truncate ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{passage.title}</h3>
                                    <p className={`text-[10px] sm:text-xs md:text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {passage.isTemp || !passage.content
                                            ? "No passage text yet"
                                            : "Passage text added"
                                        }
                                    </p>
                                </div>
                                <span className={`px-2 sm:px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[7px] sm:text-[8px] md:text-[10px] font-black uppercase tracking-widest shrink-0 ${isDarkMode ? 'bg-blue-900/30 text-blue-400 border border-blue-500/20' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                                    {passage.questions_count || 0} Questions
                                </span>
                            </div>

                            <div className="space-y-3 md:space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-5">
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleEnterPassage(passage)}
                                        className={`w-full py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 md:gap-3 ${isDarkMode
                                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20'
                                            : 'bg-slate-900 text-white hover:bg-slate-800 shadow-xl'
                                            }`}
                                    >
                                        {passage.isTemp || !passage.content ? <Plus size={18} /> : <FileText size={18} />}
                                        <span className="truncate">{passage.isTemp || !passage.content ? "Add Passage" : "Edit Passage"}</span>
                                    </motion.button>

                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleEnterPassage(passage)}
                                        className={`w-full py-3.5 md:py-4 border-2 border-dashed rounded-xl md:rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 md:gap-3 ${isDarkMode
                                            ? 'border-slate-700 hover:border-blue-500/50 hover:bg-blue-900/10 text-slate-500 hover:text-blue-400'
                                            : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-500 hover:text-blue-600'
                                            } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!can('create_questions')}
                                    >
                                        <Plus size={18} /> <span className="truncate">Add Question</span>
                                    </motion.button>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleEnterPassage(passage)}
                                        className={`py-3.5 md:py-4 border font-black rounded-xl md:rounded-2xl transition-all flex items-center justify-center gap-2 md:gap-3 text-[10px] sm:text-[11px] uppercase tracking-widest ${isDarkMode
                                            ? 'border-indigo-500/30 bg-indigo-900/20 text-indigo-400 hover:bg-indigo-900/40'
                                            : 'border-indigo-100 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                            }`}
                                    >
                                        <FileText size={18} /> Manage ({passage.questions_count})
                                    </motion.button>

                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setActiveSection(passage);
                                            setBulkStep('config');
                                            setShowBulkModal(true);
                                        }}
                                        className={`py-3.5 md:py-4 border font-black rounded-xl md:rounded-2xl transition-all flex items-center justify-center gap-2 md:gap-3 text-[10px] sm:text-[11px] uppercase tracking-widest ${isDarkMode
                                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
                                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 shadow-xl shadow-indigo-100/10'
                                            } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!can('create_questions')}
                                    >
                                        <Layers size={18} /> Bulk Add
                                    </motion.button>
                                </div>

                                {!passage.isTemp && (
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleOpenSectionEdit(passage)}
                                        className={`w-full py-3.5 md:py-4 border font-black rounded-xl md:rounded-2xl transition-all flex items-center justify-center gap-2 md:gap-3 text-[10px] sm:text-[11px] uppercase tracking-widest ${isDarkMode
                                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20'
                                            : 'bg-amber-50 text-amber-600 border border-amber-100 hover:bg-amber-100 shadow-xl shadow-amber-100/10'
                                            }`}
                                    >
                                        <Edit size={18} /> Edit Passage Info
                                    </motion.button>
                                )}

                                <div className={`flex items-center justify-center text-[8px] sm:text-[9px] md:text-xs font-black uppercase tracking-widest py-1 md:py-2 px-3 rounded-lg ${isDarkMode ? 'text-slate-500 bg-slate-800/50' : 'text-slate-400 bg-slate-50/50'}`}>
                                    <span className="text-center">{(!passage.questions_count || passage.questions_count === 0) ? "Pro Tip: Add passage text before questions" : `${passage.questions_count} questions configured for this passage`}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderEditor = () => {
        const editorType = currentView === 'reading_editor' ? 'reading' :
            currentView === 'speaking_editor' ? 'speaking' :
                currentView;

        return (
            <div className={`max-w-full mx-auto h-full flex flex-col px-4 lg:px-8 py-6 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                {/* Editor Content */}
                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left: Passage/Content Editor */}
                    <div className={`col-span-1 lg:col-span-6 rounded-2xl shadow-sm border flex flex-col overflow-hidden h-[500px] lg:h-full ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                        }`}>
                        <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'
                            }`}>
                            <div className={`flex items-center gap-2 font-bold text-lg ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                    <Layout size={20} />
                                </div>
                                {editorType === 'reading' ? 'Passage Content' :
                                    editorType === 'listening' ? 'Audio & Transcript' :
                                        editorType === 'speaking' ? 'Speaking Prompts' :
                                            'Section Content'}
                            </div>
                        </div>
                        <div className={`p-6 space-y-6 overflow-y-auto flex-1 ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
                            {editorType === 'listening' && (
                                <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-indigo-50/30 border-indigo-100'}`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                                                <Volume2 size={20} />
                                            </div>
                                            <div>
                                                <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Audio Resource</h4>
                                                <p className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>MP3, WAV, M4A up to 20MB</p>
                                            </div>
                                        </div>
                                        {activeSection?.resources && (
                                            <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Live</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="flex flex-col gap-4">
                                        {activeSection?.resources && (
                                            <audio 
                                                src={getFullUrl(Array.isArray(activeSection.resources) ? activeSection.resources[0] : activeSection.resources)} 
                                                controls 
                                                className="w-full h-10"
                                            />
                                        )}
                                        <div className="flex items-center gap-3">
                                            <input
                                                id="editor-audio-upload"
                                                type="file"
                                                accept="audio/*"
                                                className="hidden"
                                                onChange={(e) => handleAudioUpload(e, activeSection)}
                                            />
                                            <label
                                                htmlFor="editor-audio-upload"
                                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${
                                                    isDarkMode 
                                                        ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/20' 
                                                        : 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50 shadow-sm'
                                                }`}
                                            >
                                                <UploadCloud size={16} />
                                                {activeSection?.resources ? 'Replace Audio' : 'Upload Audio'}
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div>
                                <label className={`block text-sm font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Section Title</label>
                                <input
                                    type="text"
                                    value={sectionForm.title}
                                    onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium text-lg transition-all shadow-sm ${isDarkMode
                                        ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                                        : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                                        }`}
                                    placeholder={`e.g., ${editorType.charAt(0).toUpperCase() + editorType.slice(1)} Section 1`}
                                />
                            </div>
                            <div className="flex-1 flex flex-col">
                                <div className="flex items-center justify-between mb-2">
                                    <label className={`text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Content Body</label>
                                    <div className={`flex items-center gap-1 p-1 rounded-lg border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                                        <button
                                            onClick={() => setPassageAlignment('left')}
                                            className={`p-1.5 rounded-md transition-all ${passageAlignment === 'left' ? 'bg-indigo-600 text-white' : (isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100')}`}
                                            title="Align Left"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="17" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="17" y1="18" x2="3" y2="18"></line></svg>
                                        </button>
                                        <button
                                            onClick={() => setPassageAlignment('center')}
                                            className={`p-1.5 rounded-md transition-all ${passageAlignment === 'center' ? 'bg-indigo-600 text-white' : (isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100')}`}
                                            title="Align Center"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="10" x2="6" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="18" y1="18" x2="6" y2="18"></line></svg>
                                        </button>
                                        <button
                                            onClick={() => setPassageAlignment('right')}
                                            className={`p-1.5 rounded-md transition-all ${passageAlignment === 'right' ? 'bg-indigo-600 text-white' : (isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100')}`}
                                            title="Align Right"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="7" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="7" y2="18"></line></svg>
                                        </button>
                                        <button
                                            onClick={() => setPassageAlignment('justify')}
                                            className={`p-1.5 rounded-md transition-all ${passageAlignment === 'justify' ? 'bg-indigo-600 text-white' : (isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100')}`}
                                            title="Justify"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line></svg>
                                        </button>
                                        <div className={`w-px h-4 mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                                        <select
                                            value={passageFontSize}
                                            onChange={(e) => setPassageFontSize(e.target.value)}
                                            className={`text-xs font-bold bg-transparent outline-none cursor-pointer ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}
                                            title="Font Size"
                                        >
                                            <option value="text-sm">Small</option>
                                            <option value="text-base">Normal</option>
                                            <option value="text-lg">Large</option>
                                            <option value="text-xl">X-Large</option>
                                        </select>
                                        <div className={`w-px h-4 mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                                        <select
                                            value={passageLineHeight}
                                            onChange={(e) => setPassageLineHeight(e.target.value)}
                                            className={`text-xs font-bold bg-transparent outline-none cursor-pointer ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}
                                            title="Line Height"
                                        >
                                            <option value="leading-normal">Normal</option>
                                            <option value="leading-relaxed">Relaxed</option>
                                            <option value="leading-loose">Loose</option>
                                        </select>
                                        <div className={`w-px h-4 mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                                        <button
                                            onClick={() => setShowPassagePreview(!showPassagePreview)}
                                            className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${showPassagePreview ? 'bg-indigo-600 text-white' : (isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100')}`}
                                        >
                                            {showPassagePreview ? 'Edit View' : 'Preview View'}
                                        </button>
                                    </div>
                                </div>
                                {showPassagePreview ? (
                                    <div className={`w-full px-4 py-6 md:px-8 md:py-10 border rounded-xl overflow-y-auto min-h-[500px] font-serif transition-all shadow-inner whitespace-pre-wrap ${passageAlignment === 'justify' ? 'text-justify' : `text-${passageAlignment}`} ${passageFontSize} ${passageLineHeight} ${isDarkMode
                                        ? 'bg-slate-800 border-slate-700 text-slate-200'
                                        : 'bg-white border-slate-200 text-slate-800'
                                        }`}>
                                        {sectionForm.content || "No content to preview."}
                                    </div>
                                ) : (
                                    <textarea
                                        value={sectionForm.content || ''}
                                        onChange={(e) => setSectionForm({ ...sectionForm, content: e.target.value })}
                                        className={`w-full px-5 py-5 border rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none min-h-[500px] font-serif resize-y transition-all shadow-sm ${passageAlignment === 'justify' ? 'text-justify' : `text-${passageAlignment}`} ${passageFontSize} ${passageLineHeight} ${isDarkMode
                                            ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                                            : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                                            }`}
                                        placeholder={editorType === 'reading' ? "Paste reading passage here..." : "Enter transcript or instructions..."}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Questions & Builder */}
                    <div id="questions-container" className="col-span-1 lg:col-span-6 flex flex-col gap-6 h-full overflow-y-auto pr-2 pb-20 lg:pb-32">
                        {/* Questions List */}
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center justify-between pb-2">
                                <h3 className={`text-xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                    Questions
                                    <span className={`text-sm font-medium px-3 py-1 rounded-full ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                        {questions.length} total
                                    </span>
                                </h3>
                                <button
                                    onClick={() => {
                                        setBulkStep('config');
                                        setShowBulkModal(true);
                                    }}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                        isDarkMode
                                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
                                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100'
                                    } ${!can('create_questions') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    disabled={!can('create_questions')}
                                >
                                    <Layers size={14} /> Bulk Add
                                </button>
                            </div>

                            {loadingQuestions ? (
                                <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div></div>
                            ) : (
                                <div className="space-y-4">
                                    <DndContext
                                        sensors={sensors}
                                        collisionDetection={closestCenter}
                                        onDragEnd={handleDragEnd}
                                    >
                                        <SortableContext
                                            items={(questions || []).map(q => q.id)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            {(questions || []).length === 0 ? (
                                                <div className={`p-12 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${isDarkMode ? 'bg-slate-800 text-slate-700' : 'bg-slate-50 text-slate-200'}`}>
                                                        <Type size={32} />
                                                    </div>
                                                    <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-400'}`}>No Questions Yet</h3>
                                                    <p className={`text-sm max-w-xs ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                                        Start by adding your first question to this section using the form below.
                                                    </p>
                                                </div>
                                            ) : (
                                                (questions || []).map((question, index) => (
                                                    <SortableQuestionItem
                                                        key={question.id}
                                                        question={question}
                                                        index={index}
                                                        isDarkMode={isDarkMode}
                                                        passageAlignment={passageAlignment}
                                                        renderFillGapWithAnswers={renderFillGapWithAnswers}
                                                        setEditingQuestion={setEditingQuestion}
                                                        setQuestionForm={setQuestionForm}
                                                        setSubQuestions={setSubQuestions}
                                                        canEdit={can('edit_questions')}
                                                        canDelete={can('delete_questions')}
                                                        handleDeleteQuestion={handleDeleteQuestion}
                                                        onEdit={() => {
                                                            setActiveSection(activeSection);
                                                            setShowQuestionModal(true);
                                                        }}
                                                    />
                                                ))
                                            )}
                                        </SortableContext>
                                    </DndContext>
                                </div>
                            )}
                        </div>

                        {/* Inline Add Question Form */}
                        <div id="inline-question-form" className={`rounded-2xl shadow-xl border overflow-hidden mb-12 transition-all ${isDarkMode ? 'bg-slate-800 border-slate-700 shadow-slate-900' : 'bg-white shadow-indigo-200/50 border-indigo-100'}`}>
                            <div className={`px-6 md:px-8 py-5 md:py-6 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-indigo-600 border-indigo-600'}`}>
                                <div className="flex items-center gap-3 md:gap-4">
                                    <div className={`p-2.5 md:p-3 rounded-xl shadow-sm shrink-0 ${editingQuestion ? (isDarkMode ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-500 text-white') : (isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-white/20 text-white backdrop-blur-sm')}`}>
                                        {editingQuestion ? <Edit size={22} /> : <Plus size={22} />}
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className={`font-black text-lg md:text-xl truncate ${isDarkMode ? 'text-white' : 'text-white'}`}>{editingQuestion ? 'Edit Question' : currentView === 'writing' ? 'New Writing Task' : 'Add New Question'}</h4>
                                        <p className={`text-[10px] md:text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-indigo-100'}`}>Fill in the details below to create a new question</p>
                                    </div>
                                </div>
                                {editingQuestion && (
                                    <button onClick={() => { setEditingQuestion(null); resetQuestionForm(); }} className={`text-[10px] font-black px-4 py-2 rounded-lg transition-colors uppercase tracking-widest w-full sm:w-auto ${isDarkMode ? 'text-slate-400 hover:text-white bg-slate-700 hover:bg-slate-600' : 'text-white hover:text-indigo-100 bg-indigo-700 hover:bg-indigo-800 shadow-sm shadow-indigo-200'}`}>Cancel Edit</button>
                                )}
                            </div>
                            <div className="p-8 lg:p-10">
                                <div className="grid grid-cols-12 gap-8">
                                    {currentView !== 'writing' && currentView !== 'speaking_editor' && (
                                        <>
                                            <div className="col-span-12 md:col-span-4">
                                                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Question Type</label>
                                                <div className="relative">
                                                    <select
                                                        value={questionForm.type}
                                                        onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value })}
                                                        className={`w-full px-4 py-3.5 border rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-medium appearance-none cursor-pointer transition-all ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white focus:bg-white'}`}
                                                    >
                                                        <option value="multiple_choice">Multiple Choice</option>
                                                        <option value="true_false">True / False</option>
                                                        <option value="fill_gap">Fill Gap</option>
                                                        <option value="group">Question Set (Group)</option>
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                        <ChevronDown size={16} />
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {currentView === 'speaking_editor' && (
                                        <div className="col-span-12 md:col-span-4">
                                            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Question Type</label>
                                            <div className="relative">
                                                <select
                                                    value={questionForm.type}
                                                    onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value })}
                                                    className={`w-full px-4 py-3.5 border rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-medium appearance-none cursor-pointer transition-all ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white focus:bg-white'}`}
                                                >
                                                    <option value="speaking">Speaking Prompt</option>
                                                    <option value="group">Question Set (Group)</option>
                                                </select>
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                    <ChevronDown size={16} />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="col-span-12 md:col-span-3">
                                        <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Marks</label>
                                        <input
                                            type="number"
                                            value={questionForm.marks}
                                            onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
                                            className={`w-full px-4 py-3.5 border rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-medium transition-all ${validationErrors.marks ? 'border-rose-500' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white focus:bg-white'}`}
                                            disabled={questionForm.type === 'group'}
                                        />
                                        {validationErrors.marks && <p className="mt-1 text-xs font-bold text-rose-500 uppercase tracking-tighter">{validationErrors.marks}</p>}
                                    </div>
                                    <div className="col-span-12">
                                        <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {currentView === 'writing' ? 'Task Prompt / Instruction' : questionForm.type === 'group' ? 'Instruction / Context' : 'Question'}
                                        </label>
                                        <div className="relative">
                                            <textarea
                                                value={questionForm.content}
                                                onChange={(e) => setQuestionForm({ ...questionForm, content: e.target.value })}
                                                className={`w-full px-4 py-4 border rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none min-h-[6rem] resize-y font-medium transition-all shadow-sm ${validationErrors.content ? 'border-rose-500 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white focus:bg-white placeholder-slate-400'}`}
                                                placeholder={questionForm.type === 'group' ? "e.g. Questions 1-6\nReading Passage 1 has eight paragraphs..." : "Enter question text..."}
                                                name="inlineQuestionText"
                                            />
                                            {validationErrors.content && <p className="mt-1 text-xs font-bold text-rose-500 uppercase tracking-tighter">{validationErrors.content}</p>}
                                            {questionForm.type === 'fill_gap' && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const textarea = document.querySelector('textarea[name="inlineQuestionText"]');
                                                        if (textarea) {
                                                            const start = textarea.selectionStart;
                                                            const end = textarea.selectionEnd;
                                                            const text = questionForm.content;
                                                            const newText = text.substring(0, start) + '[...]' + text.substring(end);
                                                            setQuestionForm(prev => ({ ...prev, content: newText }));
                                                            setTimeout(() => {
                                                                textarea.focus();
                                                                textarea.setSelectionRange(start + 5, start + 5);
                                                            }, 0);
                                                        }
                                                    }}
                                                    className={`absolute bottom-3 right-3 text-xs px-3 py-1.5 rounded-lg border transition-colors font-bold uppercase tracking-wider ${isDarkMode
                                                        ? 'bg-indigo-900/30 text-indigo-400 border-indigo-800 hover:bg-indigo-900/50'
                                                        : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
                                                        }`}
                                                >
                                                    + Insert Gap
                                                </button>
                                            )}
                                        </div>

                                        {/* Multi-language Translations */}
                                        <div className="mt-6 space-y-3">
                                            <label className={`block text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Translations (Multi-language)</label>
                                            <div className={`rounded-xl p-4 border ${isDarkMode ? 'bg-slate-700/30 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                                                <div className="space-y-3">
                                                    {Object.entries(questionForm.translations || {}).map(([lang, text]) => (
                                                        <div key={lang} className="flex gap-3 items-start">
                                                            <div className="flex-1 space-y-1">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{lang}</span>
                                                                    <button 
                                                                        onClick={() => {
                                                                            const newTrans = { ...questionForm.translations };
                                                                            delete newTrans[lang];
                                                                            setQuestionForm({ ...questionForm, translations: newTrans });
                                                                        }}
                                                                        className="text-slate-400 hover:text-rose-500 transition-colors"
                                                                    >
                                                                        <Trash2 size={12} />
                                                                    </button>
                                                                </div>
                                                                <textarea
                                                                    value={text}
                                                                    onChange={(e) => {
                                                                        setQuestionForm({
                                                                            ...questionForm,
                                                                            translations: {
                                                                                ...questionForm.translations,
                                                                                [lang]: e.target.value
                                                                            }
                                                                        });
                                                                    }}
                                                                    rows={2}
                                                                    className={`w-full px-3 py-2 rounded-lg font-medium outline-none text-xs ${
                                                                        isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900 shadow-sm focus:border-indigo-500'
                                                                    }`}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                    
                                                    <div className="flex gap-3">
                                                        <select 
                                                            id="inlineNewLangSelect"
                                                            className={`px-3 py-2 rounded-lg font-bold text-xs outline-none ${
                                                                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                                                            }`}
                                                        >
                                                            <option value="bn">Bengali</option>
                                                            <option value="es">Spanish</option>
                                                            <option value="fr">French</option>
                                                            <option value="de">German</option>
                                                            <option value="zh">Chinese</option>
                                                        </select>
                                                        <button
                                                            onClick={() => {
                                                                const lang = document.getElementById('inlineNewLangSelect').value;
                                                                if (questionForm.translations[lang] !== undefined) {
                                                                    toast.error('Language already added');
                                                                    return;
                                                                }
                                                                setQuestionForm({
                                                                    ...questionForm,
                                                                    translations: {
                                                                        ...questionForm.translations,
                                                                        [lang]: ''
                                                                    }
                                                                });
                                                            }}
                                                            className={`flex-1 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${
                                                                isDarkMode ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                                            }`}
                                                        >
                                                            + Add Language Translation
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {questionForm.type === 'speaking' && (
                                            <div className="col-span-12 space-y-4">
                                                <div className={`rounded-xl p-4 border ${isDarkMode ? 'bg-rose-900/20 border-rose-900/30' : 'bg-rose-50 border-rose-100'}`}>
                                                    <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-rose-400' : 'text-rose-800'}`}>Speaking Prompt Details</label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className={`block text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Preparation Time (sec)</label>
                                                            <input
                                                                type="number"
                                                                value={questionForm.options?.[0] || 60}
                                                                onChange={(e) => {
                                                                    const newOpts = [...(questionForm.options || [])];
                                                                    newOpts[0] = e.target.value;
                                                                    setQuestionForm({ ...questionForm, options: newOpts });
                                                                }}
                                                                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none transition-colors ${isDarkMode
                                                                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:ring-rose-500/20'
                                                                    : 'bg-white border-slate-200 text-slate-800 focus:ring-rose-500/20'
                                                                    }`}
                                                                placeholder="60"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className={`block text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Response Time (sec)</label>
                                                            <input
                                                                type="number"
                                                                value={questionForm.options?.[1] || 120}
                                                                onChange={(e) => {
                                                                    const newOpts = [...(questionForm.options || [])];
                                                                    newOpts[1] = e.target.value;
                                                                    setQuestionForm({ ...questionForm, options: newOpts });
                                                                }}
                                                                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none transition-colors ${isDarkMode
                                                                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:ring-rose-500/20'
                                                                    : 'bg-white border-slate-200 text-slate-800 focus:ring-rose-500/20'
                                                                    }`}
                                                                placeholder="120"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="mt-3">
                                                        <label className={`block text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Prompt Audio (Optional)</label>
                                                        <input
                                                            type="file"
                                                            accept="audio/*"
                                                            onChange={(e) => setQuestionImage(e.target.files[0])}
                                                            className={`w-full px-3 py-2 border rounded-lg text-xs transition-colors ${isDarkMode
                                                                ? 'bg-slate-700 border-slate-600 text-slate-400 file:bg-rose-900/30 file:text-rose-400'
                                                                : 'bg-white border-slate-200 text-slate-500 file:bg-rose-50 file:text-rose-700'
                                                                } file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold hover:file:bg-opacity-80`}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Image Upload for Writing */}
                                        {currentView === 'writing' && (
                                            <div className="mt-6">
                                                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Upload Image (Chart/Graph)</label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => setQuestionImage(e.target.files[0])}
                                                    className={`w-full px-4 py-3.5 border rounded-xl text-sm transition-all ${isDarkMode
                                                        ? 'bg-slate-700 border-slate-600 text-slate-400 file:bg-indigo-900/30 file:text-indigo-400 hover:bg-slate-600'
                                                        : 'bg-slate-50 border-slate-200 text-slate-500 file:bg-indigo-50 file:text-indigo-700 hover:bg-white'
                                                        } file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold hover:file:bg-opacity-80`}
                                                />
                                                {editingQuestion && editingQuestion.media_url && !questionImage && (
                                                    <div className={`mt-2 text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                        Current Image: <a href={editingQuestion.media_url} target="_blank" rel="noreferrer" className={`underline font-bold ${isDarkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'}`}>View</a>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Group Builder */}
                                    {questionForm.type === 'group' && (
                                        <div className={`col-span-12 p-6 rounded-2xl border space-y-6 ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50/50 border-slate-200/60'}`}>
                                            <div className="flex justify-between items-center">
                                                <label className={`block text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Sub Questions</label>
                                                <button type="button" onClick={handleAddSubQuestion} className={`text-xs font-bold hover:underline ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>+ Add Sub-Question</button>
                                            </div>

                                            {(subQuestions || []).map((sub, idx) => (
                                                <div key={idx} className={`p-4 rounded-xl border shadow-sm space-y-4 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs font-bold text-slate-400">Q{idx + 1}</span>
                                                        <button type="button" onClick={() => handleRemoveSubQuestion(idx)} className="text-rose-500 hover:text-rose-700 transition-colors"><Trash2 size={16} /></button>
                                                    </div>
                                                    <div className="grid grid-cols-12 gap-4">
                                                        <div className="col-span-12 md:col-span-4">
                                                            <select
                                                                value={sub.type}
                                                                onChange={(e) => handleSubQuestionChange(idx, 'type', e.target.value)}
                                                                className={`w-full text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.type`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                            >
                                                                <option value="multiple_choice">MCQ</option>
                                                                <option value="fill_gap">Fill Gap</option>
                                                                <option value="true_false">True/False</option>
                                                                <option value="matching">Matching</option>
                                                            </select>
                                                            {validationErrors[`sub_questions.${idx}.type`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.type`][0]}</p>}
                                                        </div>
                                                        <div className="col-span-12 md:col-span-2">
                                                            <input
                                                                type="number"
                                                                value={sub.marks}
                                                                onChange={(e) => handleSubQuestionChange(idx, 'marks', e.target.value)}
                                                                className={`w-full text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.marks`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                                placeholder="Marks"
                                                            />
                                                            {validationErrors[`sub_questions.${idx}.marks`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.marks`][0]}</p>}
                                                        </div>
                                                        <div className="col-span-12 md:col-span-6">
                                                            <input
                                                                type="text"
                                                                value={sub.content}
                                                                onChange={(e) => handleSubQuestionChange(idx, 'content', e.target.value)}
                                                                className={`w-full text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.content`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                                placeholder="Question Text"
                                                            />
                                                            {validationErrors[`sub_questions.${idx}.content`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.content`][0]}</p>}
                                                        </div>
                                                        {/* Options / Answer based on type */}
                                                        <div className="col-span-12">
                                                            {sub.type === 'multiple_choice' && (
                                                                <div className={`space-y-3 p-3 rounded-lg ${validationErrors[`sub_questions.${idx}.options`] || validationErrors[`sub_questions.${idx}.correct_answer`] ? 'bg-rose-500/5 ring-1 ring-rose-500/20' : ''}`}>
                                                                    {(sub.options || ['', '', '', '']).map((opt, oIdx) => (
                                                                        <div key={oIdx} className="flex gap-3 items-center">
                                                                            <span className="text-xs w-6 text-center font-bold text-slate-400">{String.fromCharCode(65 + oIdx)}</span>
                                                                            <input
                                                                                value={opt}
                                                                                onChange={(e) => handleSubQuestionOptionChange(idx, oIdx, e.target.value)}
                                                                                className={`flex-1 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.options.${oIdx}`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                                                placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                                                                            />
                                                                            <input
                                                                                type="radio"
                                                                                name={`correct_${idx}`}
                                                                                checked={sub.correct_answer === opt}
                                                                                onChange={() => handleSubQuestionChange(idx, 'correct_answer', opt)}
                                                                                className="cursor-pointer w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                                                                            />
                                                                        </div>
                                                                    ))}
                                                                    {validationErrors[`sub_questions.${idx}.options`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.options`][0]}</p>}
                                                                    {validationErrors[`sub_questions.${idx}.correct_answer`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.correct_answer`][0]}</p>}
                                                                </div>
                                                            )}
                                                            {sub.type === 'fill_gap' && (
                                                                <div className="space-y-1">
                                                                    <input
                                                                        type="text"
                                                                        value={sub.correct_answer}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'correct_answer', e.target.value)}
                                                                        className={`w-full text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.correct_answer`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                                        placeholder="Correct Answer"
                                                                    />
                                                                    {validationErrors[`sub_questions.${idx}.correct_answer`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.correct_answer`][0]}</p>}
                                                                </div>
                                                            )}
                                                            {sub.type === 'matching' && (
                                                                <div className="space-y-1">
                                                                    <input
                                                                        type="text"
                                                                        value={sub.correct_answer}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'correct_answer', e.target.value)}
                                                                        className={`w-full text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors ${validationErrors[`sub_questions.${idx}.correct_answer`] ? 'border-rose-500 ring-2 ring-rose-500/10' : ''} ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                                                                        placeholder="Correct Answer (e.g. A)"
                                                                    />
                                                                    {validationErrors[`sub_questions.${idx}.correct_answer`] && <p className="text-rose-500 text-[10px] mt-1 font-bold uppercase tracking-tighter">{validationErrors[`sub_questions.${idx}.correct_answer`][0]}</p>}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Dynamic Options Area */}
                                    <div className="col-span-12">
                                        {questionForm.type === 'multiple_choice' && (
                                            <div className={`space-y-4 p-6 rounded-2xl border transition-all ${validationErrors.options || validationErrors.correct_answer ? 'border-rose-500 ring-4 ring-rose-500/10' : (isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50/50 border-slate-200/60')}`}>
                                                <label className={`block text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Options</label>
                                                {(questionForm.options || []).map((opt, i) => (
                                                    <div key={i} className="flex gap-3">
                                                        <div className={`flex items-center justify-center w-10 h-10 border rounded-lg font-bold shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
                                                            {String.fromCharCode(65 + i)}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={opt}
                                                            onChange={(e) => {
                                                                const newOpts = [...(questionForm.options || [])];
                                                                newOpts[i] = e.target.value;
                                                                setQuestionForm({ ...questionForm, options: newOpts });
                                                            }}
                                                            className={`flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium transition-all ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-slate-200 text-slate-700'}`}
                                                            placeholder={`Option ${i + 1}`}
                                                        />
                                                        <input
                                                            type="radio"
                                                            name="correct_mcq_inline"
                                                            checked={questionForm.correct_answer === opt}
                                                            onChange={() => setQuestionForm({ ...questionForm, correct_answer: opt })}
                                                            className={`mt-3 w-5 h-5 text-indigo-600 focus:ring-indigo-500 ${isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`}
                                                        />
                                                    </div>
                                                ))}
                                                {validationErrors.options && <p className="mt-2 text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={12} /> {validationErrors.options}</p>}
                                                {validationErrors.correct_answer && <p className="mt-2 text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={12} /> {validationErrors.correct_answer}</p>}
                                            </div>
                                        )}

                                        {questionForm.type === 'true_false' && (
                                            <div className={`p-6 rounded-2xl border transition-all ${validationErrors.correct_answer ? 'border-rose-500 ring-4 ring-rose-500/10' : (isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50/50 border-slate-200/60')}`}>
                                                <label className={`block text-xs font-bold uppercase tracking-wider mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Correct Answer</label>
                                                <div className="flex gap-6">
                                                    {['True', 'False', 'Not Given'].map(opt => (
                                                        <label key={opt} className="flex items-center gap-2 cursor-pointer group">
                                                            <input
                                                                type="radio"
                                                                name="correct_tf_inline"
                                                                checked={questionForm.correct_answer === opt}
                                                            onChange={() => setQuestionForm({ ...questionForm, correct_answer: opt })}
                                                            className={`w-5 h-5 text-indigo-600 focus:ring-indigo-500 ${isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-300'}`}
                                                        />
                                                            <span className={`font-medium transition-colors ${isDarkMode ? 'text-slate-300 group-hover:text-indigo-400' : 'text-slate-700 group-hover:text-indigo-600'}`}>{opt}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                                {validationErrors.correct_answer && <p className="mt-2 text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={12} /> {validationErrors.correct_answer}</p>}
                                            </div>
                                        )}

                                        {questionForm.type === 'fill_gap' && (
                                            <div className={`p-6 rounded-2xl border transition-all ${validationErrors.correct_answer ? 'border-rose-500 ring-4 ring-rose-500/10' : (isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50/50 border-slate-200/60')}`}>
                                                <label className={`block text-xs font-bold uppercase tracking-wide mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Correct Answer(s)</label>
                                                <input
                                                    type="text"
                                                    value={Array.isArray(questionForm.correct_answer) ? questionForm.correct_answer.join(', ') : questionForm.correct_answer}
                                                    onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium transition-all ${isDarkMode
                                                        ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
                                                        : 'bg-white border-slate-200 text-slate-700 placeholder-slate-400'
                                                        }`}
                                                    placeholder="Enter correct answer (comma separated for multiple gaps)"
                                                />
                                                {validationErrors.correct_answer && <p className="mt-2 text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1"><AlertCircle size={12} /> {validationErrors.correct_answer}</p>}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        onClick={handleSaveQuestion}
                                        className={`px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg hover:-translate-y-0.5 ${isDarkMode ? 'shadow-indigo-900/20' : 'shadow-indigo-200'}`}
                                    >
                                        {editingQuestion ? 'Update Question' : 'Save Question'}
                                    </button>
                                    {!editingQuestion && (
                                        <button
                                            onClick={async () => {
                                                await handleSaveQuestion();
                                            }}
                                            className={`px-6 py-2.5 font-bold rounded-xl border transition-all hover:shadow-md ${isDarkMode
                                                ? 'bg-slate-700 text-indigo-400 border-slate-600 hover:bg-slate-600'
                                                : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50'
                                                }`}
                                        >
                                            Save & Add Another
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) return <div className={`flex justify-center items-center h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>Loading...</div>;

    return (
        <ErrorBoundary>
            <div className={`h-[calc(100vh-4rem)] flex flex-col font-sans transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
                {/* Header - Only show when NOT in dashboard view, NOT in writing view, and NOT in listening view */}
                {currentView !== 'dashboard' && (
                    <header className={`backdrop-blur-md border-b px-4 md:px-6 py-3 md:py-4 flex items-center justify-between sticky top-0 z-40 transition-all duration-300 ${isDarkMode ? 'bg-slate-900/90 border-slate-700/60 shadow-lg shadow-slate-900/40' : 'bg-white/90 border-slate-200/60 shadow-sm'}`}>
                        <div className="flex items-center gap-3 md:gap-6 min-w-0">
                            <button
                                onClick={() => {
                                    if (currentView.includes('editor')) {
                                        const baseType = currentView.split('_')[0];
                                        setCurrentView(baseType);
                                    } else {
                                        setCurrentView('dashboard');
                                    }
                                    setQuestions([]);
                                }}
                                className={`p-2 md:p-2.5 rounded-xl transition-all shrink-0 ${isDarkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}
                                title="Go Back"
                            >
                                <ArrowLeft size={18} md:size={20} />
                            </button>
                            
                            <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-2 md:gap-3">
                                    <h1 className={`text-sm md:text-lg font-bold truncate max-w-[120px] sm:max-w-[200px] lg:max-w-md ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{test?.title || 'Untitled Test'}</h1>
                                    <div className={`px-2 md:px-2.5 py-0.5 md:py-1 rounded-lg border text-[8px] md:text-[10px] font-black uppercase tracking-widest shrink-0 ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400 border-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}>
                                        {currentView.replace('_', ' ')}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 md:gap-2 mt-0.5 overflow-hidden">
                                    <span className={`text-[9px] md:text-[11px] font-mono tracking-tighter truncate ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>ID: {testId}</span>
                                    <span className={`w-0.5 h-0.5 md:w-1 md:h-1 rounded-full shrink-0 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`}></span>
                                    <span className={`text-[9px] md:text-[11px] font-medium uppercase truncate ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{test?.type || 'Academic'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Center Navigation for Editors */}
                        {currentView.includes('editor') && (
                            <div className="hidden xl:flex items-center bg-slate-100 dark:bg-slate-800/50 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/50">
                                {sections
                                    .filter(s => s.type === (currentView.includes('reading') ? 'reading' : (currentView.includes('listening') ? 'listening' : 'speaking')))
                                    .sort((a, b) => a.order - b.order)
                                    .map((s) => (
                                        <button
                                            key={s.id}
                                            onClick={() => {
                                                if (currentView.includes('reading')) handleEnterPassage(s);
                                                else if (currentView.includes('listening')) handleEnterListeningEditor(s);
                                                else if (currentView.includes('speaking')) handleEnterSpeakingEditor(s);
                                            }}
                                            className={`px-4 py-1.5 rounded-xl text-[10px] font-bold transition-all relative ${activeSection?.id === s.id
                                                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-slate-200 dark:ring-slate-600'
                                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                                                }`}
                                        >
                                            {currentView.includes('reading') ? `Passage ${s.order}` :
                                                currentView.includes('listening') ? `Section ${s.order}` :
                                                    `Part ${s.order}`}
                                            {activeSection?.id === s.id && (
                                                <motion.div
                                                    layoutId="activeTab"
                                                    className="absolute inset-0 rounded-xl ring-2 ring-indigo-500/20"
                                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                />
                                            )}
                                        </button>
                                    ))}
                            </div>
                        )}

                        <div className="flex items-center gap-2 md:gap-3 shrink-0">
                            {currentView.includes('editor') && (
                                <>
                                    <button
                                        onClick={() => window.open(`/tests/${testId}`, '_blank')}
                                        className={`hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isDarkMode
                                            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            }`}
                                    >
                                        <Eye size={16} /> Preview
                                    </button>
                                    <button
                                        onClick={handleSaveSection}
                                        className={`flex items-center gap-2 px-3 md:px-5 py-2 md:py-2.5 rounded-xl text-[10px] md:text-xs font-black transition-all shadow-lg shadow-indigo-600/10 ${isDarkMode
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                            }`}
                                    >
                                        <Save size={16} className="md:w-4 md:h-4 w-3.5 h-3.5" /> <span className="hidden sm:inline">SAVE CONTENT</span><span className="sm:hidden">SAVE</span>
                                    </button>
                                </>
                            )}
                            
                            <div className={`hidden sm:block h-8 w-px mx-1 md:mx-2 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
                            
                            <button className={`p-2 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                                <MoreVertical size={18} md:size={20} />
                            </button>
                        </div>
                    </header>
                )}

                {/* Main Content */}
                <main className={`flex-1 ${currentView.includes('editor') ? 'overflow-hidden' : 'overflow-y-auto'}`}>
                    {currentView === 'dashboard' ? renderDashboard() :
                        currentView === 'writing' ? renderWritingView() :
                            currentView === 'listening' ? renderListeningView() :
                                currentView === 'reading' ? renderReadingView() :
                                    currentView === 'speaking' ? renderSpeakingView() :
                                        currentView === 'questions_library' ? renderQuestionsLibrary() :
                                            renderEditor()}
                    {renderQuestionModal()}
                    {renderSectionEditModal()}
                    {renderBulkModal()}
                    {renderQuestionBankModal()}
                    {renderSpeakingWizard()}
                </main>
            </div>
        </ErrorBoundary>
    );
};

export default TestBuilder;
