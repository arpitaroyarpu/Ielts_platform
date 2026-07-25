import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Book, Volume2, Filter, Loader } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';

const Vocabulary = () => {
    const [vocabularyData, setVocabularyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const categories = ["All", "Academic", "Personality", "Communication", "Business", "General", "People"];

    useEffect(() => {
        fetchVocabularies();
    }, [selectedCategory]);

    const fetchVocabularies = async () => {
        try {
            setLoading(true);
            let url = '/vocabularies';
            if (selectedCategory !== 'All') {
                url += `?category=${selectedCategory}`;
            }
            const response = await api.get(url);
            setVocabularyData(response.data);
        } catch (error) {
            console.error('Error fetching vocabulary:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredVocabulary = vocabularyData.filter(item => {
        const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              (item.synonyms && Array.isArray(item.synonyms) && item.synonyms.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())));
        return matchesSearch;
    });

    const handlePlayAudio = (item) => {
        if (item.audio_url) {
            const audio = new Audio(item.audio_url);
            audio.play().catch(err => console.error("Error playing audio:", err));
        } else {
            // Fallback to Web Speech API
            const utterance = new SpeechSynthesisUtterance(item.word);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <motion.h1 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl"
                    >
                        IELTS <span className="text-indigo-600">Vocabulary</span>
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="mt-5 max-w-xl mx-auto text-xl text-gray-500"
                    >
                        Master the essential words to boost your band score.
                    </motion.p>
                </div>

                {/* Search and Filter Section */}
                <div className="mb-10 max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-grow">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className={`h-5 w-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                            </div>
                            <input
                                type="text"
                                className={`block w-full pl-10 pr-3 py-4 border rounded-xl leading-5 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-lg shadow-sm transition-shadow duration-200 ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400' : 'bg-white border-gray-300'}`}
                                placeholder="Search for a word, definition, or synonym..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex-shrink-0">
                            <div className="relative">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className={`block w-full pl-3 pr-10 py-4 text-base border focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-lg rounded-xl shadow-sm appearance-none cursor-pointer ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-gray-300'}`}
                                >
                                    {categories.map(category => (
                                        <option key={category} value={category}>{category}</option>
                                    ))}
                                </select>
                                <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                    <Filter className="h-5 w-5" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vocabulary Grid */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader className="animate-spin text-indigo-600" size={48} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredVocabulary.length > 0 ? (
                            filteredVocabulary.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full group"
                                >
                                    <div className="p-6 flex-grow">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{item.word}</h3>
                                                <span className="text-sm text-gray-500 font-mono">{item.phonetic}</span>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700`}>
                                                {item.type}
                                            </span>
                                        </div>
                                        
                                        <p className="text-gray-700 mb-4 line-clamp-3">
                                            {item.definition}
                                        </p>

                                        {item.example && (
                                            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                                                <p className="text-sm text-gray-600 italic">
                                                    "{item.example}"
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-2 mt-auto">
                                            {item.synonyms && Array.isArray(item.synonyms) && item.synonyms.map((syn, idx) => (
                                                <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {syn}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{item.category}</span>
                                        <button 
                                            onClick={() => handlePlayAudio(item)}
                                            className="text-indigo-600 hover:text-indigo-800 transition-colors p-2 rounded-full hover:bg-indigo-50"
                                            title="Listen to pronunciation"
                                        >
                                            <Volume2 size={18} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <Book className={`mx-auto h-12 w-12 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                                <h3 className={`mt-2 text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No words found</h3>
                                <p className={`mt-1 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Try adjusting your search or filter.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Vocabulary;