import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { 
    User, 
    Check, 
    X, 
    Search, 
    Filter, 
    Eye, 
    FileText, 
    GraduationCap, 
    Globe, 
    Phone, 
    MapPin, 
    Calendar, 
    Download,
    CheckCircle,
    AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const TeacherProfileModal = ({ teacher, onClose, onStatusUpdate }) => {
    if (!teacher) return null;

    const profile = teacher.instructor_profile || {};
    
    // Safely parse JSON strings or use default empty array
    let skills = [];
    try {
        skills = Array.isArray(profile.skills) ? profile.skills : JSON.parse(profile.skills || '[]');
    } catch (e) {
        skills = [];
    }

    let specialization = [];
    try {
        specialization = Array.isArray(profile.specialization) ? profile.specialization : JSON.parse(profile.specialization || '[]');
    } catch (e) {
        specialization = [];
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm bg-slate-900/40" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            {/* Modal Panel */}
            <div className="relative bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all w-full max-w-4xl max-h-[90vh] flex flex-col border border-slate-200">
                {/* Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <User className="h-5 w-5 text-indigo-600" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight" id="modal-title">
                            Teacher Profile
                        </h3>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="rounded-xl p-2 hover:bg-slate-200 transition-all text-slate-400 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-200"
                        aria-label="Close modal"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="px-6 py-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Personal Information */}
                        <div className="space-y-4">
                            <h4 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <User className="h-3.5 w-3.5" /> Personal Information
                            </h4>
                            <div className="grid grid-cols-1 gap-3 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Full Name:</span> 
                                    <span className="text-slate-900 font-bold text-right text-[13px]">{teacher.full_name}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Email:</span> 
                                    <span className="text-slate-900 font-medium text-right break-all text-[13px]">{teacher.email}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px] flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 opacity-60" /> Phone:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.phone_number || 'N/A'}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px] flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 opacity-60" /> DOB:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.date_of_birth || 'N/A'}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px] flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 opacity-60" /> Nationality:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.nationality || 'N/A'}</span>
                                </p>
                                <div className="pt-2">
                                    <span className="font-semibold text-slate-500 text-[13px] block mb-1.5 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 opacity-60" /> Address:</span>
                                    <span className="text-slate-900 font-medium text-[13px] leading-relaxed">{profile.current_address || 'N/A'}</span>
                                </div>
                                <div className="mt-2 flex justify-end">
                                    <span className={`px-3 py-1 inline-flex text-[11px] font-black uppercase tracking-wider rounded-lg ${teacher.is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                        {teacher.is_active ? 'Active' : 'Pending Approval'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Academic Qualification */}
                        <div className="space-y-4">
                            <h4 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <GraduationCap className="h-3.5 w-3.5" /> Academic Qualification
                            </h4>
                            <div className="grid grid-cols-1 gap-3 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Highest Degree:</span> 
                                    <span className="text-slate-900 font-bold text-right text-[13px]">{profile.highest_degree || 'N/A'}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Major Subject:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.major_subject || 'N/A'}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Institution:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.institution_name || 'N/A'}</span>
                                </p>
                                <p className="flex justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                                    <span className="font-semibold text-slate-500 text-[13px]">Graduation Year:</span> 
                                    <span className="text-slate-900 font-medium text-right text-[13px]">{profile.graduation_year || 'N/A'}</span>
                                </p>
                            </div>
                        </div>

                        {/* Teaching Expertise */}
                        <div className="space-y-4">
                            <h4 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <FileText className="h-3.5 w-3.5" /> Teaching Expertise
                            </h4>
                            <div className="bg-slate-50/50 p-5 rounded-2xl space-y-5 border border-slate-100">
                                <div>
                                    <p className="font-semibold text-slate-500 text-[12px] uppercase tracking-wider mb-3">Skills</p>
                                    <div className="flex flex-wrap gap-2">
                                        {skills.length > 0 ? skills.map((skill, idx) => (
                                            <span key={idx} className="bg-white text-slate-600 text-[11px] px-3 py-1.5 rounded-xl border border-slate-200 font-bold shadow-sm">{skill}</span>
                                        )) : <span className="text-slate-400 italic text-[13px]">None listed</span>}
                                    </div>
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-500 text-[12px] uppercase tracking-wider mb-3">Specialization</p>
                                    <div className="flex flex-wrap gap-2">
                                        {specialization.length > 0 ? specialization.map((spec, idx) => (
                                            <span key={idx} className="bg-white text-indigo-600 text-[11px] px-3 py-1.5 rounded-xl border border-indigo-100 font-bold shadow-sm">{spec}</span>
                                        )) : <span className="text-slate-400 italic text-[13px]">None listed</span>}
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-200">
                                    <p className="flex items-center justify-between">
                                        <span className="font-bold text-slate-700 text-[13px]">IELTS Band Score:</span> 
                                        <span className="font-black text-white bg-slate-900 px-4 py-1 rounded-xl text-[14px] shadow-lg shadow-slate-200">{profile.ielts_score || 'N/A'}</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Certification */}
                        <div className="space-y-4">
                            <h4 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <AwardIcon className="h-3.5 w-3.5" /> Certification
                            </h4>
                            {profile.ielts_certificate_url ? (
                                <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-[13px] font-bold text-slate-700">Certificate Preview</span>
                                        <a 
                                            href={profile.ielts_certificate_download_url || profile.ielts_certificate_url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl text-[12px] font-bold transition-all shadow-md active:scale-95"
                                        >
                                            {profile.ielts_certificate_download_url ? (
                                                <><Download className="h-3.5 w-3.5" /> Download PDF</>
                                            ) : (
                                                <><Eye className="h-3.5 w-3.5" /> View Full</>
                                            )}
                                        </a>
                                    </div>
                                    
                                    {/* Preview if image or PDF */}
                                    {(profile.ielts_certificate_url.match(/\.(jpeg|jpg|gif|png|webp)/i) != null || profile.ielts_certificate_url.includes('format=jpg')) ? (
                                        <div className="mt-2 bg-white p-3 rounded-xl border border-slate-200 flex justify-center shadow-inner overflow-hidden">
                                            <img 
                                                src={profile.ielts_certificate_url} 
                                                alt="IELTS Certificate Preview" 
                                                className="max-w-full max-h-96 object-contain rounded-lg"
                                            />
                                        </div>
                                    ) : (profile.ielts_certificate_url.match(/\.pdf$/i) != null || profile.ielts_certificate_url.includes('.pdf')) ? (
                                        <div className="mt-2 bg-white p-2 rounded-xl border border-slate-200 h-96 shadow-inner overflow-hidden">
                                            <iframe 
                                                src={profile.ielts_certificate_url}
                                                className="w-full h-full rounded-lg"
                                                title="IELTS Certificate PDF"
                                            />
                                        </div>
                                    ) : (
                                        <div className="mt-2 bg-white p-8 rounded-xl border border-slate-200 text-center shadow-inner">
                                            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                                            <p className="text-[13px] text-slate-500 font-medium">Document preview not available</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center bg-slate-50/30">
                                    <FileText className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                                    <p className="text-slate-400 font-medium text-[13px]">No certificate uploaded.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer - Actions */}
                <div className="bg-slate-50 px-6 py-5 flex flex-col sm:flex-row-reverse gap-3 border-t border-slate-200 shrink-0">
                    {!teacher.is_active ? (
                        <button
                            type="button"
                            className="w-full inline-flex justify-center items-center gap-2 rounded-xl border border-transparent shadow-lg shadow-emerald-200 px-6 py-2.5 bg-emerald-600 text-[14px] font-bold text-white hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 sm:w-auto transition-all active:scale-95"
                            onClick={() => onStatusUpdate(teacher.id, true)}
                        >
                            <Check className="h-4 w-4" /> Approve Instructor
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="w-full inline-flex justify-center items-center gap-2 rounded-xl border border-transparent shadow-lg shadow-rose-200 px-6 py-2.5 bg-rose-600 text-[14px] font-bold text-white hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-500/20 sm:w-auto transition-all active:scale-95"
                            onClick={() => onStatusUpdate(teacher.id, false)}
                        >
                            <X className="h-4 w-4" /> Deactivate Instructor
                        </button>
                    )}
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-xl border border-slate-200 shadow-sm px-6 py-2.5 bg-white text-[14px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-500/10 sm:w-auto transition-all"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

// Helper Icon component since Award is not imported
const AwardIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="8" r="7"></circle>
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
    </svg>
);

const TeacherManagement = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const fetchTeachers = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (statusFilter !== 'all') params.status = statusFilter;

            const response = await api.get('/admin/instructors', { params });
            setTeachers(response.data.data || response.data);
        } catch (error) {
            console.error('Error fetching teachers:', error);
            toast.error('Failed to load teachers');
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchTeachers();
        }, 300);
        return () => clearTimeout(debounce);
    }, [fetchTeachers]);

    const handleStatusUpdate = async (id, isActive) => {
        try {
            await api.put(`/admin/instructors/${id}`, { is_active: isActive });
            toast.success(isActive ? 'Teacher approved successfully' : 'Teacher deactivated successfully');
            fetchTeachers();
            
            // Auto close modal if it's open for this teacher
            if (selectedTeacher && selectedTeacher.id === id) {
                setShowModal(false);
                setSelectedTeacher(null);
            }
        } catch (error) {
            console.error('Error updating teacher status:', error);
            toast.error('Failed to update status');
        }
    };

    const handleViewProfile = (teacher) => {
        setSelectedTeacher(teacher);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedTeacher(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                    <h1 className="text-xl font-black text-slate-900 tracking-tight">Teacher Management</h1>
                    <p className="text-slate-500 font-medium text-[13px]">Review and manage instructor profiles and approvals.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <div className="md:col-span-2 space-y-2">
                    <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider">Search Instructors</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all placeholder:text-slate-400"
                            placeholder="Search by name, email or specialization..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider">Status Filter</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Filter className="h-4 w-4 text-slate-400" />
                        </div>
                        <select
                            className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-[13px] rounded-xl focus:ring-4 focus:ring-slate-500/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active Only</option>
                            <option value="pending">Pending Approval</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th scope="col" className="px-6 py-4 text-left text-[12px] font-bold text-slate-500 uppercase tracking-widest">
                                    Instructor
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-[12px] font-bold text-slate-500 uppercase tracking-widest">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-[12px] font-bold text-slate-500 uppercase tracking-widest">
                                    Join Date
                                </th>
                                <th scope="col" className="px-6 py-4 text-right text-[12px] font-bold text-slate-500 uppercase tracking-widest">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                                            <p className="text-[13px] font-medium text-slate-400">Loading instructors...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : teachers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center gap-3 max-w-xs mx-auto">
                                            <div className="p-4 bg-slate-50 rounded-2xl">
                                                <Search className="h-8 w-8 text-slate-300" />
                                            </div>
                                            <p className="text-[14px] font-bold text-slate-900">No instructors found</p>
                                            <p className="text-[13px] text-slate-500">Try adjusting your search or filters to find what you're looking for.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                teachers.map((teacher) => (
                                    <tr key={teacher.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-11 w-11 relative">
                                                    {teacher.instructor_profile?.profile_photo_url ? (
                                                         <img className="h-11 w-11 rounded-xl object-cover ring-2 ring-white shadow-sm" src={teacher.instructor_profile.profile_photo_url} alt="" />
                                                    ) : (
                                                        <div className="h-11 w-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 ring-2 ring-white shadow-sm">
                                                            <User className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                    {teacher.is_active && (
                                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                                                    )}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-[13px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{teacher.full_name}</div>
                                                    <div className="text-[12px] font-medium text-slate-400">{teacher.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-[11px] font-black uppercase tracking-wider rounded-lg ${
                                                teacher.is_active 
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                                : 'bg-amber-50 text-amber-600 border border-amber-100'
                                            }`}>
                                                {teacher.is_active ? 'Active' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-[13px] font-medium text-slate-500">
                                            {new Date(teacher.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-right text-[13px] font-medium">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleViewProfile(teacher)}
                                                    className="inline-flex items-center gap-1.5 bg-white text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow transition-all active:scale-95"
                                                >
                                                    <Eye size={14} className="opacity-60" /> 
                                                    <span className="font-bold text-[12px]">Profile</span>
                                                </button>
                                                
                                                {!teacher.is_active ? (
                                                    <button
                                                        onClick={() => handleStatusUpdate(teacher.id, true)}
                                                        className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1.5 rounded-xl shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
                                                    >
                                                        <Check size={14} />
                                                        <span className="font-bold text-[12px]">Approve</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleStatusUpdate(teacher.id, false)}
                                                        className="inline-flex items-center gap-1.5 bg-white text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 transition-all active:scale-95"
                                                    >
                                                        <X size={14} />
                                                        <span className="font-bold text-[12px]">Disable</span>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <TeacherProfileModal 
                    teacher={selectedTeacher} 
                    onClose={closeModal} 
                    onStatusUpdate={handleStatusUpdate}
                />
            )}
        </div>
    );
};

export default TeacherManagement;
