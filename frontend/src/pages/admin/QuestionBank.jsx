import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
        Plus,
        Edit,
        Trash2,
        List,
        Filter,
        HelpCircle,
        X,
        CheckCircle,
        ChevronDown,
        ChevronUp,
        Copy,
        Layers,
        ChevronLeft,
        ChevronRight
    } from 'lucide-react';
import toast from 'react-hot-toast';

const QuestionBank = () => {
    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [sections, setSections] = useState([]);
    const [selectedSection, setSelectedSection] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('');
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [validationErrors, setValidationErrors] = useState({});
    
    // Group Mode State
    const [isGroupMode, setIsGroupMode] = useState(false);
    const [subQuestions, setSubQuestions] = useState([]);
    const [bulkCount, setBulkCount] = useState(5);

    // Form State
    const [formData, setFormData] = useState({
        section_id: '',
        type: 'mcq',
        content: '',
        marks: 1,
        options: ['', '', '', ''],
        correct_answer: '',
        order: 1
    });

    // Initial Load: Fetch Tests
    useEffect(() => {
        const fetchTests = async () => {
            try {
                const response = await api.get('/admin/tests');
                setTests(response.data);
            } catch (error) {
                console.error('Error fetching tests:', error);
            }
        };
        fetchTests();
    }, []);

    // Fetch sections when a test is selected
    useEffect(() => {
        if (selectedTest) {
            const fetchSections = async () => {
                try {
                    const response = await api.get(`/admin/sections?test_id=${selectedTest}`);
                    setSections(response.data);
                    setSelectedSection(null);
                    setQuestions([]);
                } catch (error) {
                    console.error('Error fetching sections:', error);
                }
            };
            fetchSections();
        } else {
            setSections([]);
            setSelectedSection(null);
            setQuestions([]);
        }
    }, [selectedTest]);

    // Fetch questions when a section is selected
    useEffect(() => {
        if (selectedSection) {
            fetchQuestions(selectedSection);

            // Set default question type based on section
            const currentSection = sections.find(s => s.id == selectedSection);
            const sectionType = currentSection?.type?.toLowerCase() || '';
            let defaultType = 'mcq';
            if (sectionType === 'writing') defaultType = 'writing_task';
            if (sectionType === 'speaking') defaultType = 'speaking_task';

            setFormData(prev => ({
                ...prev,
                section_id: selectedSection,
                type: defaultType
            }));
        } else {
            setQuestions([]);
        }
    }, [selectedSection, sections]);

    const fetchQuestions = async (sectionId, page = 1) => {
        setLoading(true);
        try {
            const params = {
                section_id: sectionId,
                page,
                search: searchQuery,
                type: filterType
            };
            const response = await api.get('/admin/questions', { params });
            // Check if response.data is paginated (has data property) or just an array
            if (response.data.data && Array.isArray(response.data.data)) {
                setQuestions(response.data.data);
                setPagination({
                    current_page: response.data.current_page,
                    last_page: response.data.last_page,
                    total: response.data.total
                });
            } else {
                setQuestions(Array.isArray(response.data) ? response.data : []);
                setPagination({
                    current_page: 1,
                    last_page: 1,
                    total: Array.isArray(response.data) ? response.data.length : 0
                });
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const addOption = () => {
        setFormData({ ...formData, options: [...formData.options, ''] });
    };

    const removeOption = (index) => {
        const newOptions = formData.options.filter((_, i) => i !== index);
        setFormData({ ...formData, options: newOptions });
    };

    const parseOptions = (raw) => {
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
            const trimmed = raw.trim();
            if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
                try {
                    const arr = JSON.parse(trimmed);
                    return Array.isArray(arr) ? arr : [trimmed];
                } catch {
                    // fall through to split
                }
            }
            if (trimmed.includes(',')) {
                return trimmed.split(',').map(s => s.trim()).filter(Boolean);
            }
            if (trimmed.includes('|')) {
                return trimmed.split('|').map(s => s.trim()).filter(Boolean);
            }
            return trimmed ? [trimmed] : [];
        }
        return [];
    };

    const parseCorrect = (raw) => {
        if (typeof raw === 'number') return raw;
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
            const t = raw.trim();
            // try JSON (e.g., '"Paris"' or 2 or '["A","B"]')
            try {
                const parsed = JSON.parse(t);
                return parsed;
            } catch {
                // ignore
            }
            const idx = Number(t);
            if (!Number.isNaN(idx)) return idx;
            return t;
        }
        return null;
    };

    const handleEdit = (question) => {
        setFormData({
            section_id: question.section_id,
            type: question.type,
            content: question.content,
            marks: question.marks,
            options: parseOptions(question.options).length > 0 ? parseOptions(question.options) : ['', '', '', ''],
            correct_answer: parseCorrect(question.correct_answer),
            order: question.order
        });
        setEditingId(question.id);
        
        // Handle Group Questions
        if (question.children && question.children.length > 0) {
            setIsGroupMode(true);
            setSubQuestions((question.children || []).map(child => ({
                id: child.id,
                type: child.type,
                content: child.content,
                marks: child.marks,
                options: parseOptions(child.options).length > 0 ? parseOptions(child.options) : ['', '', '', ''],
                correct_answer: parseCorrect(child.correct_answer)
            })));
        } else if (question.type === 'group') {
             // Case where it's a group but has no children yet (should be rare)
             setIsGroupMode(true);
             setSubQuestions([]);
        } else {
            setIsGroupMode(false);
            setSubQuestions([]);
        }
        
        setShowModal(true);
        setValidationErrors({});
    };

    const handleAddSubQuestion = () => {
        setSubQuestions([
            ...subQuestions,
            {
                type: 'mcq',
                content: '',
                marks: 1,
                options: ['', '', '', ''],
                correct_answer: ''
            }
        ]);
    };

    const handleBulkAddSubQuestions = (count) => {
        const newQuestions = Array(count).fill().map(() => ({
            type: 'mcq',
            content: '',
            marks: 1,
            options: ['', '', '', ''],
            correct_answer: ''
        }));
        setSubQuestions([...subQuestions, ...newQuestions]);
    };

    const handleDuplicateSubQuestion = (index) => {
        const questionToDuplicate = { ...subQuestions[index] };
        // Deep copy options if array
        if (Array.isArray(questionToDuplicate.options)) {
            questionToDuplicate.options = [...questionToDuplicate.options];
        }
        const newSubs = [...subQuestions];
        newSubs.splice(index + 1, 0, questionToDuplicate);
        setSubQuestions(newSubs);
    };

    const handleRemoveSubQuestion = (index) => {
        const newSubs = subQuestions.filter((_, i) => i !== index);
        setSubQuestions(newSubs);
    };

    const handleSubQuestionChange = (index, field, value) => {
        const newSubs = [...subQuestions];
        newSubs[index] = { ...newSubs[index], [field]: value };
        setSubQuestions(newSubs);
    };

    const handleSubQuestionOptionChange = (qIndex, oIndex, value) => {
        const newSubs = [...subQuestions];
        const newOptions = [...newSubs[qIndex].options];
        newOptions[oIndex] = value;
        newSubs[qIndex].options = newOptions;
        setSubQuestions(newSubs);
    };

    const processSubmit = async (shouldClose) => {
        setSubmitting(true);
        try {
            // Use FormData for multipart support (consistent with TestBuilder)
            const submitData = new FormData();
            
            // Basic fields
            submitData.append('section_id', formData.section_id);
            submitData.append('type', isGroupMode ? 'group' : formData.type);
            submitData.append('content', formData.content || '');
            submitData.append('marks', formData.marks || 1);
            submitData.append('order', formData.order || 1);

            // Handle options as JSON string
            const options = formData.type === 'mcq' ? formData.options : [];
            submitData.append('options', JSON.stringify(options));

            // Handle correct_answer as JSON string (array)
            const caValue = Array.isArray(formData.correct_answer) 
                ? formData.correct_answer 
                : (formData.correct_answer ? [formData.correct_answer] : []);
            submitData.append('correct_answer', JSON.stringify(caValue));

            // Handle sub_questions as JSON string if in group mode
            if (isGroupMode) {
                const processedSubQuestions = (subQuestions || []).map((sub, index) => {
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
                });
                submitData.append('sub_questions', JSON.stringify(processedSubQuestions));
            }

            if (editingId) {
                // For PUT with FormData in Laravel, we often need to use POST with _method=PUT
                submitData.append('_method', 'PUT');
                await api.post(`/admin/questions/${editingId}`, submitData);
            } else {
                await api.post('/admin/questions', submitData);
            }
            
            fetchQuestions(selectedSection);
            
            toast.success(editingId ? 'Question updated successfully' : 'Question added successfully');
            setValidationErrors({});

            if (shouldClose) {
                setShowModal(false);
                setEditingId(null);
                setFormData({
                    section_id: selectedSection,
                    type: 'mcq',
                    content: '',
                    marks: 1,
                    options: ['', '', '', ''],
                    correct_answer: '',
                    order: questions.length + 1
                });
                setIsGroupMode(false);
                setSubQuestions([]);
            } else {
                // Prepare for next entry
                setEditingId(null);
                setFormData({
                    section_id: selectedSection,
                    type: isGroupMode ? 'group' : 'mcq',
                    content: '',
                    marks: 1,
                    options: ['', '', '', ''],
                    correct_answer: '',
                    order: questions.length + 1
                });
                setSubQuestions([]);
                // Keep current mode (Group/Single)
            }
        } catch (error) {
            console.error('Error saving question:', error);
            if (error.response?.status === 422 && error.response?.data?.errors) {
                setValidationErrors(error.response.data.errors);
                toast.error('Validation failed. Please check the form.');
            } else {
                const message = error.response?.data?.message || 'Failed to save question. Please check inputs.';
                toast.error(message);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        processSubmit(true);
    };

    const handleSaveAndAddAnother = () => {
        processSubmit(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this question?')) {
            try {
                await api.delete(`/admin/questions/${id}`);
                fetchQuestions(selectedSection);
                setSelectedIds(prev => prev.filter(item => item !== id));
                toast.success('Question deleted');
            } catch (error) {
                console.error('Error deleting question:', error);
                toast.error('Failed to delete question');
            }
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        
        if (window.confirm(`Are you sure you want to delete ${selectedIds.length} questions?`)) {
            try {
                await api.post('/admin/questions/bulk-delete', { ids: selectedIds });
                fetchQuestions(selectedSection);
                setSelectedIds([]);
                toast.success(`${selectedIds.length} questions deleted`);
            } catch (error) {
                console.error('Error deleting questions:', error);
                toast.error('Failed to delete questions');
            }
        }
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === (questions || []).length) {
            setSelectedIds([]);
        } else {
            setSelectedIds((questions || []).map(q => q.id));
        }
    };

    const toggleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(item => item !== id));
        } else {
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const insertGap = (subIndex = null) => {
        const gapText = " __________ ";
        if (subIndex !== null) {
            // Insert into sub-question content
            const currentContent = subQuestions[subIndex].content || "";
            // Try to find the input element by value or traversing
            // This is imperfect but better than nothing without refs
            // We can query selector by value? No, value changes.
            // We rely on simple append for subquestions for now as they are small inputs usually
            handleSubQuestionChange(subIndex, 'content', currentContent + gapText);
        } else {
            // Insert into main content
            // We need to use onMouseDown on the button to prevent focus loss
            // But since we didn't update the button props yet, we query selector
            const textArea = document.querySelector('textarea[name="content"]');
            
            // Only use selection if the textarea was the last active element or we can focus it
            // Actually, if the button is clicked, textArea.selectionStart is still valid in most browsers
            // even if focus is lost, provided we don't focus something else explicitly?
            // But let's be safe: we query it.
            
            if (textArea) {
                const start = textArea.selectionStart || formData.content.length;
                const end = textArea.selectionEnd || formData.content.length;
                const text = formData.content;
                
                // If start/end are 0 (start of text) but user didn't click there, 
                // it might be default. But usually it remembers last position.
                
                const newText = text.substring(0, start) + gapText + text.substring(end);
                
                setFormData({
                    ...formData,
                    content: newText
                });
                
                // Restore focus and cursor
                setTimeout(() => {
                    textArea.focus();
                    textArea.setSelectionRange(start + gapText.length, start + gapText.length);
                }, 0);
            } else {
                setFormData({
                    ...formData,
                    content: formData.content + gapText
                });
            }
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-0.5">
                    <h1 className="text-xl font-black text-slate-900 tracking-tight">Question Bank</h1>
                    <p className="text-slate-500 font-medium text-[13px]">Manage questions for each test section.</p>
                </div>
                <div className="flex items-center gap-3">
                    {selectedIds.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all border border-red-200 font-bold text-[13px] active:scale-95"
                        >
                            <Trash2 size={18} />
                            <span>Delete Selected ({selectedIds.length})</span>
                        </button>
                    )}
                    {selectedSection && (
                        <button
                            onClick={() => {
                                setShowModal(true);
                                setEditingId(null);
                                setSubQuestions([]);
                                setIsGroupMode(false);
                                setFormData(prev => ({ ...prev, content: '', options: ['', '', '', ''], correct_answer: '' }));
                                setValidationErrors({});
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/10 font-bold text-[13px] active:scale-95"
                        >
                            <Plus size={18} />
                            <span>Add Question</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div>
                    <label className="block text-[12px] font-black text-slate-400 uppercase tracking-wider mb-2">1. Select Test</label>
                    <div className="relative">
                        <select
                            value={selectedTest || ''}
                            onChange={(e) => setSelectedTest(e.target.value)}
                            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none appearance-none transition-all text-[13px] font-medium text-slate-700"
                        >
                            <option value="">-- Choose Test --</option>
                            {(tests || []).map(test => (
                                <option key={test.id} value={test.id}>{test.title}</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-400">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-[12px] font-black text-slate-400 uppercase tracking-wider mb-2">2. Select Section</label>
                    <div className="relative">
                        <select
                            value={selectedSection || ''}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            disabled={!selectedTest}
                            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none appearance-none transition-all text-[13px] font-medium text-slate-700 disabled:opacity-50"
                        >
                            <option value="">-- Choose Section --</option>
                            {(sections || []).map(section => (
                                <option key={section.id} value={section.id}>{section.title} ({section.type})</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-400">
                            <List size={16} />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-[12px] font-black text-slate-400 uppercase tracking-wider mb-2">Search Content</label>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search questions..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchQuestions(selectedSection)}
                            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-[13px] font-medium text-slate-700"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-400">
                            <Filter size={16} />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-[12px] font-black text-slate-400 uppercase tracking-wider mb-2">Question Type</label>
                    <div className="flex gap-2">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="flex-1 pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none appearance-none transition-all text-[13px] font-medium text-slate-700"
                        >
                            <option value="">All Types</option>
                            <option value="mcq">MCQ</option>
                            <option value="fill_blank">Fill Blank</option>
                            <option value="group">Group/Passage</option>
                            <option value="writing_task">Writing</option>
                            <option value="speaking_task">Speaking</option>
                        </select>
                        <button
                            onClick={() => fetchQuestions(selectedSection)}
                            disabled={!selectedSection}
                            className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm"
                        >
                            Go
                        </button>
                    </div>
                </div>
            </div>

            {/* Questions List */}
            {!selectedSection ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <HelpCircle className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No Section Selected</h3>
                    <p className="mt-2 text-gray-500">Please select a test and section to view questions.</p>
                </div>
            ) : loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                </div>
            ) : questions.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <HelpCircle className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No Questions Found</h3>
                    <p className="mt-2 text-gray-500 mb-6">This section has no questions yet.</p>
                    <button
                        onClick={() => {
                                setShowModal(true);
                                setEditingId(null);
                                setSubQuestions([]);
                                setIsGroupMode(false);
                                setFormData(prev => ({ ...prev, content: '', options: ['', '', '', ''], correct_answer: '' }));
                                setValidationErrors({});
                            }}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 mx-auto transition-all shadow-lg font-bold"
                    >
                        <Plus size={20} />
                        <span>Add Your First Question</span>
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-2 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <input
                            type="checkbox"
                            id="selectAll"
                            checked={(selectedIds.length === (questions || []).length) && (questions || []).length > 0}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer ml-1"
                        />
                        <label htmlFor="selectAll" className="text-sm font-bold text-slate-700 cursor-pointer">
                            Select All Questions ({(questions || []).length})
                        </label>
                    </div>

                    <div className="space-y-4">
                        {(questions || []).map((question, index) => (
                            <div key={question.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-colors flex items-start gap-4">
                                <div className="pt-1">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(question.id)}
                                        onChange={() => toggleSelect(question.id)}
                                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                                    />
                                </div>
                                <div className="flex-1 flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-black uppercase">Q{index + 1}</span>
                                            <span className="uppercase text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 tracking-wider">{question.type}</span>
                                            <span className="text-[11px] font-bold text-slate-400">{question.marks} marks</span>
                                        </div>
                                        <h4 className="font-bold text-slate-900 text-base mb-2">{question.content}</h4>

                                        {/* Display Group/Passage Info */}
                                        {question.children && question.children.length > 0 ? (
                                            <div className="mt-3 bg-gray-50 p-3 rounded-lg border border-gray-200">
                                                <p className="text-sm font-semibold text-indigo-700 mb-2 flex items-center gap-2">
                                                    <List size={16} />
                                                    Question Set ({question.children.length} questions)
                                                </p>
                                                <ul className="space-y-2">
                                                    {(question.children || []).map((child, idx) => (
                                                        <li key={child.id || idx} className="text-sm text-gray-700 flex items-start gap-2 bg-white p-2 rounded border border-gray-100">
                                                            <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded text-xs font-bold mt-0.5">{idx + 1}</span>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="truncate font-medium">{child.content}</p>
                                                                <div className="flex gap-2 text-xs text-gray-500 mt-1">
                                                                    <span className="uppercase">{child.type}</span>
                                                                    <span>•</span>
                                                                    <span>{child.marks} marks</span>
                                                                </div>
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ) : (
                                            /* Display Options for Single MCQ */
                                            question.type === 'mcq' && question.options ? (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                                    {(parseOptions(question.options) || []).map((opt, i) => {
                                                        const correct = parseCorrect(question.correct_answer);
                                                        const isCorrect = typeof correct === 'number' ? i === correct : correct === opt;
                                                        return (
                                                            <div key={i} className={`px-3 py-2 rounded border ${isCorrect ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-600'}`}>
                                                                <span className="font-semibold mr-2">{String.fromCharCode(65 + i)}.</span>
                                                                {opt}
                                                                {isCorrect && <CheckCircle size={16} className="inline ml-2" />}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : null
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => handleEdit(question)}
                                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="Edit"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(question.id)}
                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination.last_page > 1 && (
                        <div className="flex items-center justify-between bg-white px-4 py-3 sm:px-6 rounded-xl border border-slate-200 shadow-sm mt-6">
                            <div className="flex flex-1 justify-between sm:hidden">
                                <button
                                    onClick={() => fetchQuestions(selectedSection, pagination.current_page - 1)}
                                    disabled={pagination.current_page === 1}
                                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => fetchQuestions(selectedSection, pagination.current_page + 1)}
                                    disabled={pagination.current_page === pagination.last_page}
                                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700">
                                        Showing <span className="font-medium">{(pagination.current_page - 1) * 10 + 1}</span> to <span className="font-medium">{Math.min(pagination.current_page * 10, pagination.total)}</span> of{' '}
                                        <span className="font-medium">{pagination.total}</span> results
                                    </p>
                                </div>
                                <div>
                                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                        <button
                                            onClick={() => fetchQuestions(selectedSection, pagination.current_page - 1)}
                                            disabled={pagination.current_page === 1}
                                            className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                                        >
                                            <span className="sr-only">Previous</span>
                                            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                        </button>
                                        
                                        {[...Array(pagination.last_page || 0)].map((_, i) => (
                                            <button
                                                key={i + 1}
                                                onClick={() => fetchQuestions(selectedSection, i + 1)}
                                                className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                                                    pagination.current_page === i + 1
                                                        ? 'z-10 bg-indigo-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'
                                                        : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                                                }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => fetchQuestions(selectedSection, pagination.current_page + 1)}
                                            disabled={pagination.current_page === pagination.last_page}
                                            className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                                        >
                                            <span className="sr-only">Next</span>
                                            <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900">{editingId ? 'Edit Question' : 'Add New Question'}</h3>
                            <button onClick={() => { setShowModal(false); setEditingId(null); }} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-6">
                            <form id="questionForm" onSubmit={handleSubmit} className="space-y-6">
                                {/* Mode Toggle */}
                                {!editingId && (
                                    <div className="flex bg-gray-100 p-1 rounded-lg w-fit mb-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsGroupMode(false)}
                                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${!isGroupMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                                        >
                                            Single Question
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsGroupMode(true)}
                                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${isGroupMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                                        >
                                            Question Set (Passage)
                                        </button>
                                    </div>
                                )}

                                {/* Single Question Form */}
                                {!isGroupMode && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Question Type</label>
                                            <select
                                                name="type"
                                                value={formData.type}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white transition-all"
                                            >
                                                {(() => {
                                                    const currentSection = sections.find(s => s.id == selectedSection);
                                                    const sectionType = currentSection?.type?.toLowerCase();
                                                    
                                                    if (sectionType === 'writing') {
                                                        return <option value="writing_task">Writing Task</option>;
                                                    } else if (sectionType === 'speaking') {
                                                        return <option value="speaking_task">Speaking Task</option>;
                                                    } else {
                                                        return (
                                                            <>
                                                                <option value="mcq">Multiple Choice (MCQ)</option>
                                                                <option value="fill_blank">Fill in the Blanks</option>
                                                                <option value="true_false">True/False/Not Given</option>
                                                                <option value="matching">Matching Headings</option>
                                                            </>
                                                        );
                                                    }
                                                })()}
                                            </select>
                                            {validationErrors.type && <p className="text-red-500 text-[11px] mt-1 font-bold">{validationErrors.type[0]}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Marks</label>
                                            <input
                                                type="number"
                                                name="marks"
                                                value={formData.marks}
                                                onChange={handleInputChange}
                                                min="1"
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all ${validationErrors.marks ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                            />
                                            {validationErrors.marks && <p className="text-red-500 text-[11px] mt-1 font-bold">{validationErrors.marks[0]}</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between items-center mb-1">
                                            <label className="block text-sm font-medium text-gray-700">Question Content</label>
                                            {formData.type === 'fill_blank' && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => insertGap()}
                                                    className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded border border-indigo-200 hover:bg-indigo-100"
                                                >
                                                    Insert Gap (____)
                                                </button>
                                            )}
                                        </div>
                                        <textarea
                                            name="content"
                                            value={formData.content}
                                            onChange={handleInputChange}
                                            rows="4"
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all ${validationErrors.content ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                            placeholder="Enter your question here..."
                                        ></textarea>
                                        {validationErrors.content && <p className="text-red-500 text-[11px] mt-1 font-bold">{validationErrors.content[0]}</p>}
                                    </div>

                                    {/* MCQ Options */}
                                    {formData.type === 'mcq' && (
                                        <div className="space-y-3">
                                            <label className="block text-sm font-medium text-gray-700">Options</label>
                                            {(formData.options || []).map((option, index) => (
                                                <div key={index} className="flex gap-2">
                                                    <div className="flex items-center justify-center w-8 h-10 bg-gray-100 rounded text-gray-500 font-medium">
                                                        {String.fromCharCode(65 + index)}
                                                    </div>
                                                    <input
                                                        type="text"
                                                        value={option}
                                                        onChange={(e) => handleOptionChange(index, e.target.value)}
                                                        className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${validationErrors[`options.${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                        placeholder={`Option ${index + 1}`}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOption(index)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            ))}
                                            {validationErrors.options && <p className="text-red-500 text-[11px] font-bold">{validationErrors.options[0]}</p>}
                                            <button
                                                type="button"
                                                onClick={addOption}
                                                className="text-sm text-indigo-600 font-medium hover:text-indigo-800 flex items-center gap-1"
                                            >
                                                <Plus size={16} /> Add Option
                                            </button>
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer</label>
                                        {formData.type === 'mcq' ? (
                                            <select
                                                name="correct_answer"
                                                value={formData.correct_answer}
                                                onChange={handleInputChange}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white transition-all ${validationErrors.correct_answer ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                            >
                                                <option value="">-- Select Correct Option --</option>
                                                {(formData.options || []).map((_, index) => (
                                                    <option key={index} value={index}>Option {String.fromCharCode(65 + index)}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                type="text"
                                                name="correct_answer"
                                                value={formData.correct_answer}
                                                onChange={handleInputChange}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${validationErrors.correct_answer ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                placeholder={formData.type === 'fill_blank' ? "e.g. answer1, answer2 (comma separated)" : "Enter correct answer"}
                                            />
                                        )}
                                        {validationErrors.correct_answer && <p className="text-red-500 text-[11px] mt-1 font-bold">{validationErrors.correct_answer[0]}</p>}
                                        <p className="text-xs text-gray-500 mt-1">For fill in blanks, separate multiple answers with commas.</p>
                                    </div>
                                </div>
                                )}

                                {/* Group Question Form */}
                                {isGroupMode && (
                                    <div className="space-y-6">
                                        {/* Parent Content */}
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <h4 className="font-medium text-gray-900 mb-3">Passage / Main Content</h4>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                                                <textarea
                                                    name="content"
                                                    value={formData.content}
                                                    onChange={handleInputChange}
                                                    rows="6"
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all ${validationErrors.content ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                    placeholder="Enter the passage, instructions or main content here..."
                                                ></textarea>
                                                {validationErrors.content && <p className="text-red-500 text-[11px] mt-1 font-bold">{validationErrors.content[0]}</p>}
                                            </div>
                                            <div className="mt-3">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks (optional display)</label>
                                                <input
                                                    type="number"
                                                    name="marks"
                                                    value={formData.marks}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                    placeholder="e.g. 10"
                                                />
                                            </div>
                                        </div>

                                        {/* Sub Questions */}
                                        <div>
                                            <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                                                <h4 className="font-medium text-gray-900">Questions in Set</h4>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-1">
                                                        <input 
                                                            type="number" 
                                                            min="1" 
                                                            max="50"
                                                            value={bulkCount}
                                                            onChange={(e) => setBulkCount(parseInt(e.target.value) || 1)}
                                                            className="w-12 text-center bg-transparent border-none focus:ring-0 p-1 text-sm font-medium"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleBulkAddSubQuestions(bulkCount)}
                                                            className="text-sm bg-white text-gray-700 px-3 py-1 rounded shadow-sm border border-gray-200 hover:bg-gray-50 font-medium whitespace-nowrap"
                                                        >
                                                            + Add {bulkCount}
                                                        </button>
                                                    </div>
                                                    <div className="h-6 w-px bg-gray-300 mx-1"></div>
                                                    <button
                                                        type="button"
                                                        onClick={handleAddSubQuestion}
                                                        className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-100 font-medium flex items-center gap-1 whitespace-nowrap"
                                                    >
                                                        <Plus size={16} /> Add One
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-4">
                                                {subQuestions.length === 0 ? (
                                                    <div className={`text-center py-8 border-2 border-dashed rounded-lg text-sm ${validationErrors.sub_questions ? 'border-red-500 bg-red-50 text-red-500' : 'border-gray-200 text-gray-500'}`}>
                                                        No questions added to this set yet.
                                                        {validationErrors.sub_questions && <p className="font-bold mt-1">{validationErrors.sub_questions[0]}</p>}
                                                    </div>
                                                ) : (
                                                    (subQuestions || []).map((subQ, idx) => (
                                                        <div key={idx} className={`border rounded-lg p-4 bg-white relative ${validationErrors[`sub_questions.${idx}.content`] || validationErrors[`sub_questions.${idx}.correct_answer`] ? 'border-red-500 ring-1 ring-red-500/10' : 'border-gray-200'}`}>
                                                            <div className="absolute top-3 right-3 flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDuplicateSubQuestion(idx)}
                                                                    className="text-gray-400 hover:text-indigo-600 transition-colors"
                                                                    title="Duplicate"
                                                                >
                                                                    <Copy size={18} />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveSubQuestion(idx)}
                                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                                    title="Remove"
                                                                >
                                                                    <X size={18} />
                                                                </button>
                                                            </div>
                                                            
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3 pr-8">
                                                                <div>
                                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                                                                    <select
                                                                        value={subQ.type}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'type', e.target.value)}
                                                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
                                                                    >
                                                                        <option value="mcq">MCQ</option>
                                                                        <option value="fill_blank">Fill in Blank</option>
                                                                        <option value="true_false">True/False</option>
                                                                        <option value="short_answer">Short Answer</option>
                                                                    </select>
                                                                </div>
                                                                <div>
                                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Marks</label>
                                                                    <input
                                                                        type="number"
                                                                        value={subQ.marks}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'marks', e.target.value)}
                                                                        className={`w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-indigo-500 outline-none ${validationErrors[`sub_questions.${idx}.marks`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="mb-3">
                                                                <div className="flex justify-between items-center mb-1">
                                                                    <label className="block text-xs font-medium text-gray-700">Question Text</label>
                                                                    {subQ.type === 'fill_blank' && (
                                                                        <button 
                                                                            type="button" 
                                                                            onClick={() => insertGap(idx)}
                                                                            className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded border border-gray-200 hover:bg-gray-200"
                                                                        >
                                                                            + Gap (____)
                                                                        </button>
                                                                    )}
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    value={subQ.content}
                                                                    onChange={(e) => handleSubQuestionChange(idx, 'content', e.target.value)}
                                                                    className={`w-full px-3 py-2 text-sm border rounded focus:ring-1 focus:ring-indigo-500 outline-none ${validationErrors[`sub_questions.${idx}.content`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                                    placeholder="Question text..."
                                                                />
                                                                {validationErrors[`sub_questions.${idx}.content`] && <p className="text-red-500 text-[10px] mt-1 font-bold">{validationErrors[`sub_questions.${idx}.content`][0]}</p>}
                                                            </div>

                                                            {subQ.type === 'mcq' && (
                                                                <div className="mb-3">
                                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Options</label>
                                                                    <div className="grid grid-cols-2 gap-2">
                                                                        {(subQ.options || []).map((opt, oIdx) => (
                                                                            <input
                                                                                key={oIdx}
                                                                                type="text"
                                                                                value={opt}
                                                                                onChange={(e) => handleSubQuestionOptionChange(idx, oIdx, e.target.value)}
                                                                                className={`w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-indigo-500 outline-none ${validationErrors[`sub_questions.${idx}.options.${oIdx}`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                                                placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 mb-1">Correct Answer</label>
                                                                {subQ.type === 'mcq' ? (
                                                                    <select
                                                                        value={subQ.correct_answer}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'correct_answer', e.target.value)}
                                                                        className={`w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-indigo-500 outline-none ${validationErrors[`sub_questions.${idx}.correct_answer`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                                    >
                                                                        <option value="">Select Correct Option</option>
                                                                        {(subQ.options || []).map((_, oIdx) => (
                                                                            <option key={oIdx} value={oIdx}>Option {String.fromCharCode(65 + oIdx)}</option>
                                                                        ))}
                                                                    </select>
                                                                ) : (
                                                                    <input
                                                                        type="text"
                                                                        value={subQ.correct_answer}
                                                                        onChange={(e) => handleSubQuestionChange(idx, 'correct_answer', e.target.value)}
                                                                        className={`w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-indigo-500 outline-none ${validationErrors[`sub_questions.${idx}.correct_answer`] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                                                                        placeholder="Correct answer"
                                                                    />
                                                                )}
                                                                {validationErrors[`sub_questions.${idx}.correct_answer`] && <p className="text-red-500 text-[10px] mt-1 font-bold">{validationErrors[`sub_questions.${idx}.correct_answer`][0]}</p>}
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Form Actions */}
                                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-5 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    
                                    {!editingId && (
                                        <button
                                            type="button"
                                            onClick={handleSaveAndAddAnother}
                                            disabled={submitting}
                                            className="px-5 py-2.5 text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors font-medium flex items-center gap-2"
                                        >
                                            <Layers size={18} />
                                            Save & Add Another
                                        </button>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle size={18} />
                                                Save Question
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuestionBank;
