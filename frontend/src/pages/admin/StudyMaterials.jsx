import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { 
    Plus, Edit, Trash2, Search, X, FileText, Video, Link as LinkIcon, Download, BookOpen, Mic
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudyMaterials = ({ initialType = '', initialCategory = '' }) => {
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState(initialType);
    const [filterCategory, setFilterCategory] = useState(initialCategory);

    const [formData, setFormData] = useState({
        title: '',
        type: 'pdf',
        category: 'general',
        description: '',
        url: '',
        is_active: true
    });
    const [file, setFile] = useState(null);

    const categories = ['general', 'grammar', 'vocabulary', 'reading', 'writing', 'speaking', 'listening', 'tips', 'model_answer'];
    const types = ['pdf', 'video', 'article', 'lesson_plan', 'audio'];

    useEffect(() => {
        setFilterType(initialType);
        setFilterCategory(initialCategory);
    }, [initialType, initialCategory]);

    const fetchMaterials = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (searchQuery) params.search = searchQuery;
            if (filterType) params.type = filterType;
            if (filterCategory) params.category = filterCategory;

            const response = await api.get('/admin/materials', { params });
            setMaterials(response.data.data || response.data);
        } catch (error) {
            console.error('Error fetching materials:', error);
        } finally {
            setLoading(false);
        }
    }, [searchQuery, filterType, filterCategory]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchMaterials();
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [fetchMaterials]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('type', formData.type);
            data.append('category', formData.category);
            data.append('description', formData.description || '');
            data.append('url', formData.url || '');
            data.append('is_active', formData.is_active ? 1 : 0);
            if (file) {
                data.append('file', file);
            }
            
            if (editMode) {
                data.append('_method', 'PUT');
                await api.post(`/admin/materials/${currentId}`, data, {
                    headers: { 
                        'Content-Type': 'multipart/form-data'
                    }
                });
            } else {
                await api.post('/admin/materials', data, {
                    headers: { 
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }
            setShowModal(false);
            resetForm();
            fetchMaterials();
            toast.success(editMode ? 'Material updated successfully' : 'Material added successfully');
        } catch (error) {
            console.error('Error saving material:', error);
            toast.error('Failed to save material. ' + (error.response?.data?.message || error.message));
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            type: 'pdf',
            category: 'general',
            description: '',
            url: '',
            is_active: true
        });
        setFile(null);
        setEditMode(false);
        setCurrentId(null);
    };

    const handleEdit = (material) => {
        setFormData({
            title: material.title,
            type: material.type,
            category: material.category,
            description: material.description,
            url: material.url,
            is_active: material.is_active
        });
        setCurrentId(material.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this material?')) {
            try {
                await api.delete(`/admin/materials/${id}`);
                fetchMaterials();
                toast.success('Material deleted successfully');
            } catch (error) {
                console.error('Error deleting material:', error);
                toast.error('Failed to delete material.');
            }
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'video': return <Video size={20} className="text-indigo-500" />;
            case 'pdf': return <FileText size={20} className="text-red-500" />;
            case 'audio': return <Mic size={20} className="text-purple-500" />;
            case 'lesson_plan': return <BookOpen size={20} className="text-green-500" />;
            default: return <LinkIcon size={20} className="text-gray-500" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Study Materials & Resources</h1>
                    <p className="text-gray-600 mt-1">Manage learning content, practice materials, and resources.</p>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                >
                    <Plus size={20} />
                    <span>Add Material</span>
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search materials..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                </div>
                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white transition-all"
                >
                    <option value="">All Types</option>
                    {types.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white transition-all"
                >
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                </div>
            ) : materials.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No Materials Found</h3>
                    <p className="mt-2 text-gray-500">Upload or create new study materials to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {materials.map((material) => (
                        <div key={material.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-gray-50 rounded-lg">
                                            {getIcon(material.type)}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1" title={material.title}>{material.title}</h3>
                                            <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 capitalize mt-1">
                                                {material.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button 
                                            onClick={() => handleEdit(material)}
                                            className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(material.id)}
                                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                
                                <p className="text-sm text-gray-600 line-clamp-2 mb-4 min-h-[40px]">
                                    {material.description || 'No description provided.'}
                                </p>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${material.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                        {material.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                    
                                    {(material.url || material.file_path) && (
                                        <a 
                                            href={(() => {
                                                const baseUrl = 'http://127.0.0.1:8000';
                                                const path = material.url || material.file_path;
                                                return path?.startsWith('http') ? path : `${baseUrl}${path?.startsWith('/') ? '' : '/'}${path}`;
                                            })()}
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                                        >
                                            <Download size={16} />
                                            Access
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Material Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-semibold text-gray-900">
                                {editMode ? 'Edit Material' : 'Add New Material'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input 
                                    type="text" 
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="e.g. Advanced Grammar Guide"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                    <select 
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    >
                                        {types.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select 
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    >
                                        {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea 
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                                    placeholder="Brief description of the material..."
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Resource URL (Optional)</label>
                                <input 
                                    type="url" 
                                    name="url"
                                    value={formData.url}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="https://..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Upload File (Optional)</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-indigo-400 transition-colors">
                                    <div className="space-y-1 text-center">
                                        <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                        <div className="flex text-sm text-gray-600">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none">
                                                <span>Upload a file</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-gray-500">PDF, DOC, MP3, MP4 up to 10MB</p>
                                        {file && <p className="text-sm font-medium text-indigo-600 mt-2">{file.name}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    name="is_active"
                                    checked={formData.is_active}
                                    onChange={handleInputChange}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                />
                                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                    Make this material active immediately
                                </label>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
                                >
                                    {editMode ? 'Update Material' : 'Add Material'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyMaterials;