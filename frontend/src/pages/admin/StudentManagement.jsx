import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Search,
    User,
    Mail,
    Phone,
    Filter,
    X,
    MoreVertical,
    CheckCircle,
    AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentManagement = () => {
    const [students, setStudents] = useState([]);
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBatch, setFilterBatch] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        phone_number: '',
        batch_id: '',
        target_band_score: '',
        enrollment_type: 'standard',
        notes: ''
    });

    useEffect(() => {
        fetchBatches();
    }, []);

    const fetchBatches = async () => {
        try {
            const response = await api.get('/admin/batches');
            setBatches(response.data);
        } catch (error) {
            console.error('Error fetching batches:', error);
        }
    };

    const fetchStudents = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/admin/students?search=${encodeURIComponent(searchTerm)}`;
            if (filterBatch) {
                url += `&batch_id=${encodeURIComponent(filterBatch)}`;
            }
            const response = await api.get(url);
            setStudents(response.data);
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, filterBatch]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchStudents();
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [fetchStudents]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editMode) {
                await api.put(`/admin/students/${currentId}`, formData);
            } else {
                await api.post('/admin/students', formData);
            }
            setShowModal(false);
            resetForm();
            fetchStudents();
            toast.success(editMode ? 'Student updated successfully' : 'Student added successfully');
        } catch (error) {
            console.error('Error saving student:', error);
            toast.error('Failed to save student. Please check inputs.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (student) => {
        setFormData({
            full_name: student.full_name,
            email: student.email,
            password: '', // Don't fill password on edit
            phone_number: student.student_profile?.phone_number || '',
            batch_id: student.student_profile?.batch_id || '',
            target_band_score: student.student_profile?.target_band_score || '',
            enrollment_type: student.student_profile?.enrollment_type || 'standard',
            notes: student.student_profile?.notes || ''
        });
        setCurrentId(student.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
            try {
                await api.delete(`/admin/students/${id}`);
                fetchStudents();
                toast.success('Student deleted successfully');
            } catch (error) {
                console.error('Error deleting student:', error);
                toast.error('Failed to delete student');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            full_name: '',
            email: '',
            password: '',
            phone_number: '',
            batch_id: '',
            target_band_score: '',
            enrollment_type: 'standard',
            notes: ''
        });
        setEditMode(false);
        setCurrentId(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-0.5">
                    <h1 className="text-xl font-black text-slate-900 tracking-tight">Student Management</h1>
                    <p className="text-slate-500 font-medium text-[13px]">Manage student enrollments, profiles, and academic progress.</p>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 font-bold text-[13px] active:scale-95"
                >
                    <Plus size={18} />
                    <span>Add New Student</span>
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <div className="md:col-span-2 space-y-2">
                    <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider">Search Students</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-400" />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Search by name, email or phone..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider">Batch Filter</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Filter className="h-4 w-4 text-slate-400" />
                        </div>
                        <select 
                            value={filterBatch} 
                            onChange={(e) => setFilterBatch(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                        >
                            <option value="">All Batches</option>
                            {batches.map(batch => (
                                <option key={batch.id} value={batch.id}>{batch.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Students Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest">Student</th>
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest">Batch</th>
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest">Contact</th>
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest">Target</th>
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest">Enrollment</th>
                                <th className="px-6 py-4 text-[12px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                                            <p className="text-[13px] font-medium text-slate-400">Loading students...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : students.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center gap-3 max-w-xs mx-auto">
                                            <div className="p-4 bg-slate-50 rounded-2xl">
                                                <Search className="h-8 w-8 text-slate-300" />
                                            </div>
                                            <p className="text-[14px] font-bold text-slate-900">No students found</p>
                                            <p className="text-[13px] text-slate-500">Try adjusting your search or filters to find what you're looking for.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                students.map((student) => (
                                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-[13px] shadow-sm ring-2 ring-white">
                                                    {student.full_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-[13px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{student.full_name}</div>
                                                    <div className="text-[11px] font-medium text-slate-400">ID: #{student.id.toString().padStart(4, '0')}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            {student.student_profile?.batch ? (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                    {student.student_profile.batch.name}
                                                </span>
                                            ) : (
                                                <span className="text-slate-400 text-[12px] italic">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-1 text-[12px] font-medium text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <Mail size={12} className="text-slate-300" />
                                                    <span className="truncate max-w-[150px]">{student.email}</span>
                                                </div>
                                                {student.student_profile?.phone_number && (
                                                    <div className="flex items-center gap-2">
                                                        <Phone size={12} className="text-slate-300" />
                                                        <span>{student.student_profile.phone_number}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            {student.student_profile?.target_band_score ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                    <span className="font-bold text-slate-900 text-[13px]">Band {student.student_profile.target_band_score}</span>
                                                </div>
                                            ) : (
                                                <span className="text-slate-300">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider ${
                                                student.student_profile?.enrollment_type === 'premium' 
                                                ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                                                : student.student_profile?.enrollment_type === 'intensive'
                                                ? 'bg-purple-50 text-purple-600 border border-purple-100'
                                                : 'bg-slate-50 text-slate-600 border border-slate-200'
                                            }`}>
                                                {student.student_profile?.enrollment_type ? student.student_profile.enrollment_type : 'Standard'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleEdit(student)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all active:scale-95"
                                                    title="Edit Student"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(student.id)}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                                    title="Delete Student"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col border border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 rounded-lg">
                                    <User className="h-5 w-5 text-indigo-600" />
                                </div>
                                <h3 className="text-lg font-black text-slate-900 tracking-tight" id="modal-title">
                                    {editMode ? 'Edit Student Profile' : 'Register New Student'}
                                </h3>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                                <X size="20" />
                            </button>
                        </div>
                        
                        <div className="overflow-y-auto p-8 bg-white custom-scrollbar">
                            <form id="studentForm" onSubmit={handleSubmit} className="space-y-8">
                                {/* Personal Info */}
                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-2 text-[12px] font-bold text-slate-400 uppercase tracking-widest">
                                        <User size={14} />
                                        Personal Information
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Full Name</label>
                                            <input 
                                                type="text" 
                                                name="full_name"
                                                value={formData.full_name}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="e.g. John Doe"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Email Address</label>
                                            <input 
                                                type="email" 
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="e.g. john@example.com"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">
                                                {editMode ? 'Password (Optional)' : 'Password'}
                                            </label>
                                            <input 
                                                type="password" 
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                required={!editMode}
                                                minLength="6"
                                                placeholder={editMode ? "••••••••" : "Min 6 characters"}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Phone Number</label>
                                            <input 
                                                type="text" 
                                                name="phone_number"
                                                value={formData.phone_number}
                                                onChange={handleInputChange}
                                                placeholder="e.g. +1 234 567 890"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Enrollment Info */}
                                <div className="space-y-4 pt-2">
                                    <h4 className="flex items-center gap-2 text-[12px] font-bold text-slate-400 uppercase tracking-widest">
                                        <Mail size={14} />
                                        Enrollment Details
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Assign Batch</label>
                                            <select 
                                                name="batch_id"
                                                value={formData.batch_id}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="">Select a batch</option>
                                                {batches.map(batch => (
                                                    <option key={batch.id} value={batch.id}>{batch.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Target Band Score</label>
                                            <select 
                                                name="target_band_score"
                                                value={formData.target_band_score}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="">Select target score</option>
                                                {[...Array(9)].map((_, i) => (
                                                    <option key={i} value={(5 + i * 0.5).toFixed(1)}>Band {(5 + i * 0.5).toFixed(1)}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[13px] font-bold text-slate-700 ml-1">Enrollment Type</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {['standard', 'intensive', 'premium'].map((type) => (
                                                    <button
                                                        key={type}
                                                        type="button"
                                                        onClick={() => setFormData(prev => ({ ...prev, enrollment_type: type }))}
                                                        className={`py-2 px-3 text-[11px] font-black uppercase tracking-wider rounded-xl border transition-all ${
                                                            formData.enrollment_type === type 
                                                            ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-200' 
                                                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        {type}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 pt-2">
                                        <label className="block text-[13px] font-bold text-slate-700 ml-1">Internal Notes</label>
                                        <textarea 
                                            name="notes"
                                            value={formData.notes}
                                            onChange={handleInputChange}
                                            rows="3"
                                            placeholder="Add any internal notes about the student..."
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400 resize-none"
                                        ></textarea>
                                    </div>
                                </div>
                            </form>
                        </div>
                        
                        <div className="px-8 py-5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row-reverse gap-3">
                            <button 
                                type="submit" 
                                form="studentForm"
                                disabled={submitting}
                                className="inline-flex justify-center items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[14px] font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-95"
                            >
                                {submitting ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <CheckCircle size={18} />
                                )}
                                <span>{editMode ? 'Update Student' : 'Register Student'}</span>
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setShowModal(false)}
                                className="px-8 py-2.5 bg-white text-slate-600 text-[14px] font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentManagement;
