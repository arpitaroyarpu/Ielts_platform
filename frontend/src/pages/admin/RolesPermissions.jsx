import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Shield,
    Check,
    X,
    Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

const RolesPermissions = () => {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState({});
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        permissions: []
    });

    useEffect(() => {
        fetchRoles();
        fetchPermissions();
    }, []);

    const fetchRoles = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/roles');
            setRoles(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching roles:', error);
            setLoading(false);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await api.get('/admin/roles/permissions');
            setPermissions(response.data);
        } catch (error) {
            console.error('Error fetching permissions:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handlePermissionToggle = (permissionId) => {
        setFormData(prev => {
            const currentPermissions = prev.permissions || [];
            if (currentPermissions.includes(permissionId)) {
                return {
                    ...prev,
                    permissions: currentPermissions.filter(id => id !== permissionId)
                };
            } else {
                return {
                    ...prev,
                    permissions: [...currentPermissions, permissionId]
                };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/roles/${currentId}`, formData);
            } else {
                await api.post('/admin/roles', formData);
            }
            setShowModal(false);
            resetForm();
            fetchRoles();
            toast.success(editMode ? 'Role updated successfully' : 'Role created successfully');
        } catch (error) {
            console.error('Error saving role:', error);
            toast.error('Failed to save role. Please check inputs.');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            permissions: []
        });
        setEditMode(false);
        setCurrentId(null);
    };

    const handleEdit = (role) => {
        setFormData({
            name: role.name,
            description: role.description || '',
            permissions: role.permissions ? role.permissions.map(p => p.id) : []
        });
        setEditMode(true);
        setCurrentId(role.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this role?')) {
            try {
                await api.delete(`/admin/roles/${id}`);
                fetchRoles();
                toast.success('Role deleted successfully');
            } catch (error) {
                console.error('Error deleting role:', error);
                toast.error(error.response?.data?.message || 'Failed to delete role');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Roles & Permissions</h2>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Create Role
                </button>
            </div>

            {/* Roles List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roles.map((role) => (
                    <div key={role.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                    <Shield size={24} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-800">{role.name}</h3>
                                    <p className="text-sm text-gray-500">{role.users_count || 0} users assigned</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleEdit(role)}
                                    className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                                >
                                    <Edit size={18} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(role.id)}
                                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4 min-h-[40px]">
                            {role.description || 'No description provided.'}
                        </p>

                        <div className="pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Permissions</span>
                                <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs font-medium">
                                    {role.permissions_count || 0} access points
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800">
                                {editMode ? 'Edit Role' : 'Create New Role'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="roleForm" onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Role Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                            placeholder="e.g. Content Manager"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                        <input
                                            type="text"
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                            placeholder="Brief description of responsibilities"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                        <Lock size={18} className="text-gray-500" />
                                        Permissions
                                    </h4>
                                    
                                    <div className="space-y-6">
                                        {Object.entries(permissions).map(([group, groupPermissions]) => (
                                            <div key={group} className="bg-gray-50 rounded-lg p-4">
                                                <h5 className="font-medium text-gray-700 mb-3 border-b border-gray-200 pb-2">
                                                    {group}
                                                </h5>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {groupPermissions.map((perm) => (
                                                        <label key={perm.id} className="flex items-start gap-3 p-2 hover:bg-white rounded-lg transition-colors cursor-pointer">
                                                            <div className="relative flex items-center mt-1">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={formData.permissions.includes(perm.id)}
                                                                    onChange={() => handlePermissionToggle(perm.id)}
                                                                    className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-gray-300 shadow-sm focus:ring-indigo-500 checked:border-indigo-500 checked:bg-indigo-500"
                                                                />
                                                                <Check size={12} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
                                                            </div>
                                                            <div>
                                                                <span className="text-sm font-medium text-gray-800 block">{perm.name}</span>
                                                                <span className="text-xs text-gray-500 block mt-0.5">{perm.description}</span>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="roleForm"
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                            >
                                {editMode ? 'Update Role' : 'Create Role'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RolesPermissions;
