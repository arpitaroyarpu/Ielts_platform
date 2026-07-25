import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import { Megaphone, Calendar, User, Clock, Bell } from 'lucide-react';

const StudentAnnouncements = () => {
    const { isDarkMode } = useTheme();
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const response = await api.get('/student/announcements');
            setAnnouncements(response.data.data || response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className={`max-w-4xl mx-auto px-4 py-8 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            <div className="flex items-center gap-3 mb-8">
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                    <Megaphone size={24} />
                </div>
                <div>
                    <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Announcements</h1>
                    <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Stay updated with the latest news and updates</p>
                </div>
            </div>

            {announcements.length > 0 ? (
                <div className="space-y-6">
                    {announcements.map((announcement) => (
                        <div 
                            key={announcement.id} 
                            className={`rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow relative overflow-hidden ${
                                isDarkMode 
                                    ? 'bg-slate-800 border-slate-700' 
                                    : 'bg-white border-gray-100'
                            }`}
                        >
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                            
                            <div className="flex items-start justify-between mb-4">
                                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{announcement.title}</h3>
                                <span className={`text-xs font-medium px-3 py-1 rounded-full flex items-center gap-1 ${
                                    isDarkMode 
                                        ? 'bg-slate-700 text-gray-300' 
                                        : 'bg-gray-100 text-gray-600'
                                }`}>
                                    <Clock size={12} />
                                    {new Date(announcement.published_at).toLocaleDateString()}
                                </span>
                            </div>

                            <p className={`mb-6 leading-relaxed whitespace-pre-wrap ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                                {announcement.body}
                            </p>

                            <div className={`flex items-center gap-4 text-xs pt-4 border-t ${
                                isDarkMode 
                                    ? 'text-gray-400 border-slate-700' 
                                    : 'text-gray-400 border-gray-50'
                            }`}>
                                <div className="flex items-center gap-1">
                                    <User size={14} />
                                    <span>Posted by {announcement.creator?.full_name || 'Admin'}</span>
                                </div>
                                {announcement.target_audience !== 'all' && (
                                    <div className="flex items-center gap-1">
                                        <Bell size={14} />
                                        <span className="capitalize">Target: {announcement.target_audience}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className={`text-center py-20 rounded-2xl border border-dashed ${
                    isDarkMode 
                        ? 'bg-slate-800 border-slate-700' 
                        : 'bg-white border-gray-200'
                }`}>
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                        isDarkMode ? 'bg-slate-700 text-gray-400' : 'bg-gray-50 text-gray-400'
                    }`}>
                        <Megaphone size={32} />
                    </div>
                    <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No Announcements</h3>
                    <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>There are no announcements to display at this time.</p>
                </div>
            )}
        </div>
    );
};

export default StudentAnnouncements;