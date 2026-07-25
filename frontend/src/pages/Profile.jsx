import { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Key, Camera, Save } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const Profile = () => {
    const { user } = useContext(AuthContext);
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('personal');
    const [isEditing, setIsEditing] = useState(false);

    // Mock state for form fields - in a real app, these would be controlled inputs
    const [formData, setFormData] = useState({
        fullName: user?.full_name || '',
        email: user?.email || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleSave = () => {
        // Here you would typically make an API call to update the profile
        toast.success('Profile updated successfully!');
        setIsEditing(false);
    };

    const tabs = [
        { id: 'personal', label: 'Personal Information', icon: User },
        { id: 'security', label: 'Security', icon: Shield },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden"
                >
                    {/* Header / Cover */}
                    <div className="h-32 bg-gradient-to-r from-indigo-600 to-purple-600 relative">
                        <div className="absolute -bottom-12 left-8">
                            <div className="relative">
                                <div className="h-24 w-24 rounded-full bg-white dark:bg-slate-800 p-1 shadow-lg">
                                    <div className="h-full w-full rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-2xl font-bold text-gray-500 dark:text-gray-400 overflow-hidden">
                                        {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                </div>
                                <button className="absolute bottom-0 right-0 p-1.5 bg-white dark:bg-slate-700 rounded-full shadow-md text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-gray-100 dark:border-slate-600">
                                    <Camera size={14} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-16 pb-6 px-8 flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.full_name}</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{user?.role} Account</p>
                        </div>
                        <button 
                            onClick={() => isEditing ? handleSave() : setIsEditing(!isEditing)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                                isEditing 
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                                : 'bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600'
                            }`}
                        >
                            {isEditing ? <><Save size={16} /> Save Changes</> : 'Edit Profile'}
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-gray-100 dark:border-slate-700 px-8 flex space-x-8">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                    activeTab === tab.id
                                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-slate-600'
                                }`}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {activeTab === 'personal' && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-6 max-w-2xl"
                            >
                                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                                    <div className="sm:col-span-3">
                                        <label htmlFor="full-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Full name
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <User className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="text"
                                                name="full-name"
                                                id="full-name"
                                                disabled={!isEditing}
                                                className={`focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-slate-600 rounded-lg py-2.5 dark:bg-slate-700 dark:text-white ${!isEditing && 'bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-400'}`}
                                                value={formData.fullName}
                                                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-4">
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Email address
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Mail className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="email"
                                                name="email"
                                                id="email"
                                                disabled={true} // Usually email is not editable directly
                                                className="bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-400 focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-slate-600 rounded-lg py-2.5"
                                                value={formData.email}
                                            />
                                        </div>
                                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                            Contact support to change your email address.
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'security' && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-6 max-w-2xl"
                            >
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="current-password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Current Password
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Key className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="password"
                                                id="current-password"
                                                disabled={!isEditing}
                                                className={`focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-slate-600 rounded-lg py-2.5 dark:bg-slate-700 dark:text-white ${!isEditing && 'bg-gray-50 dark:bg-slate-800'}`}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label htmlFor="new-password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            New Password
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Key className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="password"
                                                id="new-password"
                                                disabled={!isEditing}
                                                className={`focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-slate-600 rounded-lg py-2.5 dark:bg-slate-700 dark:text-white ${!isEditing && 'bg-gray-50 dark:bg-slate-800'}`}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="confirm-password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Confirm New Password
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Key className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="password"
                                                id="confirm-password"
                                                disabled={!isEditing}
                                                className={`focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-slate-600 rounded-lg py-2.5 dark:bg-slate-700 dark:text-white ${!isEditing && 'bg-gray-50 dark:bg-slate-800'}`}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
