import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useTheme } from '../context/ThemeContext';
import { 
    Mail, Send, Trash2, Search, Plus, User, Clock, ChevronRight, Inbox as InboxIcon,
    ArrowLeft, CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentMessages = () => {
    const { isDarkMode } = useTheme();
    const [view, setView] = useState('inbox'); // inbox, sent, compose, read
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    
    // Compose State
    const [composeData, setComposeData] = useState({
        receiver_id: '',
        subject: '',
        body: ''
    });
    const [recipientSearch, setRecipientSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        if (view === 'inbox' || view === 'sent') {
            fetchMessages();
        }
    }, [view]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if (recipientSearch.length > 2) {
                searchUsers();
            } else {
                setSearchResults([]);
            }
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [recipientSearch]);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const endpoint = view === 'inbox' 
                ? '/student/messages' 
                : '/student/messages/sent';
            
            const response = await api.get(endpoint);
            setMessages(response.data.data || response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching messages:', error);
            setLoading(false);
        }
    };

    const searchUsers = async () => {
        try {
            const response = await api.get(`/student/users/search?q=${recipientSearch}`);
            setSearchResults(response.data);
        } catch (error) {
            console.error('Error searching users:', error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!selectedUser) {
            toast.error('Please select a recipient');
            return;
        }

        try {
            await api.post('/student/messages', {
                ...composeData,
                receiver_id: selectedUser.id
            });
            toast.success('Message sent successfully!');
            setComposeData({ receiver_id: '', subject: '', body: '' });
            setSelectedUser(null);
            setRecipientSearch('');
            setView('sent');
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message.');
        }
    };

    const handleReadMessage = async (msg) => {
        setSelectedMessage(msg);
        setView('read');
        if (!msg.read_at && view === 'inbox') {
            try {
                await api.get(`/student/messages/${msg.id}`);
                // Update local state would require re-fetching or optimistic update
            } catch (error) {
                console.error('Error marking read:', error);
            }
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading && view !== 'read') {
        return (
            <div className={`flex justify-center items-center min-h-[50vh] ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className={`max-w-6xl mx-auto px-4 py-8 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            <div className="flex items-center gap-3 mb-8">
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                    <Mail size={24} />
                </div>
                <div>
                    <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Messages</h1>
                    <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Communicate with instructors and admins</p>
                </div>
            </div>

            <div className={`rounded-2xl shadow-xl border overflow-hidden flex flex-col md:flex-row min-h-[600px] ${
                isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
            }`}>
                {/* Sidebar */}
                <div className={`w-full md:w-64 border-r p-4 flex flex-col gap-2 ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-gray-50 border-gray-100'
                }`}>
                    <button
                        onClick={() => setView('compose')}
                        className="w-full bg-blue-600 text-white px-4 py-3 rounded-xl font-medium mb-4 flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        <Plus size={20} /> New Message
                    </button>
                    
                    <button
                        onClick={() => setView('inbox')}
                        className={`w-full text-left px-4 py-3 rounded-xl font-medium flex items-center gap-3 transition-colors ${
                            view === 'inbox' || view === 'read' 
                                ? (isDarkMode ? 'bg-slate-700 text-blue-400 shadow-sm' : 'bg-white text-blue-600 shadow-sm') 
                                : (isDarkMode ? 'text-gray-400 hover:bg-slate-700/50' : 'text-gray-600 hover:bg-white/50')
                        }`}
                    >
                        <InboxIcon size={18} /> Inbox
                    </button>
                    
                    <button
                        onClick={() => setView('sent')}
                        className={`w-full text-left px-4 py-3 rounded-xl font-medium flex items-center gap-3 transition-colors ${
                            view === 'sent' 
                                ? (isDarkMode ? 'bg-slate-700 text-blue-400 shadow-sm' : 'bg-white text-blue-600 shadow-sm') 
                                : (isDarkMode ? 'text-gray-400 hover:bg-slate-700/50' : 'text-gray-600 hover:bg-white/50')
                        }`}
                    >
                        <Send size={18} /> Sent
                    </button>
                </div>

                {/* Main Content */}
                <div className={`flex-1 p-0 md:p-6 overflow-y-auto ${isDarkMode ? 'bg-slate-800' : 'bg-white'}`}>
                    {/* Inbox/Sent List */}
                    {(view === 'inbox' || view === 'sent') && (
                        <div className="h-full flex flex-col">
                            <h2 className={`text-xl font-bold mb-6 px-4 md:px-0 capitalize ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{view}</h2>
                            
                            {loading ? (
                                <div className="flex-1 flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                                </div>
                            ) : messages.length > 0 ? (
                                <div className="space-y-2">
                                    {messages.map((msg) => (
                                        <div
                                            key={msg.id}
                                            onClick={() => handleReadMessage(msg)}
                                            className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                                                !msg.read_at && view === 'inbox' 
                                                    ? (isDarkMode ? 'bg-slate-700/50 border-blue-900/30' : 'bg-blue-50 border-blue-100') 
                                                    : (isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-gray-100')
                                            }`}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                                        !msg.read_at && view === 'inbox' 
                                                            ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') 
                                                            : (isDarkMode ? 'bg-slate-700 text-gray-400' : 'bg-gray-100 text-gray-500')
                                                    }`}>
                                                        {(view === 'inbox' ? msg.sender?.full_name : msg.receiver?.full_name)?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className={`font-medium ${
                                                        !msg.read_at && view === 'inbox' 
                                                            ? (isDarkMode ? 'text-white' : 'text-gray-900') 
                                                            : (isDarkMode ? 'text-gray-400' : 'text-gray-600')
                                                    }`}>
                                                        {view === 'inbox' ? msg.sender?.full_name : `To: ${msg.receiver?.full_name}`}
                                                    </span>
                                                </div>
                                                <span className={`text-xs whitespace-nowrap ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{formatDate(msg.created_at)}</span>
                                            </div>
                                            <h3 className={`text-sm mb-1 ${
                                                !msg.read_at && view === 'inbox' 
                                                    ? (isDarkMode ? 'font-bold text-white' : 'font-bold text-gray-900') 
                                                    : (isDarkMode ? 'font-medium text-gray-300' : 'font-medium text-gray-700')
                                            }`}>
                                                {msg.subject}
                                            </h3>
                                            <p className={`text-sm line-clamp-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>{msg.body}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                                    <InboxIcon size={48} className="mb-4 opacity-20" />
                                    <p>No messages found</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Read Message */}
                    {view === 'read' && selectedMessage && (
                        <div className="h-full flex flex-col">
                            <button 
                                onClick={() => setView('inbox')}
                                className={`mb-6 flex items-center gap-2 w-fit ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
                            >
                                <ArrowLeft size={18} /> Back
                            </button>

                            <div className={`rounded-2xl p-6 border flex-1 ${
                                isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-gray-50 border-gray-100'
                            }`}>
                                <div className={`flex justify-between items-start border-b pb-4 mb-6 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                    <div>
                                        <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedMessage.subject}</h2>
                                        <div className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                            <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                {selectedMessage.sender_id === selectedMessage.receiver_id ? 'Me' : selectedMessage.sender?.full_name}
                                            </span>
                                            <span className="text-gray-400">&lt;{selectedMessage.sender?.email}&gt;</span>
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">
                                            To: {selectedMessage.receiver?.full_name}
                                        </div>
                                    </div>
                                    <span className="text-sm text-gray-500">{formatDate(selectedMessage.created_at)}</span>
                                </div>

                                <div className={`prose max-w-none whitespace-pre-wrap ${isDarkMode ? 'prose-invert text-gray-300' : 'prose-blue text-gray-700'}`}>
                                    {selectedMessage.body}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Compose Message */}
                    {view === 'compose' && (
                        <div className="h-full flex flex-col">
                            <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>New Message</h2>
                            
                            <form onSubmit={handleSendMessage} className="space-y-4 flex-1 flex flex-col">
                                <div className="relative">
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>To:</label>
                                    {selectedUser ? (
                                        <div className={`flex items-center justify-between p-3 border rounded-xl ${
                                            isDarkMode ? 'bg-blue-900/20 border-blue-900/50' : 'bg-blue-50 border-blue-100'
                                        }`}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-sm">
                                                    {selectedUser.full_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedUser.full_name}</p>
                                                    <p className="text-xs text-blue-600">{selectedUser.email}</p>
                                                </div>
                                            </div>
                                            <button 
                                                type="button" 
                                                onClick={() => { setSelectedUser(null); setRecipientSearch(''); }}
                                                className={`p-1 rounded-full ${isDarkMode ? 'hover:bg-blue-900/50 text-blue-400' : 'hover:bg-blue-100 text-blue-500'}`}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="text"
                                                    value={recipientSearch}
                                                    onChange={(e) => setRecipientSearch(e.target.value)}
                                                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
                                                        isDarkMode 
                                                            ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                                                            : 'border-gray-200 bg-white'
                                                    }`}
                                                    placeholder="Search for instructor or admin..."
                                                />
                                            </div>
                                            
                                            {searchResults.length > 0 && (
                                                <div className={`absolute z-10 w-full mt-1 border rounded-xl shadow-xl max-h-60 overflow-y-auto ${
                                                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
                                                }`}>
                                                    {searchResults.map(user => (
                                                        <div
                                                            key={user.id}
                                                            onClick={() => { setSelectedUser(user); setSearchResults([]); }}
                                                            className={`p-3 cursor-pointer flex items-center gap-3 border-b last:border-0 ${
                                                                isDarkMode 
                                                                    ? 'hover:bg-slate-700 border-slate-700' 
                                                                    : 'hover:bg-gray-50 border-gray-50'
                                                            }`}
                                                        >
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                                                isDarkMode ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                                                            }`}>
                                                                {user.full_name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{user.full_name}</p>
                                                                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user.email} • {user.role}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subject</label>
                                    <input
                                        type="text"
                                        value={composeData.subject}
                                        onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
                                            isDarkMode 
                                                ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                                                : 'border-gray-200'
                                        }`}
                                        placeholder="Enter subject..."
                                        required
                                    />
                                </div>

                                <div className="flex-1">
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Message</label>
                                    <textarea
                                        value={composeData.body}
                                        onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                                        className={`w-full h-full min-h-[200px] px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none ${
                                            isDarkMode 
                                                ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                                                : 'border-gray-200'
                                        }`}
                                        placeholder="Type your message here..."
                                        required
                                    />
                                </div>

                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg hover:shadow-blue-200"
                                    >
                                        <Send size={18} /> Send Message
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentMessages;