import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
    Mail, Send, Trash2, Search, Plus, User, Clock, ChevronRight, Inbox as InboxIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

const Messages = () => {
    const [view, setView] = useState('inbox'); // inbox, sent, compose, read
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    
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
                ? '/admin/messages' 
                : '/admin/messages/sent';
            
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
            const response = await api.get(`/admin/messages/users?q=${recipientSearch}`);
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
            await api.post('/admin/messages', {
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
                await api.get(`/admin/messages/${msg.id}`);
                // Update local state to show read
            } catch (error) {
                console.error('Error marking read:', error);
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this message?')) {
            try {
                await api.delete(`/admin/messages/${id}`);
                fetchMessages();
                if (view === 'read') setView('inbox');
                toast.success('Message deleted successfully');
            } catch (error) {
                console.error('Error deleting message:', error);
                toast.error('Failed to delete message');
            }
        }
    };

    return (
        <div className="flex h-[calc(100vh-100px)] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-gray-50 border-r border-gray-100 p-4 flex flex-col gap-2">
                <button 
                    onClick={() => setView('compose')}
                    className="w-full flex items-center gap-2 justify-center px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors mb-4"
                >
                    <Plus size={20} />
                    Compose
                </button>

                <button 
                    onClick={() => setView('inbox')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${view === 'inbox' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600 hover:bg-white/50'}`}
                >
                    <InboxIcon size={18} />
                    Inbox
                </button>
                <button 
                    onClick={() => setView('sent')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${view === 'sent' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600 hover:bg-white/50'}`}
                >
                    <Send size={18} />
                    Sent
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* List View */}
                {(view === 'inbox' || view === 'sent') && (
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
                            <h2 className="text-lg font-semibold capitalize">{view}</h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input 
                                    type="text" 
                                    placeholder="Search messages..."
                                    className="pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-64"
                                />
                            </div>
                        </div>
                        
                        {loading ? (
                            <div className="p-10 text-center text-gray-500">Loading messages...</div>
                        ) : messages.length === 0 ? (
                            <div className="p-10 text-center text-gray-500">No messages found.</div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {messages.map(msg => (
                                    <div 
                                        key={msg.id} 
                                        onClick={() => handleReadMessage(msg)}
                                        className={`p-4 hover:bg-gray-50 cursor-pointer flex items-center justify-between group ${!msg.read_at && view === 'inbox' ? 'bg-indigo-50/50' : ''}`}
                                    >
                                        <div className="flex items-center gap-4 overflow-hidden">
                                            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-medium shrink-0">
                                                {view === 'inbox' ? msg.sender.full_name[0] : msg.receiver.full_name[0]}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`font-medium truncate ${!msg.read_at && view === 'inbox' ? 'text-gray-900' : 'text-gray-700'}`}>
                                                        {view === 'inbox' ? msg.sender.full_name : `To: ${msg.receiver.full_name}`}
                                                    </span>
                                                    {!msg.read_at && view === 'inbox' && (
                                                        <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 truncate font-medium">{msg.subject}</p>
                                                <p className="text-xs text-gray-400 truncate">{msg.body.substring(0, 50)}...</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 shrink-0">
                                            <span className="text-xs text-gray-400 whitespace-nowrap">
                                                {new Date(msg.created_at).toLocaleDateString()}
                                            </span>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                                                className="p-1.5 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Read View */}
                {view === 'read' && selectedMessage && (
                    <div className="flex-1 flex flex-col h-full">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800 mb-2">{selectedMessage.subject}</h1>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                        {selectedMessage.sender.full_name[0]}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{selectedMessage.sender.full_name}</p>
                                        <p className="text-xs text-gray-500">{selectedMessage.sender.email}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 mb-2">
                                    {new Date(selectedMessage.created_at).toLocaleString()}
                                </p>
                                <div className="flex gap-2 justify-end">
                                    <button 
                                        onClick={() => handleDelete(selectedMessage.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="p-8 flex-1 overflow-y-auto bg-gray-50/30">
                            <div className="prose max-w-none text-gray-800 whitespace-pre-wrap">
                                {selectedMessage.body}
                            </div>
                        </div>
                    </div>
                )}

                {/* Compose View */}
                {view === 'compose' && (
                    <div className="flex-1 flex flex-col p-6 overflow-y-auto">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">New Message</h2>
                        <form onSubmit={handleSendMessage} className="space-y-4 max-w-2xl">
                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">To:</label>
                                {selectedUser ? (
                                    <div className="flex items-center gap-2 p-2 bg-indigo-50 border border-indigo-200 rounded-lg w-fit">
                                        <span className="text-sm font-medium text-indigo-700">{selectedUser.full_name} ({selectedUser.email})</span>
                                        <button type="button" onClick={() => setSelectedUser(null)} className="text-indigo-500 hover:text-indigo-700">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <input
                                            type="text"
                                            value={recipientSearch}
                                            onChange={(e) => setRecipientSearch(e.target.value)}
                                            placeholder="Type name or email to search..."
                                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                        {searchResults.length > 0 && (
                                            <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                                {searchResults.map(user => (
                                                    <div 
                                                        key={user.id}
                                                        onClick={() => { setSelectedUser(user); setSearchResults([]); setRecipientSearch(''); }}
                                                        className="p-2 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-medium">{user.full_name}</p>
                                                            <p className="text-xs text-gray-500">{user.email}</p>
                                                        </div>
                                                        <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">{user.role}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={composeData.subject}
                                    onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                                    required
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                <textarea
                                    value={composeData.body}
                                    onChange={(e) => setComposeData({...composeData, body: e.target.value})}
                                    required
                                    rows="10"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button 
                                    type="button" 
                                    onClick={() => setView('inbox')}
                                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                                >
                                    <Send size={18} />
                                    Send Message
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messages;
