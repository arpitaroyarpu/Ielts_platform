import React from 'react';
import { motion } from 'framer-motion';
import { Construction, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const PlaceholderPage = ({ title, description }) => {
    const { isDarkMode } = useTheme();
    
    return (
        <div className={`min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full text-center"
            >
                <div className={`mx-auto h-24 w-24 rounded-full flex items-center justify-center mb-8 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
                    <Construction className="h-12 w-12 text-blue-600" />
                </div>
                
                <h1 className={`text-4xl font-extrabold tracking-tight sm:text-5xl mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {title}
                </h1>
                
                <p className={`text-xl mb-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {description || "We're currently working on this page. Check back soon for updates!"}
                </p>

                <div className="flex justify-center">
                    <Link 
                        to="/" 
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        <ArrowLeft className="mr-2 h-5 w-5" />
                        Back to Home
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default PlaceholderPage;
