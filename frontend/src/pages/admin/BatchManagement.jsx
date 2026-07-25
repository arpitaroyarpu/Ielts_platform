import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Users,
    Calendar,
    Search,
    X,
    CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const BatchManagement = () => {
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        start_date: '',
        end_date: '',
        max_students: 30,
        status: 'upcoming'
    });

    useEffect(() => {
        fetchBatches();
    }, []);

    const fetchBatches = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/batches');
            setBatches(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching batches:', error);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/batches/${currentId}`, formData);
            } else {
                await api.post('/admin/batches', formData);
            }
            setShowModal(false);
            resetForm();
            fetchBatches();
            toast.success(editMode ? 'Batch updated successfully' : 'Batch created successfully');
        } catch (error) {
            console.error('Error saving batch:', error);
            toast.error('Failed to save batch. Please check inputs.');
        }
    };

    const handleEdit = (batch) => {
        setFormData({
            name: batch.name,
            start_date: batch.start_date ? batch.start_date.split('T')[0] : '',
            end_date: batch.end_date ? batch.end_date.split('T')[0] : '',
            max_students: batch.max_students,
            status: batch.status
        });
        setCurrentId(batch.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this batch?')) {
            try {
                await api.delete(`/admin/batches/${id}`);
                fetchBatches();
                toast.success('Batch deleted successfully');
            } catch (error) {
                console.error('Error deleting batch:', error);
                toast.error('Failed to delete batch');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            start_date: '',
            end_date: '',
            max_students: 30,
            status: 'upcoming'
        });
        setEditMode(false);
        setCurrentId(null);
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'active': return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
            case 'upcoming': return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
            case 'completed': return 'bg-slate-50 text-slate-600 border border-slate-200';
            case 'cancelled': return 'bg-rose-50 text-rose-600 border border-rose-100';
            default: return 'bg-slate-50 text-slate-600 border border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-0.5">
                    <h1 className="text-xl font-black text-slate-900 tracking-tight">Batch Management</h1>
                    <p className="text-slate-500 font-medium text-[13px]">Create and manage student batches, schedules, and capacity.</p>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 font-bold text-[13px] active:scale-95"
                >
                    <Plus size={18} />
                    <span>Create New Batch</span>
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-3">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-[13px] font-medium text-slate-400">Loading batches...</p>
                </div>
            ) : batches.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
                    <div className="p-5 bg-slate-50 rounded-2xl">
                        <Users className="h-10 w-10 text-slate-300" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">No Batches Found</h3>
                        <p className="text-[13px] text-slate-500 max-w-xs mx-auto">You haven't created any batches yet. Start by creating your first student cohort.</p>
                    </div>
                    <button 
                        onClick={() => { resetForm(); setShowModal(true); }}
                        className="mt-2 px-6 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all font-bold text-[13px] active:scale-95"
                    >
                        Create First Batch
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {batches.map((batch) => (
                        <div key={batch.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all group">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-5">
                                    <div className="space-y-1">
                                        <h3 className="text-[15px] font-black text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight leading-tight">
                                            {batch.name}
                                        </h3>
                                        <div className="text-[11px] font-medium text-slate-400">ID: #{batch.id.toString().padStart(3, '0')}</div>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${getStatusColor(batch.status)}`}>
                                        {batch.status}
                                    </span>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="flex flex-col gap-2.5">
                                        <div className="flex items-center gap-3 text-slate-600">
                                            <div className="p-1.5 bg-slate-50 rounded-lg">
                                                <Calendar size={14} className="text-slate-400" />
                                            </div>
                                            <span className="text-[13px] font-medium">
                                                {new Date(batch.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} 
                                                {batch.end_date && ` — ${new Date(batch.end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 text-slate-600">
                                            <div className="p-1.5 bg-slate-50 rounded-lg">
                                                <Users size={14} className="text-slate-400" />
                                            </div>
                                            <span className="text-[13px] font-medium">{batch.students_count || 0} / {batch.max_students} Students enrolled</span>
                                        </div>
                                    </div>

                                    {/* Progress Bar for Capacity */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                            <span>Capacity</span>
                                            <span>{Math.round(Math.min(((batch.students_count || 0) / batch.max_students) * 100, 100))}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-500 ${
                                                    ((batch.students_count || 0) / batch.max_students) > 0.9 ? 'bg-rose-500' : 'bg-indigo-500'
                                                }`} 
                                                style={{ width: `${Math.min(((batch.students_count || 0) / batch.max_students) * 100, 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-slate-50/50 px-6 py-3.5 flex justify-end gap-2 border-t border-slate-100">
                                <button 
                                    onClick={() => handleEdit(batch)}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all active:scale-95"
                                    title="Edit Batch"
                                >
                                    <Edit size={16} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(batch.id)}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                    title="Delete Batch"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Batch Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 rounded-lg">
                                    <Calendar className="h-5 w-5 text-indigo-600" />
                                </div>
                                <h3 className="text-lg font-black text-slate-900 tracking-tight" id="modal-title">
                                    {editMode ? 'Edit Batch Details' : 'Create New Batch'}
                                </h3>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all" aria-label="Close modal">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-8 bg-white space-y-6">
                            <div className="space-y-1.5">
                                <label className="block text-[13px] font-bold text-slate-700 ml-1">Batch Name</label>
                                <input 
                                    type="text" 
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                                    placeholder="e.g. IELTS Intensive June 2026"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="block text-[13px] font-bold text-slate-700 ml-1">Start Date</label>
                                    <input 
                                        type="date" 
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-[13px] font-bold text-slate-700 ml-1">End Date</label>
                                    <input 
                                        type="date" 
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="block text-[13px] font-bold text-slate-700 ml-1">Max Students</label>
                                    <input 
                                        type="number" 
                                        name="max_students"
                                        value={formData.max_students}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all"
                                        min="1"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-[13px] font-bold text-slate-700 ml-1">Status</label>
                                    <div className="relative">
                                        <select 
                                            name="status"
                                            value={formData.status}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="upcoming">Upcoming</option>
                                            <option value="active">Active</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex flex-col sm:flex-row-reverse gap-3">
                                <button 
                                    type="submit" 
                                    className="inline-flex justify-center items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[14px] font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                                >
                                    <CheckCircle size={18} />
                                    <span>{editMode ? 'Update Batch' : 'Create Batch'}</span>
                                </button>
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)}
                                    className="px-8 py-2.5 bg-white text-slate-600 text-[14px] font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BatchManagement;
