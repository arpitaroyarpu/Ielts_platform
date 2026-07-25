import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/axios';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Settings,
    CheckCircle,
    X,
    Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeContext } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

const AiRubricSettings = () => {
    const { isDarkMode } = useContext(ThemeContext);
    const [rubrics, setRubrics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        type: 'writing_task_1',
        criteria: [{ name: '', description: '', weight: 25 }],
        is_active: true
    });

    useEffect(() => {
        fetchRubrics();
    }, []);

    const fetchRubrics = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/rubrics');
            setRubrics(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching rubrics:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleCriteriaChange = (index, field, value) => {
        const newCriteria = [...formData.criteria];
        newCriteria[index][field] = value;
        setFormData({ ...formData, criteria: newCriteria });
    };

    const addCriteria = () => {
        setFormData({
            ...formData,
            criteria: [...formData.criteria, { name: '', description: '', weight: 0 }]
        });
    };

    const removeCriteria = (index) => {
        const newCriteria = formData.criteria.filter((_, i) => i !== index);
        setFormData({ ...formData, criteria: newCriteria });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/rubrics/${currentId}`, formData);
            } else {
                await api.post('/admin/rubrics', formData);
            }
            setShowModal(false);
            resetForm();
            fetchRubrics();
            toast.success(editMode ? 'Rubric updated successfully' : 'Rubric created successfully');
        } catch (error) {
            console.error('Error saving rubric:', error);
            toast.error('Failed to save rubric. Please check inputs.');
        }
    };

    const handleEdit = (rubric) => {
        setFormData({
            name: rubric.name,
            type: rubric.type,
            criteria: rubric.criteria || [],
            is_active: rubric.is_active
        });
        setCurrentId(rubric.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this rubric?')) {
            try {
                await api.delete(`/admin/rubrics/${id}`);
                fetchRubrics();
                toast.success('Rubric deleted successfully');
            } catch (error) {
                console.error('Error deleting rubric:', error);
                toast.error('Failed to delete rubric');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            type: 'writing_task_1',
            criteria: [{ name: '', description: '', weight: 25 }],
            is_active: true
        });
        setEditMode(false);
        setCurrentId(null);
    };

    return (
        <div className="space-y-8 md:space-y-12 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className={`text-3xl md:text-4xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        AI Rubric <span className="text-indigo-500">Settings</span>
                    </h1>
                    <p className={`mt-2 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Configure evaluation criteria for AI-powered automated scoring.
                    </p>
                </div>
                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all shadow-2xl ${
                        isDarkMode 
                        ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-900/20' 
                        : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20'
                    }`}
                >
                    <Plus size={20} />
                    <span>Create New Rubric</span>
                </motion.button>
            </div>

            {/* Rubrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                {rubrics.map((rubric, idx) => (
                    <motion.div 
                        key={rubric.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className={`relative group rounded-[32px] border p-6 md:p-8 flex flex-col transition-all ${
                            isDarkMode 
                            ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/60 shadow-2xl' 
                            : 'bg-white border-slate-100 hover:border-indigo-200 shadow-xl shadow-slate-200/40'
                        }`}
                    >
                        <div className="flex justify-between items-start mb-8">
                            <div className="space-y-2">
                                <h3 className={`text-xl font-black leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    {rubric.name}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                        isDarkMode ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-600'
                                    }`}>
                                        {rubric.type.replace(/_/g, ' ')}
                                    </span>
                                    {rubric.is_active && (
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                            isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600'
                                        }`}>
                                            Active
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className={`h-3 w-3 rounded-full mt-2 ${rubric.is_active ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`}></div>
                        </div>
                        
                        <div className="space-y-5 mb-8 flex-grow">
                            <div className="flex items-center justify-between">
                                <h4 className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                    Criteria Breakdown
                                </h4>
                                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                    {rubric.criteria.length} Items
                                </span>
                            </div>
                            <div className="grid grid-cols-1 gap-3">
                                {rubric.criteria.slice(0, 4).map((crit, idx) => (
                                    <div key={idx} className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
                                        isDarkMode 
                                        ? 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50 text-slate-300' 
                                        : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50 text-slate-600'
                                    }`}>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-xs font-bold">{crit.name}</span>
                                            {crit.description && (
                                                <span className="text-[9px] font-medium opacity-50 line-clamp-1">{crit.description}</span>
                                            )}
                                        </div>
                                        <span className={`text-xs font-black px-2 py-1 rounded-lg ${
                                            isDarkMode ? 'bg-slate-900/50 text-indigo-400' : 'bg-white text-indigo-600'
                                        }`}>
                                            {crit.weight}%
                                        </span>
                                    </div>
                                ))}
                                {rubric.criteria.length > 4 && (
                                    <div className={`text-center py-1 text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                        + {rubric.criteria.length - 4} more criteria
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-dashed border-slate-200 dark:border-slate-800">
                            <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleEdit(rubric)}
                                className={`flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                    isDarkMode
                                    ? 'bg-slate-800 text-white hover:bg-slate-700 border border-slate-700 shadow-lg'
                                    : 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-sm'
                                }`}
                            >
                                <Edit size={14} /> Edit
                            </motion.button>
                            <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleDelete(rubric.id)}
                                className={`flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                    isDarkMode
                                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                                    : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100'
                                }`}
                            >
                                <Trash2 size={14} /> Delete
                            </motion.button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className={`relative w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col rounded-[32px] shadow-2xl ${
                                isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'
                            }`}
                        >
                            <div className={`px-8 py-6 border-b flex justify-between items-center sticky top-0 z-10 ${
                                isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-100'
                            } backdrop-blur-md`}>
                                <div>
                                    <h3 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        {editMode ? 'Edit Rubric' : 'Create New Rubric'}
                                    </h3>
                                    <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                        Define criteria and weights for automated scoring.
                                    </p>
                                </div>
                                <motion.button 
                                    whileHover={{ rotate: 90 }}
                                    onClick={() => setShowModal(false)} 
                                    className={`p-2 rounded-xl transition-colors ${
                                        isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    <X size={20} />
                                </motion.button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-10 overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            Rubric Name
                                        </label>
                                        <input 
                                            type="text" 
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                            className={`w-full px-5 py-4 rounded-2xl border transition-all outline-none font-bold text-sm ${
                                                isDarkMode 
                                                ? 'bg-slate-800/50 border-slate-700 focus:border-indigo-500 text-white' 
                                                : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                            }`}
                                            placeholder="e.g. Standard Academic Writing Task 1"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                            Task Type
                                        </label>
                                        <div className="relative">
                                            <select 
                                                name="type"
                                                value={formData.type}
                                                onChange={handleInputChange}
                                                className={`w-full px-5 py-4 rounded-2xl border transition-all outline-none font-bold text-sm appearance-none ${
                                                    isDarkMode 
                                                    ? 'bg-slate-800/50 border-slate-700 focus:border-indigo-500 text-white' 
                                                    : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                                }`}
                                            >
                                                <option value="writing_task_1">Writing Task 1</option>
                                                <option value="writing_task_2">Writing Task 2</option>
                                                <option value="speaking_part_1">Speaking Part 1</option>
                                                <option value="speaking_part_2">Speaking Part 2</option>
                                                <option value="speaking_part_3">Speaking Part 3</option>
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                                                <Settings size={16} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                Evaluation Criteria
                                            </label>
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'}`}>
                                                {formData.criteria.length}
                                            </span>
                                        </div>
                                        <motion.button 
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            type="button" 
                                            onClick={addCriteria}
                                            className="text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400 flex items-center gap-2"
                                        >
                                            <Plus size="14" /> Add New Item
                                        </motion.button>
                                    </div>
                                    
                                    <div className={`space-y-4 p-6 md:p-8 rounded-[32px] border border-dashed ${
                                        isDarkMode ? 'bg-slate-800/20 border-slate-700' : 'bg-slate-50/50 border-slate-200'
                                    }`}>
                                        <AnimatePresence mode='popLayout'>
                                            {formData.criteria.map((crit, index) => (
                                                <motion.div 
                                                    key={index}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    className={`flex flex-col md:flex-row gap-4 items-start md:items-center p-5 rounded-2xl border transition-all ${
                                                        isDarkMode ? 'bg-slate-900/80 border-slate-700 shadow-xl' : 'bg-white border-slate-100 shadow-sm'
                                                    }`}
                                                >
                                                    <div className="flex-[2] w-full space-y-3">
                                                        <input 
                                                            type="text" 
                                                            placeholder="Criteria Name (e.g. Coherence)"
                                                            value={crit.name}
                                                            onChange={(e) => handleCriteriaChange(index, 'name', e.target.value)}
                                                            required
                                                            className={`w-full px-4 py-3 rounded-xl border transition-all outline-none text-sm font-bold ${
                                                                isDarkMode 
                                                                ? 'bg-slate-800 border-slate-700 focus:border-indigo-500 text-white' 
                                                                : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                                            }`}
                                                        />
                                                        <textarea 
                                                            placeholder="Description (optional)"
                                                            value={crit.description || ''}
                                                            onChange={(e) => handleCriteriaChange(index, 'description', e.target.value)}
                                                            rows="2"
                                                            className={`w-full px-4 py-3 rounded-xl border transition-all outline-none text-[11px] font-medium resize-none ${
                                                                isDarkMode 
                                                                ? 'bg-slate-800 border-slate-700 focus:border-indigo-500 text-slate-300' 
                                                                : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-600'
                                                            }`}
                                                        />
                                                    </div>
                                                    <div className="w-full md:w-32 flex flex-col gap-2">
                                                        <label className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                                            Weight %
                                                        </label>
                                                        <input 
                                                            type="number" 
                                                            value={crit.weight}
                                                            onChange={(e) => handleCriteriaChange(index, 'weight', parseInt(e.target.value))}
                                                            required
                                                            min="0"
                                                            max="100"
                                                            className={`w-full px-4 py-3 rounded-xl border transition-all outline-none text-sm font-black text-center ${
                                                                isDarkMode 
                                                                ? 'bg-slate-800 border-slate-700 focus:border-indigo-500 text-white' 
                                                                : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-900'
                                                            }`}
                                                        />
                                                    </div>
                                                    <motion.button 
                                                        whileHover={{ scale: 1.1, rotate: 90 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        type="button" 
                                                        onClick={() => removeCriteria(index)}
                                                        className={`p-3 rounded-xl transition-colors mt-auto md:mt-0 ${
                                                            isDarkMode ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-red-50 text-red-600 hover:bg-red-100'
                                                        }`}
                                                    >
                                                        <Trash2 size={16} />
                                                    </motion.button>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                        
                                        {formData.criteria.length === 0 && (
                                            <div className={`text-center py-10 border-2 border-dashed rounded-3xl ${
                                                isDarkMode ? 'border-slate-800 text-slate-600' : 'border-slate-100 text-slate-400'
                                            }`}>
                                                <p className="text-xs font-bold">No criteria added yet. Click "Add New Item" to start.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-6">
                                    <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex-grow">
                                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                                            formData.is_active 
                                            ? (isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600')
                                            : (isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-200 text-slate-400')
                                        }`}>
                                            <CheckCircle size={20} />
                                        </div>
                                        <div className="flex-grow">
                                            <p className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                Active Status
                                            </p>
                                            <p className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                {formData.is_active ? 'Currently active and in use' : 'Disabled and hidden'}
                                            </p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                name="is_active"
                                                checked={formData.is_active}
                                                onChange={handleInputChange}
                                                className="sr-only peer" 
                                            />
                                            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                        </label>
                                    </div>
                                </div>

                                <div className={`flex gap-4 sticky bottom-0 z-10 pt-8 pb-4 ${
                                    isDarkMode ? 'bg-slate-900/90' : 'bg-white/90'
                                } backdrop-blur-md`}>
                                    <motion.button 
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="button" 
                                        onClick={() => setShowModal(false)}
                                        className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                                            isDarkMode 
                                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700' 
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button 
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        className={`flex-[2] py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
                                            isDarkMode 
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/20' 
                                            : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20'
                                        }`}
                                    >
                                        <Save size={18} />
                                        {editMode ? 'Update Rubric' : 'Create Rubric'}
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AiRubricSettings;
