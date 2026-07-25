

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, User, Clock, ArrowLeft, Share2, Bookmark, Tag } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { BLOG_FALLBACK_IMAGE } from '../components/BlogImage';

const resolveImageUrl = (image) => {
    if (!image) {
        return BLOG_FALLBACK_IMAGE;
    }
    if (image.startsWith('http://') || image.startsWith('https://')) {
        return image;
    }
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    return `${apiBase}${image}`;
};

const BlogDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDarkMode } = useTheme();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchBlogDetail();
    }, [id]);


    const fetchBlogDetail = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/api/blogs/${id}`);
            setBlog(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching blog detail:', error);
            setError('Article not found or failed to load.');
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={`flex justify-center items-center min-h-screen ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className={`min-h-screen flex flex-col items-center justify-center px-4 ${isDarkMode ? 'bg-slate-900' : 'bg-gray-50'}`}>
                <div className="text-center max-w-md">
                    <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Oops!</h2>
                    <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{error || "The article you're looking for doesn't exist."}</p>
                    <button 
                        onClick={() => navigate('/blogs')}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                    >
                        Back to Blog
                    </button>
                </div>
            </div>
        );
    }

    const heroImage = resolveImageUrl(blog.image);

    return (
        <div className="min-h-screen bg-white dark:bg-gray-950">
            <div className="relative overflow-hidden bg-gray-950 text-white">
                <div className="absolute inset-0">
                    <div
                        className="w-full h-full bg-cover bg-center scale-105 transform"
                        style={{ backgroundImage: `url(${heroImage})` }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/80 to-gray-950/95"></div>
                </div>

                <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <Link to="/blogs" className="inline-flex items-center text-gray-300 hover:text-white mb-8 transition-colors">
                        <ArrowLeft size={20} className="mr-2" /> Back to Blog
                    </Link>
                    
                    <div className="inline-flex items-center gap-2 mb-6">
                        <span className="bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                            {blog.category}
                        </span>
                        <span className="flex items-center gap-1 text-gray-300 text-sm">
                            <Clock size={14} /> {blog.read_time || '5 min read'}
                        </span>
                    </div>
                    
                    <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4 drop-shadow-lg">
                        {blog.title}
                    </h1>
                    
                    <div className="flex items-center justify-between border-t border-white/15 pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                                {blog.author ? blog.author.charAt(0) : 'A'}
                            </div>
                            <div>
                                <p className="font-medium text-white">{blog.author || 'Admin'}</p>
                                <p className="text-sm text-gray-400">{new Date(blog.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>
                        
                        <div className="flex gap-2">
                            <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white" title="Share">
                                <Share2 size={20} />
                            </button>
                            <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white" title="Save">
                                <Bookmark size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="prose prose-lg prose-indigo mx-auto text-gray-700 leading-relaxed">
                    {/* Render HTML content safely - assuming trusted admin input */}
                    <div dangerouslySetInnerHTML={{ __html: blog.content }} />
                </div>
                
                {/* Footer Tags */}
                <div className="mt-12 pt-8 border-t border-gray-100">
                    <div className="flex flex-wrap gap-2">
                        <span className="text-gray-500 font-medium mr-2 flex items-center gap-1">
                            <Tag size={16} /> Tags:
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-sm hover:bg-gray-200 cursor-pointer transition-colors">
                            {blog.category}
                        </span>
                        <span className={`px-3 py-1 rounded-lg text-sm cursor-pointer transition-colors ${isDarkMode ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                            IELTS
                        </span>
                        <span className={`px-3 py-1 rounded-lg text-sm cursor-pointer transition-colors ${isDarkMode ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                            Preparation
                        </span>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default BlogDetail;
