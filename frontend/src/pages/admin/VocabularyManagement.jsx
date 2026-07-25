import React, { useState, useEffect } from 'react';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    Filter, 
    Book, 
    Volume2,
    X,
    Save,
    Loader
} from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const VocabularyManagement = () => {
    const [vocabularies, setVocabularies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const categories = ["All", "Academic", "Personality", "Communication", "Business", "General", "People"];
    const types = ["verb", "noun", "adjective", "adverb", "idiom", "phrasal verb"];

    const [formData, setFormData] = useState({
        word: '',
        phonetic: '',
        type: 'noun',
        definition: '',
        example: '',
        synonyms: '',
        category: 'General',
        audio_url: ''
    });

    useEffect(() => {
        fetchVocabularies();
    }, [selectedCategory]);

    const fetchVocabularies = async () => {
        try {
            setLoading(true);
            let url = '/vocabularies';
            if (selectedCategory !== 'All') {
                url += `?category=${selectedCategory}`;
            }
            const response = await api.get(url);
            setVocabularies(response.data);
        } catch (error) {
            console.error('Error fetching vocabulary:', error);
            toast.error('Failed to load vocabulary list');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const filteredVocabularies = vocabularies.filter(item => {
        const term = searchTerm.toLowerCase();
        return item.word.toLowerCase().includes(term) || 
               item.definition.toLowerCase().includes(term);
    });

    const resetForm = () => {
        setFormData({
            word: '',
            phonetic: '',
            type: 'noun',
            definition: '',
            example: '',
            synonyms: '',
            category: 'General',
            audio_url: ''
        });
        setEditMode(false);
        setCurrentId(null);
    };

    const handleEdit = (item) => {
        setFormData({
            word: item.word,
            phonetic: item.phonetic || '',
            type: item.type,
            definition: item.definition,
            example: item.example || '',
            synonyms: Array.isArray(item.synonyms) ? item.synonyms.join(', ') : (item.synonyms || ''),
            category: item.category,
            audio_url: item.audio_url || ''
        });
        setCurrentId(item.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this word?')) return;
        
        try {
            await api.delete(`/admin/vocabularies/${id}`);
            setVocabularies(vocabularies.filter(item => item.id !== id));
            toast.success('Word deleted successfully');
        } catch (error) {
            console.error('Error deleting word:', error);
            toast.error('Failed to delete word');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const dataToSubmit = {
                ...formData,
                synonyms: formData.synonyms.split(',').map(s => s.trim()).filter(s => s !== '')
            };

            if (editMode) {
                await api.put(`/admin/vocabularies/${currentId}`, dataToSubmit);
                toast.success('Vocabulary updated successfully');
            } else {
                await api.post('/admin/vocabularies', dataToSubmit);
                toast.success('Vocabulary added successfully');
            }

            fetchVocabularies();
            setShowModal(false);
            resetForm();
        } catch (error) {
            console.error('Error saving vocabulary:', error);
            toast.error(error.response?.data?.message || 'Failed to save vocabulary');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">IELTS Vocabulary</h1>
                    <p className="text-gray-600 mt-1">Manage vocabulary words, definitions, and examples.</p>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                >
                    <Plus size={20} />
                    <span>Add Word</span>
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="relative col-span-2">
                    <input
                        type="text"
                        placeholder="Search word or definition..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
                <div className="relative">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none bg-white"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                </div>
            </div>

            {/* Vocabulary List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader className="animate-spin text-indigo-600" size={32} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredVocabularies.length > 0 ? (
                            filteredVocabularies.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col group hover:shadow-md transition-shadow"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                                                {item.word}
                                            </h3>
                                            <span className="text-sm text-gray-500 font-mono">{item.phonetic}</span>
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => handleEdit(item)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700`}>
                                            {item.type}
                                        </span>
                                        <span className="ml-2 text-xs text-gray-500 uppercase tracking-wide">
                                            {item.category}
                                        </span>
                                    </div>

                                    <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                                        {item.definition}
                                    </p>

                                    {item.example && (
                                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mt-auto">
                                            <p className="text-xs text-gray-600 italic">
                                                "{item.example}"
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
                                <Book className="mx-auto h-12 w-12 text-gray-300" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No vocabulary found</h3>
                                <p className="mt-1 text-sm text-gray-500">Try adjusting your search or add a new word.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                            <h2 className="text-lg font-bold text-gray-900">
                                {editMode ? 'Edit Vocabulary' : 'Add New Word'}
                            </h2>
                            <button 
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Word</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.word}
                                        onChange={(e) => setFormData({...formData, word: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="e.g. Benevolent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phonetic</label>
                                    <input
                                        type="text"
                                        value={formData.phonetic}
                                        onChange={(e) => setFormData({...formData, phonetic: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        placeholder="e.g. /bəˈnevələnt/"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                                    >
                                        {types.map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                                    >
                                        {categories.filter(c => c !== 'All').map(c => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Definition</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={formData.definition}
                                    onChange={(e) => setFormData({...formData, definition: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                                    placeholder="Enter the definition..."
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Example Sentence</label>
                                <textarea
                                    rows="2"
                                    value={formData.example}
                                    onChange={(e) => setFormData({...formData, example: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                                    placeholder="Use the word in a sentence..."
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Synonyms (comma separated)</label>
                                <input
                                    type="text"
                                    value={formData.synonyms}
                                    onChange={(e) => setFormData({...formData, synonyms: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="kind, generous, charitable"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Audio URL (Optional)</label>
                                <input
                                    type="url"
                                    value={formData.audio_url}
                                    onChange={(e) => setFormData({...formData, audio_url: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="https://example.com/audio/word.mp3"
                                />
                            </div>

                            <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader size={18} className="animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            Save Word
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default VocabularyManagement;
