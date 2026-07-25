import { createContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // Remove useNavigate here as AuthProvider is usually inside BrowserRouter in App.jsx, 
    // but if AuthProvider wraps App, we can't use useNavigate. 
    // Better to let components handle navigation or pass it down.
    // For simplicity, we won't use useNavigate here to avoid context errors if placed outside Router.

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await api.post('/auth/me');
                    const userData = response.data;
                    if (userData && userData.role) {
                        userData.role = String(userData.role).toLowerCase();
                    }
                    
                    // Add all_permissions to user object if it's an admin
                    if (userData.role === 'admin') {
                        userData.all_permissions = ['create_questions', 'edit_questions', 'delete_questions', 'view_questions', '*'];
                    }
                    
                    setUser(userData);
                } catch (error) {
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', response.data.access_token);
        
        const userData = response.data.user;
        if (userData && userData.role) {
            userData.role = String(userData.role).toLowerCase();
        }
        // Ensure admin has permissions on login too
        if (userData.role === 'admin') {
            userData.all_permissions = ['create_questions', 'edit_questions', 'delete_questions', 'view_questions', '*'];
        }
        
        setUser(userData);
        return response.data;
    };

    const register = async (name, email, password, password_confirmation, role = 'student', details = {}) => {
        const formData = new FormData();
        formData.append('full_name', name);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('password_confirmation', password_confirmation);
        formData.append('role', role);

        if (role === 'instructor') {
            Object.keys(details).forEach(key => {
                if (Array.isArray(details[key])) {
                    details[key].forEach(value => {
                        formData.append(`${key}[]`, value);
                    });
                } else if (details[key] !== null && details[key] !== undefined) {
                    formData.append(key, details[key]);
                }
            });
        }

        const response = await api.post('/auth/register', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            setUser(response.data.user);
        }
        
        return response.data;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Logout error', error);
        }
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
