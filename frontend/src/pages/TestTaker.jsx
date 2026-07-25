import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    Clock, 
    Volume2, 
    VolumeX, 
    ChevronLeft, 
    ChevronRight, 
    Save, 
    CheckCircle, 
    AlertCircle,
    Flag,
    HelpCircle,
    Maximize2,
    Minimize2,
    List,
    FileText
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Mic, Square, Play as PlayIcon, Trash2, RefreshCw } from 'lucide-react';

const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    // Use API base URL dynamically or fallback to localhost
    const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://127.0.0.1:8000';
    return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

const SpeakingResponse = ({ value, onChange, onBlur }) => {
    const { isDarkMode } = useTheme();
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState(value || null);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef(null);
    const timerRef = useRef(null);
    const chunksRef = useRef([]);

    useEffect(() => {
        if (value) {
            setAudioUrl(value);
        }
    }, [value]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                // We don't set audioUrl yet, we upload first
                uploadRecording(audioBlob);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
            toast.success('Recording started');
        } catch (err) {
            console.error('Error accessing microphone:', err);
            toast.error('Could not access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const uploadRecording = async (blob) => {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('audio', blob, 'recording.webm');

        try {
            const response = await api.post('/speaking/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.status === 'success') {
                const url = response.data.url;
                setAudioUrl(url);
                onChange(url);
                // Trigger save immediately for audio
                if (onBlur) {
                    setTimeout(() => onBlur(), 100);
                }
                toast.success('Recording uploaded successfully');
            }
        } catch (error) {
            console.error('Upload failed:', error);
            toast.error('Failed to upload recording');
        } finally {
            setIsUploading(false);
        }
    };

    const deleteRecording = () => {
        setAudioUrl(null);
        onChange('');
        toast.success('Recording removed');
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={`p-6 rounded-xl border-2 border-dashed transition-all ${
            isRecording 
            ? 'border-red-500 bg-red-50/10' 
            : (isDarkMode ? 'border-slate-700 bg-slate-800/50' : 'border-gray-200 bg-gray-50/50')
        }`}>
            <div className="flex flex-col items-center gap-6">
                {!audioUrl && !isRecording && (
                    <div className="text-center space-y-4">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${
                            isDarkMode ? 'bg-slate-700' : 'bg-white shadow-sm'
                        }`}>
                            <Mic size={40} className="text-indigo-500" />
                        </div>
                        <div>
                            <h4 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Ready to record?</h4>
                            <p className="text-gray-400 text-sm">Make sure you are in a quiet environment.</p>
                        </div>
                        <button
                            onClick={startRecording}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 mx-auto"
                        >
                            <Mic size={20} /> Start Recording
                        </button>
                    </div>
                )}

                {isRecording && (
                    <div className="text-center space-y-6 w-full">
                        <div className="flex justify-center items-center gap-4">
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <motion.div
                                        key={i}
                                        animate={{ height: [10, 30, 10] }}
                                        transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                                        className="w-1 bg-red-500 rounded-full"
                                    />
                                ))}
                            </div>
                            <span className="text-3xl font-mono font-bold text-red-500">{formatTime(recordingTime)}</span>
                        </div>
                        <p className="text-red-400 font-medium animate-pulse uppercase tracking-widest text-xs">Recording in progress...</p>
                        <button
                            onClick={stopRecording}
                            className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-red-200 transition-all flex items-center gap-2 mx-auto"
                        >
                            <Square size={20} /> Stop Recording
                        </button>
                    </div>
                )}

                {audioUrl && !isRecording && (
                    <div className="w-full space-y-6">
                        <div className="flex items-center justify-between bg-white/5 p-4 rounded-lg border border-indigo-500/20">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center">
                                    <PlayIcon size={24} className="text-indigo-500" />
                                </div>
                                <div>
                                    <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Your Recording</p>
                                    <p className="text-xs text-gray-400">Successfully uploaded and saved</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setAudioUrl(null)} // Re-record
                                    className={`p-2 rounded-lg transition-colors ${
                                        isDarkMode ? 'hover:bg-slate-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                                    }`}
                                    title="Re-record"
                                >
                                    <RefreshCw size={20} />
                                </button>
                                <button
                                    onClick={deleteRecording}
                                    className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                        <audio controls className="w-full h-12" src={audioUrl} />
                    </div>
                )}

                {isUploading && (
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] rounded-xl flex flex-col items-center justify-center z-10">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500 mb-2"></div>
                        <p className="text-white font-bold">Uploading...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const SpeakingSectionRedesign = ({ content, isDarkMode, partIndex, totalParts }) => {
    const [internalActivePart, setInternalActivePart] = useState('part1');
    
    // Sync internal part with external partIndex if provided
    useEffect(() => {
        if (partIndex !== undefined) {
            setInternalActivePart(`part${partIndex + 1}`);
        }
    }, [partIndex]);

    const activePart = partIndex !== undefined ? `part${partIndex + 1}` : internalActivePart;
    
    const parts = [
        { id: 'part1', label: 'Part 1', title: 'Introduction & Interview', icon: <Mic size={24} /> },
        { id: 'part2', label: 'Part 2', title: 'Cue Card (Long Turn)', icon: <FileText size={24} /> },
        { id: 'part3', label: 'Part 3', title: 'Two-way Discussion', icon: <List size={24} /> }
    ];

    const parseContent = (htmlContent) => {
        if (!htmlContent) return { part1: '', part2: '', part3: '' };
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        
        const part1 = tempDiv.querySelector('.part-1')?.innerHTML || '';
        const part2 = tempDiv.querySelector('.part-2')?.innerHTML || '';
        const part3 = tempDiv.querySelector('.part-3')?.innerHTML || '';
        
        // If no structured parts found, return the whole content as fallback for part1
        if (!part1 && !part2 && !part3) {
            return { part1: htmlContent, part2: '', part3: '' };
        }
        
        return { part1, part2, part3 };
    };

    const extractedContent = parseContent(content);

    const renderPartContent = () => {
        const currentPart = parts.find(p => p.id === activePart);
        const partContent = extractedContent[activePart];

        return (
            <div className={`group relative p-8 md:p-12 rounded-[3rem] border shadow-2xl transition-all duration-500 ${
                isDarkMode 
                ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/30' 
                : 'bg-white border-gray-100 hover:border-indigo-200'
            }`}>
                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className={`absolute -right-20 -top-20 w-64 h-64 rounded-full blur-[100px] opacity-20 transition-all duration-700 group-hover:opacity-30 ${
                    isDarkMode ? 'bg-indigo-500' : 'bg-indigo-200'
                }`}></div>

                {/* Header */}
                <div className="flex items-center gap-6 mb-10 relative z-10">
                    <div className="p-4 rounded-[1.5rem] bg-indigo-600 text-white shadow-2xl shadow-indigo-500/40 group-hover:scale-110 transition-transform duration-500">
                        {currentPart.icon}
                    </div>
                    <div>
                        <h4 className={`text-[10px] font-black uppercase tracking-[0.25em] mb-1.5 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                            Speaking Module
                        </h4>
                        <h3 className={`text-2xl md:text-3xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {currentPart.title}
                        </h3>
                    </div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                    {partContent ? (
                        <div className="space-y-8">
                            <div 
                                dangerouslySetInnerHTML={{ __html: partContent }} 
                                className={`prose-lg font-medium leading-relaxed max-w-none ${
                                    isDarkMode ? 'prose-invert text-gray-300' : 'text-gray-700'
                                } [&>h3]:hidden [&>ul]:space-y-4 [&>ul]:list-disc [&>ul]:pl-6 [&>p>strong]:text-xl [&>p>strong]:block [&>p>strong]:mb-4`}
                            />
                            
                            {activePart === 'part2' && (
                                <div className={`mt-10 p-8 rounded-[2rem] border border-dashed transition-colors duration-500 ${
                                    isDarkMode ? 'bg-slate-800/40 border-slate-700 group-hover:border-indigo-500/30' : 'bg-gray-50/50 border-indigo-100 group-hover:border-indigo-200'
                                }`}>
                                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-6 ${isDarkMode ? 'text-indigo-400/60' : 'text-indigo-400'}`}>
                                        Instructional Guide:
                                    </p>
                                    <ul className={`space-y-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                        {[
                                            'Take 1 minute to prepare your notes.',
                                            'Speak for 1-2 minutes on the topic.',
                                            'Ensure you cover all points mentioned above.'
                                        ].map((text, i) => (
                                            <li key={i} className="flex items-start gap-4 text-sm font-bold">
                                                <div className="mt-1.5 w-2 h-2 rounded-full bg-indigo-500 shrink-0 shadow-lg shadow-indigo-500/50"></div>
                                                <span>{text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 opacity-30">
                            <HelpCircle size={64} className="mb-4 text-gray-400" />
                            <p className="font-black uppercase tracking-widest text-xs">No content defined for this part</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-10">
            {/* Part Switcher - Only show if all parts are in one section */}
            {totalParts <= 1 && (
                <div className={`flex p-2 rounded-[1.5rem] self-start shadow-xl ${isDarkMode ? 'bg-slate-900/50 border border-slate-800' : 'bg-gray-100'}`}>
                    {parts.map(part => (
                        <button
                            key={part.id}
                            onClick={() => setInternalActivePart(part.id)}
                            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                                activePart === part.id
                                ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-500/40 translate-y-[-2px]'
                                : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-gray-500 hover:text-gray-700')
                            }`}
                        >
                            {part.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Content Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activePart}
                    initial={{ opacity: 0, y: 30, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -30, scale: 0.98 }}
                    transition={{ 
                        type: "spring",
                        stiffness: 100,
                        damping: 20
                    }}
                    className="relative"
                >
                    {renderPartContent()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

const WritingResponse = ({ value, onChange, onBlur }) => {
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('Introduction');
    const [parts, setParts] = useState({
        'Introduction': '',
        'Body 1': '',
        'Body 2': '',
        'Conclusion': ''
    });

    useEffect(() => {
        try {
            if (value && value.startsWith('{')) {
                const parsed = JSON.parse(value);
                // Ensure all keys exist
                setParts({
                    'Introduction': parsed['Introduction'] || '',
                    'Body 1': parsed['Body 1'] || '',
                    'Body 2': parsed['Body 2'] || '',
                    'Conclusion': parsed['Conclusion'] || ''
                });
            } else if (value) {
                // If existing value is not JSON, put it in Introduction or try to split?
                // For safety, put in Introduction to avoid data loss
                setParts(prev => ({ ...prev, 'Introduction': value }));
            }
        } catch (e) {
            console.error('Error parsing writing response', e);
        }
    }, []); // Only on mount to initialize. Wait, if value updates from outside? 
    // Actually we shouldn't sync from value on every render to avoid cursor jumps if we construct the value.
    // But we need to sync if we switch questions. 
    // Let's rely on parent passing key to remount component or handle it carefully.

    const handlePartChange = (partName, text) => {
        const newParts = { ...parts, [partName]: text };
        setParts(newParts);
        // Save as JSON string
        onChange(JSON.stringify(newParts));
    };

    const getWordCount = () => {
        return Object.values(parts).join(' ').split(/\s+/).filter(w => w.length > 0).length;
    };

    const tabs = ['Introduction', 'Body 1', 'Body 2', 'Conclusion', 'Review'];

    return (
        <div className="space-y-4">
             {/* Tabs */}
             <div className={`flex flex-wrap gap-2 border-b pb-4 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            activeTab === tab
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                            : (isDarkMode 
                                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700 border border-slate-600' 
                                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200')
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Editor Area */}
            <div className="relative">
                {activeTab === 'Review' ? (
                     <div className={`w-full min-h-[50vh] p-8 rounded-xl border font-serif text-lg leading-relaxed whitespace-pre-wrap ${
                         isDarkMode 
                         ? 'bg-slate-800 border-slate-700 text-gray-200' 
                         : 'bg-gray-50 border-gray-200 text-gray-800'
                     }`}>
                        <h3 className={`font-bold mb-4 text-xl border-b pb-2 ${
                            isDarkMode ? 'text-indigo-300 border-indigo-500/30' : 'text-indigo-900 border-indigo-100'
                        }`}>Full Essay Review</h3>
                        
                        {['Introduction', 'Body 1', 'Body 2', 'Conclusion'].map(part => (
                            parts[part] && (
                                <div key={part} className="mb-6">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">{part}</div>
                                    <div>{parts[part]}</div>
                                </div>
                            )
                        ))}
                        
                        {Object.values(parts).every(p => !p) && (
                            <p className="text-gray-400 italic">Start writing in the sections above to see your essay here.</p>
                        )}
                     </div>
                ) : (
                    <div className="relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-xl opacity-50"></div>
                        <textarea
                            value={parts[activeTab] || ''}
                            onChange={(e) => handlePartChange(activeTab, e.target.value)}
                            onBlur={onBlur}
                            placeholder={`Write your ${activeTab.toLowerCase()} here...`}
                            className={`w-full min-h-[50vh] p-8 rounded-xl border shadow-sm focus:border-indigo-500 focus:ring-indigo-500 transition-all resize-y font-serif text-lg leading-relaxed ${
                                isDarkMode
                                ? 'bg-slate-800 border-slate-700 text-gray-200 placeholder-gray-500'
                                : 'bg-white border-gray-200 text-gray-800 placeholder-gray-300'
                            }`}
                            spellCheck="false"
                        />
                    </div>
                )}
            </div>

            {/* Footer Stats */}
            <div className={`flex justify-between items-center p-4 rounded-xl border shadow-sm ${
                isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
            }`}>
                <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-400 uppercase tracking-wider font-bold">Total Word Count</span>
                        <span className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {getWordCount()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const QuestionItem = ({ 
    question, 
    index, 
    answer, 
    onAnswerChange, 
    onBlur, 
    isMarked, 
    onToggleReview,
    sectionType 
}) => {
    const { isDarkMode } = useTheme();
    const getOptions = (options) => {
        if (!options) return [];
        if (Array.isArray(options)) return options;
        try {
            const parsed = JSON.parse(options);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
    };

    const formatContent = (text) => {
        if (!text) return null;
        
        // Handle Interactive Fill in Blanks
        // Supports [gap], [...] or underscores (3 or more)
        const gapRegex = /\[gap\]|\[\.\.\.\]|_{3,}/g;
        const hasGap = text.includes('[gap]') || text.includes('[...]') || /_{3,}/.test(text);

        if ((question.type === 'fill_blank' || question.type === 'fill_gap') && hasGap) {
            const parts = text.split(gapRegex);
            const currentAnswers = (() => {
                try {
                    if (Array.isArray(answer)) return answer;
                    if (typeof answer === 'string') {
                        if (answer.startsWith('[') || answer.startsWith('{')) {
                            const parsed = JSON.parse(answer);
                            return Array.isArray(parsed) ? parsed : [];
                        }
                        return answer.split(',').map(s => s.trim());
                    }
                    return [];
                } catch (e) {
                    return [];
                }
            })();

            const handleGapChange = (index, value) => {
                const newAnswers = [...currentAnswers];
                // Ensure array is long enough
                while (newAnswers.length <= index) newAnswers.push('');
                newAnswers[index] = value;
                onAnswerChange(JSON.stringify(newAnswers));
            };

            return (
                <div className="space-y-6">
                    {parts.map((part, i) => (
                        <React.Fragment key={i}>
                            {part && (
                                <div 
                                    className={`leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}
                                    dangerouslySetInnerHTML={{ __html: part.replace(/\n/g, '<br/>') }} 
                                />
                            )}
                            {i < parts.length - 1 && (
                                <div className="group relative my-6">
                                    <input
                                        type="text"
                                        value={currentAnswers[i] || ''}
                                        onChange={(e) => handleGapChange(i, e.target.value)}
                                        onBlur={onBlur}
                                        aria-label={`Fill in the blank for gap ${i + 1}`}
                                        placeholder={`Type answer for gap ${i + 1}...`}
                                        className={`w-full bg-transparent border-b-2 py-4 px-2 outline-none transition-all duration-300 ease-in-out font-bold text-lg tracking-wide ${
                                            isDarkMode
                                            ? 'border-slate-700 focus:border-indigo-500 text-indigo-400 placeholder-slate-600'
                                            : 'border-[#d1d5db] focus:border-indigo-600 hover:border-[#9ca3af] text-indigo-700 placeholder-slate-300'
                                        }`}
                                    />
                                    <div className={`absolute -bottom-0.5 left-0 h-0.5 bg-indigo-500 transition-all duration-500 ease-out ${
                                        currentAnswers[i] ? 'w-full' : 'w-0'
                                    }`} />
                                </div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            );
        }

        // Default Gap Visualization (if not interactive mode or legacy)
        if (hasGap) {
            const parts = text.split(gapRegex);
            return (
                <span>
                    {parts.map((part, i) => (
                        <React.Fragment key={i}>
                            {part}
                            {i < parts.length - 1 && (
                                <span className="inline-block mx-1 font-bold text-gray-800 select-none border-b-2 border-gray-400 min-w-[50px] text-center">&nbsp;</span>
                            )}
                        </React.Fragment>
                    ))}
                </span>
            );
        }
        return text;
    };

    return (
        <div 
            id={`question-${question.id}`}
            className={`rounded-xl shadow-sm border p-6 mb-6 transition-all ${
                isMarked 
                ? 'border-orange-300 ring-2 ring-orange-100' 
                : (isDarkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-500/50' : 'bg-white border-gray-200 hover:border-indigo-200')
            }`}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <span className={`flex-shrink-0 w-8 h-8 font-bold rounded-lg flex items-center justify-center ${
                        isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700'
                    }`}>
                        {index}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded border uppercase ${
                        isDarkMode ? 'bg-slate-900 text-gray-400 border-slate-700' : 'bg-gray-50 text-gray-400 border-gray-100'
                    }`}>
                        {question.type.replace('_', ' ')}
                    </span>
                </div>
                <button 
                    onClick={() => onToggleReview(question.id)}
                    className={`p-2 rounded-lg transition-colors ${
                        isMarked 
                        ? 'text-orange-500 bg-orange-50 hover:bg-orange-100' 
                        : (isDarkMode ? 'text-gray-600 hover:text-gray-400 hover:bg-slate-700' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-100')
                    }`}
                    title="Mark for Review"
                >
                    <Flag size={18} fill={isMarked ? "currentColor" : "none"} />
                </button>
            </div>

            {/* Content with Interactive Gaps if applicable */}
            {sectionType?.toLowerCase() !== 'writing' && (
                <div className={`mb-6 font-medium leading-relaxed ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                    {formatContent(question.content || question.text)}
                </div>
            )}

            {/* Question Image if available */}
            {question.media_url && sectionType?.toLowerCase() !== 'writing' && (
                <div className="mb-6 rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700">
                    <img 
                        src={getFullUrl(question.media_url)} 
                        alt="Question Visual" 
                        className="w-full h-auto max-h-[400px] object-contain bg-white"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            console.error('Failed to load question image:', question.media_url);
                        }}
                    />
                </div>
            )}

            {/* Question Inputs (Hidden for interactive fill_blank) */}
            <div className="space-y-3">
                {(question.type === 'multiple_choice' || question.type === 'mcq') ? (
                    <div className="grid gap-3">
                        {(getOptions(question.options) || []).map((option, oIndex) => (
                            <label 
                                key={oIndex} 
                                className={`flex items-center p-4 rounded-xl border cursor-pointer transition-all ${
                                    answer === option 
                                    ? (isDarkMode ? 'border-indigo-500 bg-indigo-900/30 ring-1 ring-indigo-500' : 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600')
                                    : (isDarkMode ? 'border-slate-700 hover:bg-slate-700' : 'border-gray-200 hover:bg-gray-50')
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={`question-${question.id}`}
                                    value={option}
                                    checked={answer === option}
                                    onChange={() => {
                                        onAnswerChange(option);
                                        onBlur();
                                    }}
                                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                />
                                <span className={`ml-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{option}</span>
                            </label>
                        ))}
                    </div>
                ) : sectionType === 'writing' ? (
                    <WritingResponse
                            value={answer || ''}
                            onChange={(newValue) => onAnswerChange(newValue)}
                            onBlur={onBlur}
                    />
                ) : (question.type === 'fill_blank' || question.type === 'fill_gap') ? (
                    /* Inputs are rendered inline in formatContent, so we show nothing here or a helper message */
                    <div className="text-xs text-gray-400 italic">
                        Fill in the blanks above.
                    </div>
                ) : (question.type === 'speaking' || sectionType?.toLowerCase() === 'speaking') ? (
                    <SpeakingResponse
                        value={answer || ''}
                        onChange={(newValue) => onAnswerChange(newValue)}
                        onBlur={onBlur}
                    />
                ) : (
                    <textarea
                        value={answer || ''}
                        onChange={(e) => onAnswerChange(e.target.value)}
                        onBlur={onBlur}
                        placeholder="Type your answer here..."
                        rows={3}
                        className={`w-full rounded-xl shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-4 ${
                            isDarkMode ? 'bg-slate-700 border-slate-600 text-gray-200 placeholder-gray-500' : 'bg-white border-gray-300 text-gray-700'
                        }`}
                    />
                )}
            </div>
        </div>
    );
};

const TestTaker = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const selectedModule = queryParams.get('module') || 'full';

    const { isDarkMode } = useTheme();
    const [loading, setLoading] = useState(true);
    const [test, setTest] = useState(null);
    const [testResultId, setTestResultId] = useState(null);
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [markedForReview, setMarkedForReview] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [saving, setSaving] = useState(false);
    const [volume, setVolume] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [questionsOpen, setQuestionsOpen] = useState(false);
    const audioRef = useRef(null);

    // Fetch Test
    useEffect(() => {
        const startTest = async () => {
            try {
                const response = await api.post(`/tests/${id}/start`, {
                    module: selectedModule
                });
                const { test, test_result_id, existing_answers } = response.data;
                
                if (existing_answers) {
                    setAnswers(existing_answers);
                }
                
                // Determine time logic
                // Initial time depends on the first section's duration
                if (test.sections && test.sections.length > 0) {
                    const firstSection = test.sections[0];
                    const isWriting = firstSection.type?.toLowerCase() === 'writing';
                    if (isWriting) {
                        setTimeLeft(0);
                    } else {
                        setTimeLeft((firstSection.duration_minutes || 20) * 60);
                    }
                }
                
                setTest(test);
                setTestResultId(test_result_id);
                setLoading(false);
                
                // Update document title to show module
                const moduleTitle = selectedModule === 'full' ? 'Full Test' : `${selectedModule.charAt(0).toUpperCase() + selectedModule.slice(1)} Test`;
                document.title = `${test.title} - ${moduleTitle} | IELTS Platform`;
            } catch (error) {
                console.error('Error starting test:', error);
                toast.error('Failed to start test. Please try again.');
                navigate('/tests');
            }
        };
        startTest();
    }, [id, navigate, selectedModule]);

    // Reset document title on unmount
    useEffect(() => {
        return () => {
            document.title = 'IELTS Platform';
        };
    }, []);

    const handleNextSection = () => {
        if (currentSectionIndex < test.sections.length - 1) {
            const nextIndex = currentSectionIndex + 1;
            const nextSection = test.sections[nextIndex];
            setCurrentSectionIndex(nextIndex);
            
            // Reset timer for next section
            if (nextSection.type?.toLowerCase() === 'writing') {
                setTimeLeft(0);
            } else {
                setTimeLeft((nextSection.duration_minutes || 20) * 60);
            }
            
            toast.success(`Started ${nextSection.title}`);
        } else {
            handleSubmit(false);
        }
    };

    const handlePreviousSection = () => {
        if (currentSectionIndex > 0) {
            const prevIndex = currentSectionIndex - 1;
            const prevSection = test.sections[prevIndex];
            setCurrentSectionIndex(prevIndex);
            
            // Reset timer for previous section
            if (prevSection.type?.toLowerCase() === 'writing') {
                setTimeLeft(0);
            } else {
                setTimeLeft((prevSection.duration_minutes || 20) * 60);
            }
            
            toast.success(`Back to ${prevSection.title}`);
        }
    };

    // Timer
    useEffect(() => {
        if (!loading && test && test.sections[currentSectionIndex]) {
            const currentSection = test.sections[currentSectionIndex];
            const isWriting = currentSection.type?.toLowerCase() === 'writing';
            
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (isWriting) {
                        // Count up logic
                        const limit = (currentSection.duration_minutes || 60) * 60;
                        if (prev >= limit) {
                            if (selectedModule === 'full' && currentSectionIndex < test.sections.length - 1) {
                                handleNextSection();
                                return 0;
                            }
                            clearInterval(timer);
                            handleSubmit(true); // Auto-submit at limit
                            return limit;
                        }
                        return prev + 1;
                    } else {
                        // Count down logic
                        if (prev <= 1) {
                            if (selectedModule === 'full' && currentSectionIndex < test.sections.length - 1) {
                                handleNextSection();
                                return 0; // The next section will set its own time
                            }
                            clearInterval(timer);
                            handleSubmit(true); // Auto-submit
                            return 0;
                        }
                        if (prev === 300) { // 5 minutes warning
                            toast('5 minutes remaining!', { icon: '⏳' });
                        }
                        return prev - 1;
                    }
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [loading, test, currentSectionIndex, selectedModule]);

    // Auto-play audio when section changes and it's a listening section
    useEffect(() => {
        const currentSection = test?.sections?.[currentSectionIndex];
        if (!loading && test && currentSection && currentSection.type === 'listening' && audioRef.current) {
            const playAudio = async () => {
                try {
                    // Reset audio to beginning and play
                    audioRef.current.currentTime = 0;
                    await audioRef.current.play();
                } catch (err) {
                    console.error('Error auto-playing audio:', err);
                    // Modern browsers often block autoplay without user interaction.
                    // Since the user clicked "Start Test", we should have permission,
                    // but if it fails, we show a toast.
                    toast('Please click play to start the audio track.', { icon: '🔊' });
                }
            };
            
            // Short delay to ensure source is loaded
            const timeout = setTimeout(playAudio, 500);
            return () => clearTimeout(timeout);
        }
    }, [currentSectionIndex, loading, test]);

    useEffect(() => {
        setQuestionsOpen(false);
    }, [currentSectionIndex]);

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (audioRef.current) {
            audioRef.current.volume = newVolume;
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    const handleAnswerChange = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
        // Debounced save could be added here
    };

    const handleBlur = async (questionId) => {
        if (answers[questionId]) {
            try {
                await api.post(`/attempts/${testResultId}/submit-answer`, {
                    question_id: questionId,
                    user_answer: answers[questionId]
                });
            } catch (error) {
                console.error('Error saving answer:', error);
            }
        }
    };

    const toggleReview = (questionId) => {
        setMarkedForReview(prev => ({
            ...prev,
            [questionId]: !prev[questionId]
        }));
    };

    const normalizeDisplayQuestions = (section) => {
        if (!section) return [];
        const qs = Array.isArray(section.questions) ? section.questions : [];
        if ((section.type === 'writing' || section.type === 'speaking') && qs.length === 0) {
            return [{
                id: `fallback-${section.type}-${section.id}`,
                type: section.type === 'writing' ? 'essay' : 'speaking',
                content: `Please provide your ${section.type} response below:`
            }];
        }
        return qs;
    };

    const isAnsweredValue = (val) => {
        if (val === null || val === undefined) return false;
        if (Array.isArray(val)) return val.some(v => String(v || '').trim().length > 0);
        const s = String(val);
        if (s.trim().length === 0) return false;
        if (s.startsWith('[') || s.startsWith('{')) {
            try {
                const parsed = JSON.parse(s);
                if (Array.isArray(parsed)) return parsed.length > 0 && parsed.every(v => String(v || '').trim().length > 0);
                if (typeof parsed === 'object' && parsed !== null) return Object.values(parsed).some(v => String(v || '').trim().length > 0);
                return true;
            } catch {
                return s.trim().length > 0;
            }
        }
        return true;
    };

    const getFlatQuestionItems = (section) => {
        const displayQuestions = normalizeDisplayQuestions(section);
        const items = [];
        displayQuestions.forEach((q, idx) => {
            const labelBase = String(idx + 1);
            if (q.children && q.children.length > 0) {
                q.children.forEach((c, cIdx) => {
                    items.push({
                        id: c.id,
                        label: `${labelBase}.${cIdx + 1}`,
                        parentId: q.id
                    });
                });
            } else {
                items.push({ id: q.id, label: labelBase });
            }
        });
        return { displayQuestions, items };
    };

    const getValidationSummary = () => {
        if (!test || !Array.isArray(test.sections)) return { unanswered: 0, marked: 0 };
        const seen = new Set();
        let unanswered = 0;
        let marked = 0;
        for (const section of test.sections) {
            const { items } = getFlatQuestionItems(section);
            for (const it of items) {
                if (seen.has(it.id)) continue;
                seen.add(it.id);
                if (markedForReview[it.id]) marked++;
                if (!isAnsweredValue(answers[it.id])) unanswered++;
            }
        }
        return { unanswered, marked };
    };

    const handleSubmit = async (auto = false) => {
        if (!auto) {
            const { unanswered, marked } = getValidationSummary();
            const parts = [];
            if (unanswered > 0) parts.push(`${unanswered} unanswered`);
            if (marked > 0) parts.push(`${marked} marked for review`);
            const extra = parts.length > 0 ? `\n\nYou still have ${parts.join(' and ')}.` : '';
            if (!window.confirm(`Are you sure you want to submit the test? This action cannot be undone.${extra}`)) return;
        }
        
        setSaving(true);
        const toastId = toast.loading('Submitting test...');
        
        try {
            await api.post(`/attempts/${testResultId}/submit`);
            toast.success('Test submitted successfully!', { id: toastId });
            navigate(`/results/${testResultId}`);
        } catch (error) {
            console.error('Error submitting test:', error);
            toast.error('Failed to submit test. Please try again.', { id: toastId });
            setSaving(false);
        }
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const getResourceUrl = (section, type = 'audio') => {
        if (!section || !section.resources) return null;
        let resources = section.resources;
        if (typeof resources === 'string') {
            try { resources = JSON.parse(resources); } catch (e) { return null; }
        }

        const isAudio = (path) => /\.(mp3|wav|m4a|ogg|mpeg|mp4|webm|aac|mpga)$/i.test(path);
        const isImage = (path) => /\.(jpg|jpeg|png|gif|svg|webp)$/i.test(path);
        
        if (Array.isArray(resources)) {
            // Find object or string matching type
            for (const r of resources) {
                if (typeof r === 'string') {
                    if (type === 'audio' && isAudio(r)) return getFullUrl(r);
                    if (type === 'image' && isImage(r)) return getFullUrl(r);
                }
                if (typeof r === 'object') {
                    if (type === 'audio' && (r.type === 'audio' || (r.url && isAudio(r.url)))) return getFullUrl(r.url);
                    if (type === 'image' && (r.type === 'image' || (r.url && isImage(r.url)))) return getFullUrl(r.url);
                }
            }
        } else if (typeof resources === 'object') {
            if (type === 'audio' && resources.audio) return getFullUrl(resources.audio);
            if (type === 'image' && resources.image) return getFullUrl(resources.image);
            // Fallback for object values
            const values = Object.values(resources);
            const path = values.find(v => typeof v === 'string' && (
                (type === 'audio' && isAudio(v)) || (type === 'image' && isImage(v))
            ));
            if (path) return getFullUrl(path);
        }
        return null;
    };

    const getOptions = (options) => {
        if (!options) return [];
        if (Array.isArray(options)) return options;
        try {
            const parsed = JSON.parse(options);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
    };

    if (loading) return (
        <div className={`flex items-center justify-center min-h-screen ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                <p className={`font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Preparing your test environment...</p>
            </div>
        </div>
    );

    if (!test || !test.sections || test.sections.length === 0) {
        return (
            <div className={`flex items-center justify-center min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-gray-50'}`}>
                <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md border border-gray-100 dark:border-slate-700">
                    <div className="text-red-500 mb-4 flex justify-center">
                        <Save size={48} />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Test Data Missing</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't load the sections for this test. Please contact support or try another test.</p>
                    <button 
                        onClick={() => navigate('/tests')}
                        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                    >
                        Back to Tests
                    </button>
                </div>
            </div>
        );
    }

    const currentSection = test.sections[currentSectionIndex];
    if (!currentSection) {
        return (
            <div className={`flex items-center justify-center min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-gray-50'}`}>
                <div className="text-center">
                    <p className="mb-4">Section not found</p>
                    <button onClick={() => setCurrentSectionIndex(0)} className="text-indigo-600 font-bold">Restart from beginning</button>
                </div>
            </div>
        );
    }

    const sectionAudioUrl = getResourceUrl(currentSection, 'audio');
    const { displayQuestions, items: flatQuestionItems } = getFlatQuestionItems(currentSection);
    const answeredInSection = flatQuestionItems.filter(it => isAnsweredValue(answers[it.id])).length;
    const markedInSection = flatQuestionItems.filter(it => markedForReview[it.id]).length;
    const progressPct = flatQuestionItems.length > 0 ? Math.round((answeredInSection / flatQuestionItems.length) * 100) : 0;

    const scrollToQuestion = (questionId) => {
        const el = document.getElementById(`question-${questionId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className={`flex flex-col h-screen overflow-hidden ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            {/* Top Bar */}
            <header className={`relative shadow-sm border-b z-20 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                <div className="max-w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className={`text-lg font-bold truncate max-w-xs ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{test.title}</h1>
                            {selectedModule !== 'full' && (
                                <div className={`text-xs font-semibold capitalize ${
                                    isDarkMode ? 'text-indigo-400' : 'text-indigo-600'
                                }`}>
                                    {selectedModule} Practice Test
                                </div>
                            )}
                        </div>
                        <span className={`hidden md:inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            isDarkMode ? 'bg-indigo-900/50 text-indigo-300' : 'bg-indigo-100 text-indigo-800'
                        }`}>
                            {currentSection.type} Module
                        </span>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Timer */}
                        <div className={`flex items-center gap-2 font-mono text-xl font-bold ${
                            timeLeft < 300 
                            ? 'text-red-600 animate-pulse' 
                            : (isDarkMode ? 'text-gray-300' : 'text-gray-700')
                        }`}>
                            <Clock size={20} />
                            {formatTime(timeLeft)}
                        </div>

                        <button
                            type="button"
                            onClick={() => setQuestionsOpen(v => !v)}
                            className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                isDarkMode ? 'border-slate-700 text-gray-200 hover:bg-slate-700' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                            aria-expanded={questionsOpen}
                            aria-haspopup="dialog"
                        >
                            <List size={18} />
                            Questions
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${isDarkMode ? 'bg-slate-700 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>
                                {answeredInSection}/{flatQuestionItems.length}
                            </span>
                            {markedInSection > 0 && (
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isDarkMode ? 'bg-orange-900/30 text-orange-200' : 'bg-orange-100 text-orange-800'}`}>
                                    {markedInSection} marked
                                </span>
                            )}
                        </button>

                        {/* Controls */}
                        <div className="flex items-center gap-3">
                            <button onClick={toggleFullscreen} className={`p-2 rounded-lg transition-colors ${
                                isDarkMode ? 'text-gray-400 hover:text-indigo-400 hover:bg-slate-700' : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100'
                            }`} title="Toggle Fullscreen">
                                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                            </button>
                            <button 
                                onClick={() => handleSubmit(false)}
                                disabled={saving}
                                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold shadow-sm shadow-red-200 hover:shadow-red-300 transition-all flex items-center gap-2"
                            >
                                {saving ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <Save size={18} />}
                                {saving ? 'Submitting...' : 'Submit Test'}
                            </button>
                        </div>
                    </div>
                </div>
                {questionsOpen && (
                    <div className={`absolute right-4 sm:right-6 lg:right-8 top-full mt-2 w-[min(460px,calc(100vw-2rem))] rounded-2xl border shadow-xl p-4 ${
                        isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
                    }`}>
                        <div className="flex items-center justify-between gap-4 mb-3">
                            <div className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Question Navigation</div>
                            <button
                                type="button"
                                onClick={() => setQuestionsOpen(false)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${isDarkMode ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-700 hover:bg-gray-100'}`}
                            >
                                Close
                            </button>
                        </div>
                        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                            {flatQuestionItems.map((it) => {
                                const answered = isAnsweredValue(answers[it.id]);
                                const marked = Boolean(markedForReview[it.id]);
                                const base = isDarkMode ? 'border-slate-700' : 'border-gray-200';
                                const state = marked
                                    ? (isDarkMode ? 'bg-orange-900/30 text-orange-200' : 'bg-orange-100 text-orange-800')
                                    : answered
                                        ? (isDarkMode ? 'bg-emerald-900/30 text-emerald-200' : 'bg-emerald-100 text-emerald-800')
                                        : (isDarkMode ? 'bg-slate-900/30 text-gray-200' : 'bg-white text-gray-700');
                                return (
                                    <button
                                        key={it.id}
                                        type="button"
                                        onClick={() => {
                                            scrollToQuestion(it.id);
                                            setQuestionsOpen(false);
                                        }}
                                        className={`h-9 rounded-lg border text-xs font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${base} ${state}`}
                                        aria-label={`Go to question ${it.label}`}
                                    >
                                        {it.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className={`absolute left-0 right-0 bottom-0 h-1 ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'}`}>
                    <div className="h-full bg-red-600" style={{ width: `${progressPct}%` }} />
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Disabled single column layout */ false ? (
                    // Specialized Writing Layout (Single Column)
                    <div className="w-full h-full bg-gray-50 overflow-y-auto custom-scrollbar">
                        <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                                {/* Writing Header / Topic */}
                                <div className="p-8 border-b border-gray-100">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium border border-indigo-100">
                                            Writing Task {currentSectionIndex + 1}
                                        </span>
                                        <span className="text-gray-400 text-sm">|</span>
                                        <span className="text-gray-500 text-sm font-medium">
                                            Approx. {currentSection.duration_minutes || 40} minutes
                                        </span>
                                    </div>
                                    
                                    <h2 className="text-xl font-bold text-gray-900 mb-2">Topic:</h2>
                                    <div className="prose prose-lg prose-indigo max-w-none text-gray-800">
                                        {currentSection.content && (
                                            <div dangerouslySetInnerHTML={{ __html: currentSection.content }} />
                                        )}
                                        {/* Also show question text and image if available */}
                                        {(currentSection.questions || []).map(q => (
                                            <div key={q.id} className="mt-6">
                                                <div className={`flex flex-col ${q.media_url ? 'lg:flex-row' : ''} gap-8 items-start`}>
                                                    {q.media_url && (
                                                        <div className="lg:w-1/2 flex-shrink-0">
                                                            <img 
                                                                src={q.media_url.startsWith('http') ? q.media_url : `/storage/${q.media_url}`} 
                                                                alt="Task Visual" 
                                                                className="w-full h-auto rounded-xl border border-gray-200 shadow-sm bg-white"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    console.error('Failed to load writing image');
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                    <div className="flex-1 font-medium">
                                                        <div dangerouslySetInnerHTML={{ __html: q.text }} />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Writing Area */}
                                <div className="p-8 bg-gray-50/50">
                                    {(currentSection.questions || []).map((question) => (
                                        <div key={question.id} className="space-y-4">
                                            <WritingResponse
                                                 key={question.id} // Important to remount when question changes
                                                 value={answers[question.id] || ''}
                                                 onChange={(newValue) => handleAnswerChange(question.id, newValue)}
                                                 onBlur={() => handleBlur(question.id)}
                                            />
                                            
                                            <div className="flex justify-end">
                                                <button 
                                                    onClick={() => handleSubmit(false)}
                                                    disabled={saving}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-green-200 hover:shadow-green-300 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                                                >
                                                    {saving ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" /> : <CheckCircle size={20} />}
                                                    Mark my essay
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Navigation Footer for Writing */}
                            <div className="mt-8 flex justify-between items-center">
                                <button 
                                    onClick={handlePreviousSection}
                                    disabled={currentSectionIndex === 0}
                                    className={`px-6 py-3 rounded-xl border font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 ${
                                        isDarkMode ? 'bg-slate-800 border-slate-700 text-gray-300 hover:text-indigo-400' : 'bg-white border-gray-200 text-gray-600 hover:text-indigo-600'
                                    }`}
                                >
                                    <ChevronLeft size={20} /> Previous Part
                                </button>
                                
                                <button 
                                    onClick={handleNextSection}
                                    disabled={currentSectionIndex === test.sections.length - 1}
                                    className={`px-6 py-3 rounded-xl border font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 ${
                                        isDarkMode ? 'bg-slate-800 border-slate-700 text-gray-300 hover:text-indigo-400' : 'bg-white border-gray-200 text-gray-600 hover:text-indigo-600'
                                    }`}
                                >
                                    Next Part <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    // Standard Split Layout for Reading/Listening/Speaking
                    <>
                        {/* Left Split: Source Material (Passage/Audio) */}
                        <div className={`w-1/2 flex flex-col border-r ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                            {/* Section Navigation Tabs */}
                    <div className={`flex overflow-x-auto border-b px-4 scrollbar-hide items-center gap-4 ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-gray-50 border-gray-200'}`}>
                        {['listening', 'reading', 'writing', 'speaking'].map((type) => {
                            const sectionsOfType = test.sections
                                .map((s, i) => ({ ...s, originalIndex: i }))
                                .filter(s => s.type === type);
                            
                            if (sectionsOfType.length === 0) return null;

                            const isModuleActive = sectionsOfType.some(s => s.originalIndex === currentSectionIndex);

                            return (
                                <React.Fragment key={type}>
                                    <div className={`flex items-center px-4 py-3 gap-3 border-b-2 transition-all ${
                                        isModuleActive 
                                            ? (isDarkMode ? 'border-indigo-400 text-indigo-400 bg-slate-800/50' : 'border-indigo-600 text-indigo-600 bg-white')
                                            : 'border-transparent text-gray-400'
                                    }`}>
                                        <span className="text-xs font-bold uppercase tracking-widest">{type}</span>
                                        <div className="flex gap-1.5">
                                            {(sectionsOfType || []).map((section, sIdx) => (
                                                <button
                                                    key={section.id}
                                                    onClick={() => setCurrentSectionIndex(section.originalIndex)}
                                                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                                                        currentSectionIndex === section.originalIndex
                                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                                            : (isDarkMode ? 'bg-slate-800 text-gray-400 hover:bg-slate-700' : 'bg-gray-200 text-gray-600 hover:bg-gray-300')
                                                    }`}
                                                    title={`Part ${sIdx + 1}`}
                                                >
                                                    {sIdx + 1}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Separator if not the last available module */}
                                    {type !== 'speaking' && test.sections.some(s => {
                                        const order = ['listening', 'reading', 'writing', 'speaking'];
                                        return order.indexOf(s.type) > order.indexOf(type);
                                    }) && (
                                        <div className={`h-6 w-px ${isDarkMode ? 'bg-slate-700' : 'bg-gray-300'}`} />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>

                    {/* Audio Player */}
                    {currentSection.type === 'listening' && sectionAudioUrl && (
                        <div className={`p-4 border-b ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-indigo-50 border-indigo-100'}`}>
                            <div className="flex items-center gap-4 mb-2">
                                <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-indigo-300' : 'text-indigo-900'}`}>Audio Track</span>
                                <div className="flex items-center gap-2 ml-auto">
                                    {volume === 0 ? <VolumeX size={16} className="text-indigo-400" /> : <Volume2 size={16} className="text-indigo-600" />}
                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={volume}
                                        onChange={handleVolumeChange}
                                        className="w-24 h-1 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                </div>
                            </div>
                            <audio 
                                ref={audioRef}
                                controls 
                                className="w-full h-8 custom-audio" 
                                controlsList="nodownload"
                                key={sectionAudioUrl}
                            >
                                <source src={sectionAudioUrl} />
                                Your browser does not support audio.
                            </audio>
                        </div>
                    )}

                    {/* Reading Passage / Instructions */}
                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        <div className={`prose max-w-none ${isDarkMode ? 'prose-invert' : 'prose-indigo'}`}>
                            <h3 className={`font-bold mb-4 sticky top-0 py-2 z-10 border-b ${
                                isDarkMode ? 'text-white bg-slate-800 border-slate-700' : 'text-gray-900 bg-white border-gray-100'
                            }`}>
                                {currentSection.type === 'listening' ? 'Instructions' : 
                                 currentSection.type === 'writing' ? 'Task Prompt' :
                                 currentSection.type === 'speaking' ? 'Speaking Module' :
                                 'Reading Passage'}
                            </h3>
                            {currentSection.type === 'speaking' ? (
                                (() => {
                                    const speakingSections = test.sections.filter(s => s.type === 'speaking');
                                    const partIndex = speakingSections.findIndex(s => s.id === currentSection.id);
                                    return (
                                        <SpeakingSectionRedesign 
                                            content={currentSection.content} 
                                            isDarkMode={isDarkMode}
                                            partIndex={partIndex !== -1 ? partIndex : undefined}
                                            totalParts={speakingSections.length}
                                        />
                                    );
                                })()
                            ) : currentSection.content ? (
                                <div 
                                    dangerouslySetInnerHTML={{ __html: currentSection.content }} 
                                    className={!currentSection.content.includes('<') ? 'whitespace-pre-wrap' : ''}
                                />
                            ) : (
                                <p className="text-gray-500 italic">No content text available for this section.</p>
                            )}

                            {/* Writing Task Content & Images - Side by Side Layout */}
                            {currentSection.type?.toLowerCase() === 'writing' && (currentSection.questions || []).map((q, idx) => (
                                <div key={q.id} className="mt-8 pt-8 border-t border-gray-100 dark:border-slate-700 first:border-t-0 first:mt-0 first:pt-0">
                                    <div className={`flex flex-col ${q.media_url ? 'lg:flex-row' : ''} gap-8`}>
                                        {q.media_url && (
                                            <div className="lg:w-1/2 flex-shrink-0">
                                                <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 shadow-sm bg-white sticky top-0">
                                                    <img 
                                                        src={getFullUrl(q.media_url)} 
                                                        alt={`Task ${idx + 1} Visual`} 
                                                        className="w-full h-auto max-h-[600px] object-contain mx-auto"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        <div className={q.media_url ? 'lg:w-1/2' : 'w-full'}>
                                            {(q.content || q.text) && (
                                                <div 
                                                    dangerouslySetInnerHTML={{ __html: q.content || q.text }} 
                                                    className={`prose-lg font-medium leading-relaxed ${isDarkMode ? 'text-gray-200' : 'text-gray-800'} ${!(q.content || q.text).includes('<') ? 'whitespace-pre-wrap' : ''}`}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Section Image if available in resources */}
                            {getResourceUrl(currentSection, 'image') && (
                                <div className="mt-6 rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 shadow-sm">
                                    <img 
                                        src={getResourceUrl(currentSection, 'image')} 
                                        alt="Section Visual" 
                                        className="w-full h-auto max-h-[600px] object-contain bg-white"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            console.error('Failed to load section image');
                                        }}
                                    />
                                </div>
                            )}

                            {currentSection.instructions && (
                                <div className={`mt-6 p-4 rounded-lg border text-sm ${
                                    isDarkMode ? 'bg-yellow-900/20 border-yellow-900/30 text-yellow-200' : 'bg-yellow-50 border-yellow-100 text-yellow-800'
                                }`}>
                                    <strong className={`block mb-1 ${isDarkMode ? 'text-yellow-100' : 'text-yellow-900'}`}>Note:</strong>
                                    {currentSection.instructions}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Split: Questions */}
                <div className={`w-1/2 flex flex-col ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        <div className="max-w-3xl mx-auto space-y-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSection.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <>
                                        {displayQuestions.map((question, qIndex) => {
                                            if (question.children && question.children.length > 0) {
                                                return (
                                                    <div key={question.id} className={`mb-8 border-b pb-8 last:border-0 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                                        <div className={`rounded-xl shadow-sm border p-6 mb-6 ${
                                                            isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
                                                        }`}>
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <List size={20} className="text-red-600" />
                                                                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Question Set</h3>
                                                            </div>
                                                            <div className={`prose max-w-none ${isDarkMode ? 'prose-invert text-gray-300' : 'prose-indigo text-gray-800'}`}>
                                                                {question.content ? (
                                                                    <div dangerouslySetInnerHTML={{ __html: question.content }} />
                                                                ) : (
                                                                    <p className="italic text-gray-500">Read the following information to answer the questions.</p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className={`pl-4 border-l-2 space-y-6 ${isDarkMode ? 'border-red-900/30' : 'border-red-100'}`}>
                                                            {(question.children || []).map((child, cIndex) => (
                                                                <QuestionItem
                                                                    key={child.id}
                                                                    question={child}
                                                                    index={`${qIndex + 1}.${cIndex + 1}`}
                                                                    answer={answers[child.id]}
                                                                    onAnswerChange={(val) => handleAnswerChange(child.id, val)}
                                                                    onBlur={() => handleBlur(child.id)}
                                                                    isMarked={markedForReview[child.id]}
                                                                    onToggleReview={toggleReview}
                                                                    sectionType={currentSection.type}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <QuestionItem
                                                    key={question.id}
                                                    question={question}
                                                    index={qIndex + 1}
                                                    answer={answers[question.id]}
                                                    onAnswerChange={(val) => handleAnswerChange(question.id, val)}
                                                    onBlur={() => handleBlur(question.id)}
                                                    isMarked={markedForReview[question.id]}
                                                    onToggleReview={toggleReview}
                                                    sectionType={currentSection.type}
                                                />
                                            );
                                        })}

                                        <div className={`border-t p-4 mt-8 rounded-xl flex justify-between items-center text-sm shadow-sm ${
                                            isDarkMode ? 'bg-slate-800 border-slate-700 text-gray-300' : 'bg-white border-gray-200 text-gray-600'
                                        }`}>
                                            <span>{answeredInSection} of {flatQuestionItems.length} answered</span>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={handlePreviousSection}
                                                    disabled={currentSectionIndex === 0}
                                                    className={`px-4 py-2 rounded-lg border flex items-center gap-1 ${
                                                        isDarkMode ? 'border-slate-700 hover:bg-slate-700 text-gray-200' : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                >
                                                    <ChevronLeft size={16} /> Previous
                                                </button>
                                                <button 
                                                    onClick={handleNextSection}
                                                    disabled={currentSectionIndex === test.sections.length - 1}
                                                    className={`px-4 py-2 rounded-lg flex items-center gap-1 ${
                                                        isDarkMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gray-900 text-white hover:bg-gray-800'
                                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                >
                                                    Next <ChevronRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
                </>
                )}
            </div>
        </div>
    );
};

export default TestTaker;
