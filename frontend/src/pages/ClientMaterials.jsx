import React, { useEffect, useState, useMemo } from 'react';
import { Search, FileText, Video, Link as LinkIcon, BookOpen, Headphones, Mic } from 'lucide-react';
import api from '../api/axios';

const typeOptions = ['pdf', 'video', 'article', 'lesson_plan', 'audio'];
const categoryOptions = ['general', 'grammar', 'vocabulary', 'reading', 'writing', 'speaking', 'listening', 'tips', 'model_answer'];

const getIcon = (type) => {
  if (type === 'video') return <Video size={20} className="text-indigo-500" />;
  if (type === 'pdf') return <FileText size={20} className="text-red-500" />;
  if (type === 'audio') return <Mic size={20} className="text-purple-500" />;
  if (type === 'lesson_plan') return <BookOpen size={20} className="text-green-500" />;
  return <LinkIcon size={20} className="text-gray-500" />;
};

const ClientMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (searchQuery) params.search = searchQuery;
        if (filterType) params.type = filterType;
        if (filterCategory) params.category = filterCategory;
        const response = await api.get('/student/materials', { params });
        const raw = response.data?.data || response.data || [];
        const activeOnly = Array.isArray(raw) ? raw.filter((m) => m.is_active) : [];
        if (isMounted) {
          setMaterials(activeOnly);
        }
      } catch (e) {
        if (isMounted) {
          setError('Failed to load study materials. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMaterials();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, filterType, filterCategory]);

  const filteredMaterials = useMemo(() => {
    if (!searchQuery) return materials;
    const query = searchQuery.toLowerCase();
    return materials.filter((material) => {
      const title = material.title || '';
      const description = material.description || '';
      return title.toLowerCase().includes(query) || description.toLowerCase().includes(query);
    });
  }, [materials, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Study Materials & Resources
          </h1>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl">
            Browse curated lessons, guides, and practice resources prepared by instructors to support your IELTS journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search materials..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            />
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
          >
            <option value="">All Types</option>
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
          >
            <option value="">All Categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl mb-8">
            {error}
          </div>
        )}

        {!loading && !error && filteredMaterials.length === 0 && (
          <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl py-16 text-center">
            <BookOpen className="mx-auto mb-4 text-slate-300" size={40} />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              No materials found
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
              Try adjusting the search or filters, or check back later for new resources from your instructors.
            </p>
          </div>
        )}

        {!loading && !error && filteredMaterials.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => {
              const hasLink = material.url || material.file_path;
              const href = material.url || material.file_path || '#';
              return (
                <div
                  key={material.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
                >
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                          {getIcon(material.type)}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white line-clamp-2">
                            {material.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap gap-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 capitalize">
                              {material.category}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                              Active
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4">
                      {material.description || 'Instructor has not added a description for this material yet.'}
                    </p>
                  </div>
                  <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {material.type === 'video' && 'Video resource'}
                      {material.type === 'pdf' && 'Downloadable file'}
                      {material.type === 'audio' && 'Audio practice'}
                      {material.type === 'lesson_plan' && 'Lesson plan'}
                      {!['video', 'pdf', 'audio', 'lesson_plan'].includes(material.type || '') && 'External resource'}
                    </span>
                    {hasLink ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                      >
                        Access
                        <Headphones size={16} className="hidden sm:inline" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        Link will be available soon
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientMaterials;
