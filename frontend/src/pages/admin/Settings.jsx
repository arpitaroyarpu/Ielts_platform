import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { 
    Save, 
    Settings as SettingsIcon,
    Globe,
    Mail,
    Share2,
    Shield,
    Loader,
    CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/admin/settings');
            // Flatten the grouped settings for easier form handling if needed,
            // or keep them grouped. Here we'll keep them grouped but maybe process slightly.
            setSettings(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching settings:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (group, key, value) => {
        setSettings(prev => ({
            ...prev,
            [group]: prev[group].map(setting => 
                setting.key === key ? { ...setting, value } : setting
            )
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Prepare data: flatten all groups into a single key-value object
            const dataToSend = {};
            Object.values(settings).flat().forEach(setting => {
                dataToSend[setting.key] = setting.value;
            });

            await api.post('/admin/settings', dataToSend);
            
            toast.success('Settings saved successfully!');
            setSaving(false);
        } catch (error) {
            console.error('Error saving settings:', error);
            setSaving(false);
            toast.error('Failed to save settings.');
        }
    };

    const renderInput = (setting, group) => {
        const commonClasses = `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
            isDarkMode 
                ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
        }`;
        
        if (setting.type === 'boolean') {
            return (
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => handleInputChange(group, setting.key, setting.value === '1' ? '0' : '1')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            setting.value === '1' ? 'bg-indigo-600' : (isDarkMode ? 'bg-slate-600' : 'bg-gray-200')
                        }`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            setting.value === '1' ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                    </button>
                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        {setting.value === '1' ? 'Enabled' : 'Disabled'}
                    </span>
                </div>
            );
        }

        if (setting.type === 'text') {
            return (
                <textarea
                    value={setting.value || ''}
                    onChange={(e) => handleInputChange(group, setting.key, e.target.value)}
                    rows={3}
                    className={commonClasses}
                />
            );
        }

        return (
            <input
                type={setting.key.includes('password') ? 'password' : 'text'}
                value={setting.value || ''}
                onChange={(e) => handleInputChange(group, setting.key, e.target.value)}
                className={commonClasses}
            />
        );
    };

    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'contact', label: 'Contact Info', icon: Mail },
        { id: 'social', label: 'Social Media', icon: Share2 },
        { id: 'system', label: 'System', icon: Shield },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex justify-between items-center">
                <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    <SettingsIcon className="text-indigo-600" />
                    System Settings
                </h2>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {saving ? <Loader className="animate-spin" size={20} /> : <Save size={20} />}
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar Tabs */}
                <div className="w-full md:w-64 flex flex-col gap-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                                activeTab === tab.id
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400'
                                    : `text-gray-600 hover:bg-gray-50 ${isDarkMode ? 'text-gray-400 hover:bg-slate-800' : ''}`
                            }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className={`flex-1 rounded-xl shadow-sm border p-6 min-h-[500px] ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
                }`}>
                    <h3 className={`text-lg font-bold mb-6 border-b pb-4 ${
                        isDarkMode ? 'text-white border-slate-700' : 'text-gray-800 border-gray-100'
                    }`}>
                        {tabs.find(t => t.id === activeTab)?.label} Settings
                    </h3>
                    
                    <div className="space-y-6">
                        {settings[activeTab]?.map((setting) => (
                            <div key={setting.id} className="grid gap-2">
                                <label className={`block text-sm font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {setting.label || setting.key}
                                </label>
                                {renderInput(setting, activeTab)}
                                {setting.description && (
                                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>{setting.description}</p>
                                )}
                            </div>
                        ))}

                        {(!settings[activeTab] || settings[activeTab].length === 0) && (
                            <div className="text-center py-12 text-gray-400">
                                No settings available for this section.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
