import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    Clock, 
    CheckCircle, 
    Award, 
    ArrowLeft, 
    BarChart2, 
    Target,
    BookOpen,
    HelpCircle,
    AlertCircle,
    MessageSquare
} from 'lucide-react';
import { 
    ResponsiveContainer, 
    PieChart, 
    Pie, 
    Cell, 
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';
import api from '../api/axios';

const StudentResult = () => {
    const { id } = useParams();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const response = await api.get(`/attempts/${id}/results`);
                setResult(response.data);
            } catch (error) {
                console.error('Error fetching result:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchResult();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
                <div className="text-xl text-gray-600 mb-4">Result not found</div>
                <Link to="/dashboard" className="text-indigo-600 hover:text-indigo-700 font-medium">
                    Return to Dashboard
                </Link>
            </div>
        );
    }

    const { test, answers } = result;
    const totalQuestions = answers.length;
    const correctAnswers = answers.filter(a => a.is_correct).length;
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    
    // Time calculation
    const startTime = new Date(result.created_at);
    const endTime = new Date(result.completed_at || new Date()); // Fallback to now if not completed
    const timeSpentSeconds = Math.max(0, Math.floor((endTime - startTime) / 1000));
    
    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${m}m ${s}s`;
        return `${m}m ${s}s`;
    };

    // Chart Data
    const pieData = [
        { name: 'Correct', value: correctAnswers, color: '#4f46e5' }, // indigo-600
        { name: 'Incorrect', value: totalQuestions - correctAnswers, color: '#e5e7eb' } // gray-200
    ];

    // Group answers by section for detailed analysis
    const sectionPerformance = answers.reduce((acc, answer) => {
        const sectionName = answer.question?.section?.title || `Part ${answer.question?.section?.order || '?'}`;
        const sectionType = answer.question?.section?.type || 'unknown';
        
        if (!acc[sectionName]) {
            acc[sectionName] = { total: 0, correct: 0, type: sectionType, scoreSum: 0, gradedCount: 0 };
        }
        
        acc[sectionName].total += 1;
        
        if (sectionType === 'writing' || sectionType === 'speaking') {
             if (answer.submission && answer.submission.human_score !== null) {
                 acc[sectionName].scoreSum += parseFloat(answer.submission.human_score);
                 acc[sectionName].gradedCount += 1;
             }
        } else {
             if (answer.is_correct) acc[sectionName].correct += 1;
        }
        
        return acc;
    }, {});

    // Helper to calculate Band Score based on percentage (Approximate IELTS scale)
    const calculateBandScore = (correct, total) => {
        if (!total) return 0;
        const percentage = (correct / total) * 100;
        
        if (percentage >= 88) return 9.0;
        if (percentage >= 83) return 8.5;
        if (percentage >= 78) return 8.0;
        if (percentage >= 73) return 7.5;
        if (percentage >= 68) return 7.0;
        if (percentage >= 60) return 6.5;
        if (percentage >= 50) return 6.0;
        if (percentage >= 39) return 5.5;
        if (percentage >= 30) return 5.0;
        if (percentage >= 23) return 4.5;
        if (percentage >= 15) return 4.0;
        return 0;
    };

    const barData = Object.keys(sectionPerformance).map(key => {
        const section = sectionPerformance[key];
        const isSubjective = section.type === 'writing' || section.type === 'speaking';
        
        let displayValue = 0;
        let scorePercent = 0;
        
        if (isSubjective) {
            // Calculate average band score for the section
            const avgBand = section.gradedCount > 0 ? section.scoreSum / section.gradedCount : 0;
            displayValue = Math.round(avgBand * 2) / 2;
            scorePercent = (displayValue / 9) * 100;
        } else {
            // Convert objective score to Band Score
            displayValue = calculateBandScore(section.correct, section.total);
            scorePercent = (displayValue / 9) * 100;
        }

        return {
            name: key,
            score: scorePercent, // For bar height/width (0-100)
            displayValue: displayValue, // Band Score
            isSubjective: true, // Treat all as subjective for display purposes (Band Score)
            total: section.total,
            correct: section.correct
        };
    });

    // Recalculate Overall Band Score from section bands
    const calculatedOverallBand = (() => {
        const bands = barData.map(d => d.displayValue);
        if (bands.length === 0) return 0;
        const sum = bands.reduce((a, b) => a + b, 0);
        const avg = sum / bands.length;
        // Round to nearest 0.5
        return Math.round(avg * 2) / 2;
    })();

    // Recommendations based on score
    const getRecommendation = (score, isSubjective = false) => {
        // If subjective, score is Band Score (0-9)
        // If objective, score might be passed as 0-10 (from percentage/10)
        
        const normalizedScore = isSubjective ? score : score; 
        
        if (normalizedScore >= 8.5) return "Excellent! You have mastered this section. Maintain your practice.";
        if (normalizedScore >= 7.0) return "Great job! Focus on complex nuances to reach the highest band.";
        if (normalizedScore >= 6.0) return "Good. Review your mistakes and practice more challenging questions.";
        if (normalizedScore >= 5.0) return "Fair. You need to build a stronger foundation in this area.";
        return "Needs improvement. Focus on basics and practice regularly.";
    };

    const isPendingEvaluation = result.status === 'pending_evaluation';
    const isWritingOrSpeaking = test.type === 'writing' || test.type === 'speaking' || answers.some(a => a.submission);

    // Filter out Accuracy Pie Chart for Writing/Speaking as it's not relevant
    const showAccuracy = false;

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-4 border border-gray-100 shadow-lg rounded-lg">
                    <p className="font-bold text-gray-900 mb-1">{label}</p>
                    <p className="text-sm text-indigo-600 font-semibold">
                        {data.isSubjective 
                            ? `Band Score: ${data.displayValue}` 
                            : `Score: ${data.displayValue}%`}
                    </p>
                </div>
            );
        }
        return null;
    };

    // Helper to format answers (handle JSON strings for gaps/multiple answers)
    const formatAnswerText = (text) => {
        if (!text) return 'N/A';
        try {
            // Check if it looks like a JSON array
            if (typeof text === 'string' && (text.startsWith('[') || text.startsWith('{'))) {
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed)) {
                    return parsed.join(', ');
                }
                return JSON.stringify(parsed);
            }
            return text;
        } catch (e) {
            return text;
        }
    };

    const formatQuestionText = (text) => {
        if (!text) return 'Question text not available';
        // Supports [gap] or underscores (3 or more)
        const gapRegex = /\[gap\]|_{3,}/g;
        if (text.includes('[gap]') || /_{3,}/.test(text)) {
            const parts = text.split(gapRegex);
            return (
                <span>
                    {parts.map((part, i) => (
                        <span key={i}>
                            {part}
                            {i < parts.length - 1 && (
                                <span className="inline-block mx-1 font-bold text-gray-400 select-none">__________</span>
                            )}
                        </span>
                    ))}
                </span>
            );
        }
        return text;
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                {/* Pending Evaluation Banner */}
                {isPendingEvaluation && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-4 shadow-sm"
                    >
                        <div className="bg-amber-100 p-3 rounded-full text-amber-600 flex-shrink-0">
                            <Clock size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-amber-900 mb-1">Evaluation in Progress</h3>
                            <p className="text-amber-800">
                                Your writing/speaking responses have been submitted to the teacher panel. 
                                You will be notified (or check back here) once the review is complete and your final score is updated.
                            </p>
                        </div>
                    </motion.div>
                )}

                {/* Header */}
                <div className="mb-8">
                    <Link to="/dashboard" className="inline-flex items-center text-gray-500 hover:text-indigo-600 mb-4 transition-colors">
                        <ArrowLeft size={18} className="mr-1" /> Back to Dashboard
                    </Link>
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center"
                    >
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{test.title}</h1>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span className="flex items-center"><Clock size={16} className="mr-1" /> {formatTime(timeSpentSeconds)}</span>
                                <span className="flex items-center"><BookOpen size={16} className="mr-1" /> {test.type.charAt(0).toUpperCase() + test.type.slice(1)}</span>
                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                                    test.test_format?.startsWith('partial') 
                                        ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                }`}>
                                    {test.test_format?.startsWith('partial') ? 'Partial' : 'Full'} Test
                                </span>
                                {showAccuracy && <span className="flex items-center"><Award size={16} className="mr-1" /> {accuracy}% Accuracy</span>}
                            </div>
                        </div>
                        <div className="mt-6 md:mt-0 text-right">
                            <div className="text-sm text-gray-500 mb-1">Overall Band Score</div>
                            <div className="text-5xl font-extrabold text-indigo-600">
                                {isPendingEvaluation ? (
                                    <span className="text-4xl text-amber-500">Pending</span>
                                ) : (
                                    calculatedOverallBand || 'N/A'
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Accuracy Card - Only for Objective Tests */}
                    {showAccuracy && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-1 flex flex-col items-center justify-center"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                            <Target className="text-indigo-500" size={20} /> Accuracy
                        </h3>
                        <div className="h-48 w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                                <span className="text-3xl font-bold text-gray-900">{accuracy}%</span>
                                <span className="text-xs text-gray-500">Correct</span>
                            </div>
                        </div>
                        <div className="mt-4 text-center">
                            <p className="text-gray-600">
                                You answered <span className="font-bold text-indigo-600">{correctAnswers}</span> out of <span className="font-bold">{totalQuestions}</span> questions correctly.
                            </p>
                        </div>
                    </motion.div>
                    )}

                    {/* Section Performance */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 ${showAccuracy ? 'lg:col-span-2' : 'lg:col-span-3'}`}
                    >
                        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                            <BarChart2 className="text-indigo-500" size={20} /> Section Analysis
                        </h3>
                        <div className="h-64 w-full">
                            {isPendingEvaluation && isWritingOrSpeaking ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                    <Clock size={48} className="mb-4 text-amber-200" />
                                    <p className="text-lg font-medium text-gray-500">Analysis pending evaluation</p>
                                    <p className="text-sm text-gray-400">Scores will appear here once graded.</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} layout="vertical" margin={{ left: 40, right: 20, top: 20, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                        <XAxis type="number" domain={[0, 100]} hide />
                                        <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12, fill: '#6b7280' }} />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f9fafb' }} />
                                        <Bar dataKey="score" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={20} name="Score %" />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Recommendations Section */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8"
                >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Award className="text-indigo-500" size={20} /> Performance Insights
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {barData.map((section, idx) => (
                            <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-medium text-gray-900">{section.name}</h4>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                        section.score >= 80 ? 'bg-green-100 text-green-700' :
                                        section.score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {section.isSubjective ? `Band ${section.displayValue}` : `${section.displayValue}%`}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">
                                    {getRecommendation(section.isSubjective ? section.displayValue : section.displayValue / 10, section.isSubjective)}
                                </p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Detailed Answers List */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                >
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-900">Detailed Review</h3>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Read-only</span>
                    </div>
                    <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                        {answers.map((ans, idx) => {
                            const hasSubmission = ans.submission;
                            const isPending = hasSubmission && ans.submission.status === 'pending';
                            const isEvaluated = hasSubmission && (ans.submission.status === 'evaluated' || ans.submission.status === 'graded');
                            
                            // Determine status color/icon
                            let statusColor = 'bg-red-100 text-red-600';
                            let StatusIcon = HelpCircle;
                            
                            if (ans.is_correct) {
                                statusColor = 'bg-green-100 text-green-600';
                                StatusIcon = CheckCircle;
                            } else if (isPending) {
                                statusColor = 'bg-amber-100 text-amber-600';
                                StatusIcon = Clock;
                            } else if (isEvaluated) {
                                statusColor = 'bg-indigo-100 text-indigo-600';
                                StatusIcon = MessageSquare;
                            }

                            return (
                                <div key={idx} className="p-6 hover:bg-gray-50 transition-colors flex flex-col gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${statusColor}`}>
                                            <StatusIcon size={16} />
                                        </div>
                                        <div className="flex-grow">
                                            <p className="text-sm font-medium text-gray-900 mb-2">
                                                Question {idx + 1}: <span className="text-gray-600 font-normal">{formatQuestionText(ans.question?.content || ans.question?.text)}</span>
                                            </p>
                                            
                                            <div className="flex flex-col gap-3 text-sm">
                                                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Your Answer</span>
                                                    {ans.user_answer && ans.user_answer.startsWith('http') && (ans.user_answer.includes('cloudinary') || ans.user_answer.includes('speaking_recordings')) ? (
                                                        <div className="mt-2">
                                                            <audio controls className="w-full h-10" src={ans.user_answer} />
                                                            <p className="text-[10px] text-gray-400 mt-1">Audio recording submitted</p>
                                                        </div>
                                                    ) : (
                                                        <span className="font-medium text-gray-800 whitespace-pre-wrap">{formatAnswerText(ans.user_answer)}</span>
                                                    )}
                                                </div>

                                                {!ans.is_correct && !isPending && !isEvaluated && (
                                                    <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                                                        <span className="block text-xs font-bold text-red-500 uppercase mb-1">Correct Answer</span>
                                                        <span className="font-medium text-gray-900">{formatAnswerText(ans.question?.correct_answer)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Feedback Section */}
                                    {hasSubmission && (
                                        <div className="ml-12">
                                            {isPending && (
                                                <div className="flex items-center gap-2 text-amber-600 text-sm italic bg-amber-50 p-3 rounded-lg border border-amber-100">
                                                    <Clock size={16} />
                                                    <span>This response is currently under review by an instructor.</span>
                                                </div>
                                            )}

                                            {ans.submission.human_feedback && (
                                                <div className={`rounded-lg p-4 mt-2 ${isDarkMode ? 'bg-indigo-900/20 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-100'}`}>
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h4 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-indigo-300' : 'text-indigo-900'}`}>
                                                            <MessageSquare size={16} /> Instructor Feedback
                                                        </h4>
                                                        {ans.submission.human_score !== null && ans.submission.human_score !== undefined && (
                                                            <span className={`px-2 py-1 rounded text-xs font-bold border ${isDarkMode ? 'bg-indigo-900/40 text-indigo-300 border-indigo-800/30' : 'bg-indigo-100 text-indigo-700 border-indigo-200'}`}>
                                                                Score: {ans.submission.human_score}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={`text-sm whitespace-pre-wrap leading-relaxed ${isDarkMode ? 'text-indigo-200' : 'text-indigo-800'}`}>
                                                        {typeof ans.submission.human_feedback === 'string' 
                                                            ? ans.submission.human_feedback 
                                                            : (ans.submission.human_feedback.general || ans.submission.human_feedback.comment || JSON.stringify(ans.submission.human_feedback))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default StudentResult;
