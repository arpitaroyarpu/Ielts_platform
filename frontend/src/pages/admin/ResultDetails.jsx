import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { 
    ArrowLeft, 
    Download, 
    User, 
    Calendar, 
    Award,
    Headphones,
    BookOpen,
    PenTool,
    Mic,
    CheckCircle,
    XCircle,
    Clock,
    MessageSquare,
    HelpCircle
} from 'lucide-react';

const ResultDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { setBreadcrumbLabels } = useOutletContext();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    const formatAnswerText = (text) => {
        if (!text) return 'No answer provided';
        try {
            if (typeof text === 'string' && (text.startsWith('{') || text.startsWith('['))) {
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed)) return parsed.join(', ');
                if (typeof parsed === 'object') {
                    return Object.entries(parsed)
                        .map(([key, val]) => `${key}: ${val}`)
                        .join('\n');
                }
            }
        } catch (e) {}
        return text;
    };

    const formatQuestionText = (text) => {
        if (!text) return '';
        // Remove HTML tags for simple display
        return text.replace(/<[^>]*>?/gm, '').substring(0, 150) + (text.length > 150 ? '...' : '');
    };

    useEffect(() => {
        fetchResultDetails();

        return () => {
            setBreadcrumbLabels(prev => {
                const newLabels = { ...prev };
                delete newLabels[id];
                return newLabels;
            });
        };
    }, [id]);

    const fetchResultDetails = async () => {
        try {
            const response = await api.get(`/admin/results/${id}`);
            setResult(response.data);
            
            // Set breadcrumb label
            if (response.data && response.data.user && response.data.test) {
                const label = `${response.data.user.full_name}'s ${response.data.test.title}`;
                setBreadcrumbLabels(prev => ({
                    ...prev,
                    [id]: label
                }));
            }
            
            setLoading(false);
        } catch (error) {
            console.error('Error fetching result details:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900">Result not found</h3>
                <button 
                    onClick={() => navigate('/admin/results')}
                    className="mt-4 text-indigo-600 hover:text-indigo-800"
                >
                    Back to Results
                </button>
            </div>
        );
    }

    const SectionCard = ({ title, score, icon: Icon, colorClass }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
            <div className={`w-12 h-12 rounded-full ${colorClass} bg-opacity-10 flex items-center justify-center mb-3`}>
                <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
            </div>
            <h3 className="text-gray-500 font-medium text-sm mb-1">{title}</h3>
            <div className={`text-3xl font-bold ${colorClass.replace('bg-', 'text-')}`}>
                {score || '-'}
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <button 
                onClick={() => navigate('/admin/results')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
                <ArrowLeft size={20} />
                Back to Results
            </button>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Test Result Details</h1>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                                <User size={16} />
                                {result.user?.full_name}
                            </div>
                            <div className="flex items-center gap-1">
                                <Calendar size={16} />
                                {new Date(result.completed_at).toLocaleString()}
                            </div>
                            <div className="flex items-center gap-1">
                                <Award size={16} />
                                {result.test?.title}
                                <span className={`ml-2 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold border ${
                                    result.test?.test_format?.startsWith('partial') 
                                        ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                }`}>
                                    {result.test?.test_format?.startsWith('partial') ? 'Partial' : 'Full'} Test
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">Overall Band Score</div>
                        <div className="text-4xl font-bold text-indigo-600">{result.overall_band_score}</div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Section Scores</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <SectionCard 
                            title="Listening" 
                            score={result.listening_score} 
                            icon={Headphones} 
                            colorClass="text-indigo-600" 
                        />
                        <SectionCard 
                            title="Reading" 
                            score={result.reading_score} 
                            icon={BookOpen} 
                            colorClass="text-emerald-600" 
                        />
                        <SectionCard 
                            title="Writing" 
                            score={result.writing_score} 
                            icon={PenTool} 
                            colorClass="text-amber-600" 
                        />
                        <SectionCard 
                            title="Speaking" 
                            score={result.speaking_score} 
                            icon={Mic} 
                            colorClass="text-purple-600" 
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Detailed Answer Review</h2>
                    <div className="space-y-4">
                        {result.answers && result.answers.map((ans, idx) => {
                            const hasSubmission = ans.submission;
                            const isPending = hasSubmission && ans.submission.status === 'pending';
                            const isEvaluated = hasSubmission && (ans.submission.status === 'evaluated' || ans.submission.status === 'graded');
                            
                            // Determine status color/icon
                            let statusColor = 'bg-red-50 text-red-600 border-red-100';
                            let StatusIcon = XCircle;
                            
                            if (ans.is_correct) {
                                statusColor = 'bg-green-50 text-green-600 border-green-100';
                                StatusIcon = CheckCircle;
                            } else if (isPending) {
                                statusColor = 'bg-amber-50 text-amber-600 border-amber-100';
                                StatusIcon = Clock;
                            } else if (isEvaluated) {
                                statusColor = 'bg-indigo-50 text-indigo-600 border-indigo-100';
                                StatusIcon = MessageSquare;
                            }

                            return (
                                <div key={idx} className={`p-6 rounded-xl border ${statusColor}`}>
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 mt-1">
                                            <StatusIcon size={20} />
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-gray-900">
                                                    Question {idx + 1} 
                                                    <span className="ml-2 text-xs font-normal text-gray-500 uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">
                                                        {ans.question?.section?.type} | {ans.question?.type}
                                                    </span>
                                                </h4>
                                                <span className="text-xs font-bold px-2 py-1 rounded bg-white shadow-sm border">
                                                    Score: {ans.score_awarded || 0} / {ans.question?.marks || 1}
                                                </span>
                                            </div>
                                            
                                            <p className="text-sm text-gray-700 mb-4 bg-white/50 p-3 rounded-lg border border-gray-100">
                                                {formatQuestionText(ans.question?.content || ans.question?.text)}
                                            </p>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                                                    <span className="block text-xs font-bold text-gray-400 uppercase mb-2">Student Answer</span>
                                                    {ans.user_answer && ans.user_answer.startsWith('http') && (ans.user_answer.includes('cloudinary') || ans.user_answer.includes('speaking_recordings')) ? (
                                                        <div className="mt-2">
                                                            <audio controls className="w-full h-10" src={ans.user_answer} />
                                                            <a href={ans.user_answer} target="_blank" rel="noreferrer" className="text-[10px] text-indigo-600 hover:underline mt-1 block">Open original audio</a>
                                                        </div>
                                                    ) : (
                                                        <div className="font-medium text-gray-800 whitespace-pre-wrap">{formatAnswerText(ans.user_answer)}</div>
                                                    )}
                                                </div>

                                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                                    <span className="block text-xs font-bold text-gray-400 uppercase mb-2">Correct Answer / Reference</span>
                                                    <div className="font-medium text-gray-600">{formatAnswerText(ans.question?.correct_answer)}</div>
                                                </div>
                                            </div>

                                            {/* Feedback if exists */}
                                            {hasSubmission && ans.submission.human_feedback && (
                                                <div className="mt-4 p-4 bg-indigo-600/5 rounded-xl border border-indigo-100">
                                                    <h5 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                        <MessageSquare size={14} /> Instructor Feedback
                                                    </h5>
                                                    <div className="text-sm text-indigo-800 leading-relaxed">
                                                        {typeof ans.submission.human_feedback === 'string' 
                                                            ? ans.submission.human_feedback 
                                                            : (ans.submission.human_feedback.general || ans.submission.human_feedback.comment || JSON.stringify(ans.submission.human_feedback))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultDetails;
