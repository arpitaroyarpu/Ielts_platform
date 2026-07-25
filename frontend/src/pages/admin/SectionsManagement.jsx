import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { 
    Plus, 
    Search, 
    Edit, 
    Trash2, 
    BookOpen,
    Clock,
    Award,
    List,
    Headphones,
    PenTool,
    Mic,
    X,
    Filter,
    Eye
} from 'lucide-react';
import toast from 'react-hot-toast';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const SectionsManagement = () => {
    const location = useLocation();
    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [viewSection, setViewSection] = useState(null);
    
    // Form State
    const [formData, setFormData] = useState({
        test_id: '',
        type: 'listening',
        title: '',
        instructions: '',
        content: '',
        duration_minutes: 30,
        total_marks: 40,
        order: 1,
        files: null
    });

    // Initial Load: Fetch Tests
    useEffect(() => {
        const fetchTests = async () => {
            try {
                const response = await api.get('/admin/tests');
                setTests(response.data);

                // Auto-select test if passed from navigation
                if (location.state?.selectedTestId) {
                    setSelectedTest(location.state.selectedTestId);
                }
            } catch (error) {
                console.error('Error fetching tests:', error);
            }
        };
        fetchTests();
    }, [location.state]);

    // Fetch sections when a test is selected
    useEffect(() => {
        if (selectedTest) {
            fetchSections(selectedTest);
            setFormData(prev => ({ ...prev, test_id: selectedTest }));
        } else {
            setSections([]);
        }
    }, [selectedTest]);

    const fetchSections = async (testId) => {
        setLoading(true);
        try {
            const response = await api.get(`/admin/sections?test_id=${testId}`);
            setSections(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching sections:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = async (e) => {
        const files = e.target.files;
        setFormData(prev => ({
            ...prev,
            files: files
        }));

        // Extract text from PDF automatically for all section types
        if (files.length > 0) {
            const file = files[0];
            if (file.type === 'application/pdf') {
                try {
                    const arrayBuffer = await file.arrayBuffer();
                    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                    let fullText = '';

                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map(item => item.str).join(' ');
                        fullText += pageText + '\n\n';
                    }

                    // Determine target field: 'content' for reading/writing/speaking, 'instructions' for others
                    const targetField = ['reading', 'writing', 'speaking'].includes(formData.type) ? 'content' : 'instructions';

                    setFormData(prev => ({
                        ...prev,
                        [targetField]: fullText,
                        files: null // Clear files so they are NOT uploaded - Text only
                    }));
                    toast.success(`Text extracted successfully from PDF to ${targetField === 'content' ? 'Content' : 'Instructions'} field.`);
                } catch (error) {
                    console.error('Error parsing PDF:', error);
                    toast.error('Failed to extract text from PDF. Please copy and paste manually.');
                }
            }
        }
    };

    const handleEdit = (section) => {
        setFormData({
            test_id: section.test_id,
            type: section.type,
            title: section.title,
            instructions: section.instructions || '',
            content: section.content || '',
            duration_minutes: section.duration_minutes,
            total_marks: section.total_marks,
            order: section.order,
            files: null // Reset files on edit to avoid carrying over
        });
        setEditingId(section.id);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();

            // Append all simple fields
            Object.keys(formData).forEach(key => {
                if (key !== 'files' && formData[key] !== null && formData[key] !== undefined) {
                    data.append(key, formData[key]);
                }
            });

            // Append files if they exist
            if (formData.files) {
                for (let i = 0; i < formData.files.length; i++) {
                    data.append('files[]', formData.files[i]);
                }
            }

            if (editingId) {
                data.append('_method', 'PUT');
                await api.post(`/admin/sections/${editingId}`, data, {
                    headers: { 
                        'Content-Type': 'multipart/form-data'
                    }
                });
            } else {
                await api.post('/admin/sections', data, {
                    headers: { 
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }
            setShowModal(false);
            setEditingId(null);
            fetchSections(selectedTest);
            // Reset form but keep test_id
            setFormData({
                test_id: selectedTest,
                type: 'listening',
                title: `Section ${sections.length + 1}`, // Suggest next section title
                instructions: '',
                content: '',
                duration_minutes: 30,
                total_marks: 40,
                order: sections.length + 1,
                files: null
            });
            toast.success(editingId ? 'Section updated successfully' : 'Section added successfully');
        } catch (error) {
            console.error('Error saving section:', error);
            toast.error('Failed to save section. Please check the inputs.');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this section?')) {
            try {
                await api.delete(`/admin/sections/${id}`);
                fetchSections(selectedTest);
                toast.success('Section deleted successfully');
            } catch (error) {
                console.error('Error deleting section:', error);
                toast.error('Failed to delete section');
            }
        }
    };

    const getSectionIcon = (type) => {
        switch (type) {
            case 'listening': return <Headphones className="text-indigo-500" />;
            case 'reading': return <BookOpen className="text-emerald-500" />;
            case 'writing': return <PenTool className="text-purple-500" />;
            case 'speaking': return <Mic className="text-orange-500" />;
            default: return <List className="text-gray-500" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sections Management</h1>
                    <p className="text-gray-600 mt-1">Manage test sections (Listening, Reading, Writing, Speaking).</p>
                </div>
                {selectedTest && (
                    <button 
                        onClick={() => {
                            setFormData({
                                test_id: selectedTest,
                                type: 'listening',
                                title: `Section ${sections.length + 1}`,
                                instructions: '',
                                content: '',
                                duration_minutes: 30,
                                total_marks: 40,
                                order: sections.length + 1,
                                files: null
                            });
                            setEditingId(null);
                            setShowModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        <span>Add Section (Part {sections.length + 1})</span>
                    </button>
                )}
            </div>

            {/* Test Selector */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select a Test to Manage Sections</label>
                <div className="relative">
                    <select 
                        value={selectedTest || ''} 
                        onChange={(e) => setSelectedTest(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none bg-white text-base sm:text-sm"
                    >
                        <option value="">-- Choose an IELTS Test --</option>
                        {tests.map(test => (
                            <option key={test.id} value={test.id}>
                                {test.title} ({test.type.toUpperCase()})
                            </option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                        <Filter className="h-5 w-5 text-gray-400" />
                    </div>
                </div>
                {selectedTest && (
                     <p className="text-sm text-indigo-600 mt-2 flex items-center gap-1">
                        <List size={14} />
                        This test currently has {sections.length} parts. Add more sections to create Part {sections.length + 1}, {sections.length + 2}, etc.
                     </p>
                )}
            </div>

            {/* Sections List */}
            {!selectedTest ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <List className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No Test Selected</h3>
                    <p className="mt-2 text-gray-500">Please select a test from the dropdown above to view its sections.</p>
                </div>
            ) : loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                </div>
            ) : sections.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No Sections Found</h3>
                    <p className="mt-2 text-gray-500">This test has no sections yet. Add one to get started.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {['listening', 'reading', 'writing', 'speaking'].map(type => {
                        const typeSections = sections.filter(s => s.type === type).sort((a, b) => a.order - b.order);
                        if (typeSections.length === 0) return null;

                        return (
                            <div key={type} className="space-y-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                                    <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                        {getSectionIcon(type)}
                                    </div>
                                    <h2 className="text-lg font-bold text-gray-800 capitalize">
                                        {type} Module
                                        <span className="ml-2 text-sm font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                            {typeSections.length} {type === 'reading' ? 'Passages' : type === 'writing' ? 'Tasks' : 'Parts'}
                                        </span>
                                    </h2>
                                </div>
                                <div className="grid gap-4">
                                    {typeSections.map((section) => (
                                        <div key={section.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4 hover:border-indigo-300 transition-colors">
                                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                                <div className="p-3 bg-gray-50 rounded-lg relative">
                                                    {getSectionIcon(section.type)}
                                                    <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm">
                                                        {section.order}
                                                    </span>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900">
                                                        <span className="text-gray-500 font-medium mr-2">Part {section.order}:</span>
                                                        {section.title}
                                                    </h3>
                                                    <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                                                        <span className="flex items-center gap-1"><Clock size={14} /> {section.duration_minutes} min</span>
                                                        <span className="flex items-center gap-1"><Award size={14} /> {section.total_marks} marks</span>
                                                        {section.questions_count !== undefined && (
                                                            <span className="flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-bold">
                                                                {section.questions_count} Questions
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                                <button 
                                                    onClick={() => setViewSection(section)}
                                                    className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleEdit(section)}
                                                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                                                    title="Edit Section"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(section.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 flex-shrink-0">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingId ? 'Edit Section' : 'Add New Section'}
                            </h3>
                            <button onClick={() => { setShowModal(false); setEditingId(null); }} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
                            <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Section Type</label>
                                    <select 
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                    >
                                        <option value="listening">Listening</option>
                                        <option value="reading">Reading</option>
                                        <option value="writing">Writing</option>
                                        <option value="speaking">Speaking</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label>
                                    <input 
                                        type="text" 
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                        placeholder="e.g., Listening Section 1"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                                        <input 
                                            type="number" 
                                            name="duration_minutes"
                                            value={formData.duration_minutes}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
                                        <input 
                                            type="number" 
                                            name="total_marks"
                                            value={formData.total_marks}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                                    <textarea 
                                        name="instructions"
                                        value={formData.instructions}
                                        onChange={handleInputChange}
                                        rows="3"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                        placeholder="Instructions for the student..."
                                    ></textarea>
                                </div>

                                {(formData.type === 'reading' || formData.type === 'writing') && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Passage Content</label>
                                        <textarea 
                                            name="content"
                                            value={formData.content}
                                            onChange={handleInputChange}
                                            rows="10"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-base sm:text-sm"
                                            placeholder="Paste the reading passage text here..."
                                        ></textarea>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {formData.type === 'listening' ? 'Audio File' : 'Resources (PDF/Doc)'}
                                    </label>
                                    <input 
                                        type="file" 
                                        name="files"
                                        onChange={handleFileChange}
                                        multiple
                                        accept={formData.type === 'listening' ? "audio/*" : ".pdf,.doc,.docx,.txt"}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-base sm:text-sm"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {editingId ? 'Upload new files to replace existing ones.' : 
                                        (formData.type === 'listening' 
                                            ? 'Upload MP3, WAV, or M4A files for this section.' 
                                            : 'Upload reading materials or additional resources.')}
                                    </p>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 flex-shrink-0 bg-gray-50">
                                <button 
                                    type="button" 
                                    onClick={() => { setShowModal(false); setEditingId(null); }}
                                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors shadow-sm"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                                >
                                    {editingId ? 'Update Section' : 'Add Section'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {viewSection && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 flex-shrink-0">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <BookOpen size={20} className="text-indigo-600" />
                                Section Details
                            </h3>
                            <button onClick={() => setViewSection(null)} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                            <div className="flex flex-col sm:flex-row gap-6 border-b border-gray-100 pb-6">
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-500">Title</h4>
                                        <p className="text-lg font-bold text-gray-900">{viewSection.title}</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500">Type</h4>
                                            <span className="inline-block mt-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium capitalize">
                                                {viewSection.type}
                                            </span>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500">Duration</h4>
                                            <p className="text-gray-900 flex items-center gap-1 mt-1">
                                                <Clock size={16} className="text-gray-400" />
                                                {viewSection.duration_minutes} min
                                            </p>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500">Marks</h4>
                                            <p className="text-gray-900 flex items-center gap-1 mt-1">
                                                <Award size={16} className="text-gray-400" />
                                                {viewSection.total_marks}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Instructions</h4>
                                <div className="bg-gray-50 p-4 rounded-lg text-gray-700 text-sm leading-relaxed">
                                    {viewSection.instructions || <span className="text-gray-400 italic">No instructions provided.</span>}
                                </div>
                            </div>

                            {(viewSection.type === 'reading' || viewSection.type === 'writing') && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500 mb-2">{viewSection.type === 'reading' ? 'Reading' : 'Writing'} Passage Content</h4>
                                    <div className="bg-white border border-gray-200 p-4 rounded-lg text-gray-800 text-sm leading-relaxed whitespace-pre-wrap font-mono h-64 overflow-y-auto">
                                        {viewSection.content || <span className="text-gray-400 italic">No passage content available.</span>}
                                    </div>
                                </div>
                            )}

                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Resources</h4>
                                {viewSection.resources && viewSection.resources.length > 0 ? (
                                    <div className="text-sm text-indigo-600 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                        {viewSection.resources.length} resource(s) attached
                                    </div>
                                ) : (
                                    <span className="text-sm text-gray-400 italic">No resources attached.</span>
                                )}
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-100 flex justify-end flex-shrink-0 bg-gray-50">
                            <button 
                                onClick={() => setViewSection(null)}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SectionsManagement;
