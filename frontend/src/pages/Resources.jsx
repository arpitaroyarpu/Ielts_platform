import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
    BookOpen, 
    Video, 
    Users, 
    PenTool, 
    Library, 
    FileText,
    Headphones,
    Mic,
    PlayCircle
} from 'lucide-react';

const Resources = () => {
    const resources = [
        {
            title: "Study Blog",
            description: "Expert tips, strategies, and success stories to help you improve your IELTS score.",
            icon: <PenTool size={32} />,
            link: "/blogs",
            color: "bg-blue-500",
            bg: "bg-blue-50 dark:bg-blue-900/20",
            textColor: "text-blue-600 dark:text-blue-400"
        },
        {
            title: "Study Materials & Resources",
            description: "Access curated materials, lesson plans, and practice resources from instructors.",
            icon: <Library size={32} />,
            link: "/materials",
            color: "bg-indigo-500",
            bg: "bg-indigo-50 dark:bg-indigo-900/20",
            textColor: "text-indigo-600 dark:text-indigo-400"
        },
        {
            title: "Vocabulary Bank",
            description: "Expand your lexical resource with our comprehensive topic-based vocabulary lists.",
            icon: <BookOpen size={32} />,
            link: "/vocabulary",
            color: "bg-emerald-500",
            bg: "bg-emerald-50 dark:bg-emerald-900/20",
            textColor: "text-emerald-600 dark:text-emerald-400"
        },
        {
            title: "Free Webinars",
            description: "Join our expert tutors for live interactive sessions on difficult IELTS topics.",
            icon: <Video size={32} />,
            link: "/webinars",
            color: "bg-purple-500",
            bg: "bg-purple-50 dark:bg-purple-900/20",
            textColor: "text-purple-600 dark:text-purple-400"
        },
        {
            title: "Student Community",
            description: "Connect with fellow test-takers, share experiences, and find study partners.",
            icon: <Users size={32} />,
            link: "/community",
            color: "bg-orange-500",
            bg: "bg-orange-50 dark:bg-orange-900/20",
            textColor: "text-orange-600 dark:text-orange-400"
        },
        {
            title: "Video Lessons",
            description: "Watch in-depth video tutorials covering all four sections of the IELTS exam.",
            icon: <PlayCircle size={32} />,
            link: "/videos",
            color: "bg-red-500",
            bg: "bg-red-50 dark:bg-red-900/20",
            textColor: "text-red-600 dark:text-red-400"
        },
        {
            title: "Downloadable Guides",
            description: "Get PDF cheat sheets, band score descriptors, and practice materials.",
            icon: <FileText size={32} />,
            link: "/downloads",
            color: "bg-indigo-500",
            bg: "bg-indigo-50 dark:bg-indigo-900/20",
            textColor: "text-indigo-600 dark:text-indigo-400"
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1
        }
    };

    return (
        <div className="py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                            Study <span className="text-blue-600 dark:text-blue-400">Resources</span>
                        </h1>
                        <p className="mt-4 sm:mt-5 max-w-xl mx-auto text-lg sm:text-xl text-gray-500 dark:text-gray-400 px-2">
                            Everything you need to prepare for your IELTS exam, all in one place.
                        </p>
                    </motion.div>
                </div>

                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
                >
                    {resources.map((resource, index) => (
                        <motion.div key={index} variants={itemVariants}>
                            <Link 
                                to={resource.link}
                                className="block h-full bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden border border-gray-100 dark:border-gray-700 group flex flex-col"
                            >
                                <div className="p-6 sm:p-8 flex-grow">
                                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${resource.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                        <div className={resource.textColor}>
                                            {React.cloneElement(resource.icon, { size: window.innerWidth < 640 ? 24 : 32 })}
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {resource.title}
                                    </h3>
                                    
                                    <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">
                                        {resource.description}
                                    </p>
                                </div>
                                
                                <div className="px-6 sm:px-8 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
                                    Access Resource <span className="ml-2">→</span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Additional Help Section */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 sm:mt-20 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center text-white shadow-xl relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
                    
                    <h2 className="text-2xl sm:text-3xl font-bold mb-4 relative z-10">Need Personalized Guidance?</h2>
                    <p className="text-blue-100 max-w-2xl mx-auto mb-6 sm:mb-8 text-base sm:text-lg relative z-10">
                        Our expert instructors can help you identify your weak areas and create a tailored study plan.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10 w-full sm:w-auto">
                        <Link 
                            to="/contact" 
                            className="w-full sm:w-auto px-8 py-3 bg-white text-blue-600 font-bold rounded-xl shadow-lg hover:bg-blue-50 transition-colors text-center"
                        >
                            Contact Support
                        </Link>
                        <Link 
                            to="/pricing" 
                            className="w-full sm:w-auto px-8 py-3 bg-blue-700 text-white font-bold rounded-xl border border-blue-500 hover:bg-blue-600 transition-colors text-center"
                        >
                            View Plans
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Resources;
