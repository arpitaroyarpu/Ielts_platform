import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
    Plus, Edit, Trash2, Search, X, Megaphone, Calendar, Users, Send
} from 'lucide-react';
import toast from 'react-hot-toast';

const Announcements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [filterTarget, setFilterTarget] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        body: '',
        target_audience: 'all',
        target_id: '',
        published_at: ''
    });

    useEffect(() => {
        fetchAnnouncements();
    }, [filterTarget]);

    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const params = filterTarget ? { target: filterTarget } : {};
            const response = await api.get('/admin/announcements', {
                params
            });
            setAnnouncements(response.data.data || response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/announcements/${currentId}`, formData);
            } else {
                await api.post('/admin/announcements', formData);
            }
            setShowModal(false);
            resetForm();
            fetchAnnouncements();
            toast.success(editMode ? 'Announcement updated successfully' : 'Announcement created successfully');
        } catch (error) {
            console.error('Error saving announcement:', error);
            toast.error('Failed to save announcement.');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            body: '',
            target_audience: 'all',
            target_id: '',
            published_at: ''
        });
        setEditMode(false);
        setCurrentId(null);
    };

    const handleEdit = (announcement) => {
        setFormData({
            title: announcement.title,
            body: announcement.body,
            target_audience: announcement.target_audience,
            target_id: announcement.target_id || '',
            published_at: announcement.published_at ? announcement.published_at.substring(0, 16) : ''
        });
        setCurrentId(announcement.id);
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                await api.delete(`/admin/announcements/${id}`);
                fetchAnnouncements();
                toast.success('Announcement deleted successfully');
            } catch (error) {
                console.error('Error deleting announcement:', error);
                toast.error('Failed to delete announcement');
            }
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Announcements</h1>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Create Announcement
                </button>
            </div>

            {/* Filter */}
            <div className="flex gap-4">
                <select
                    value={filterTarget}
                    onChange={(e) => setFilterTarget(e.target.value)}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                    <option value="">All Targets</option>
                    <option value="all">Everyone</option>
                    <option value="students">Students Only</option>
                    <option value="batch">Specific Batch</option>
                    <option value="admins">Admins Only</option>
                </select>
            </div>

            {/* List */}
            <div className="space-y-4">
                {announcements.map(announcement => (
                    <div key={announcement.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                    <Megaphone size={24} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">{announcement.title}</h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1">
                                            <Users size={14} />
                                            {announcement.target_audience.charAt(0).toUpperCase() + announcement.target_audience.slice(1)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            {new Date(announcement.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-gray-400">
                                            By {announcement.creator?.full_name || 'Unknown'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleEdit(announcement)}
                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    <Edit size={18} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(announcement.id)}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <p className="text-gray-600 whitespace-pre-wrap">{announcement.body}</p>
                    </div>
                ))}
                
                {loading && <div className="text-center py-10">Loading announcements...</div>}
                {!loading && announcements.length === 0 && (
                    <div className="text-center py-10 text-gray-500">No announcements found.</div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editMode ? 'Edit Announcement' : 'New Announcement'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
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
                                    required
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                                <select
                                    name="target_audience"
                                    value={formData.target_audience}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                >
                                    <option value="all">All Users</option>
                                    <option value="students">All Students</option>
                                    <option value="batch">Specific Batch</option>
                                    <option value="admins">Admins Only</option>
                                </select>
                            </div>

                            {formData.target_audience === 'batch' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Batch ID</label>
                                    <input
                                        type="text"
                                        name="target_id"
                                        value={formData.target_id}
                                        onChange={handleInputChange}
                                        placeholder="Enter Batch ID"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Message Body</label>
                                <textarea
                                    name="body"
                                    value={formData.body}
                                    onChange={handleInputChange}
                                    required
                                    rows="5"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Publish Date (Optional)</label>
                                <input
                                    type="datetime-local"
                                    name="published_at"
                                    value={formData.published_at}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">Leave empty to publish immediately.</p>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                                >
                                    {editMode ? 'Update' : 'Publish'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Announcements;
