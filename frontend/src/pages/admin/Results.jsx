import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { 
    Search, 
    Filter,
    Eye,
    Download,
    BarChart2,
    CheckCircle,
    XCircle,
    Clock,
    TrendingUp,
    Activity
} from 'lucide-react';

const Results = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const view = new URLSearchParams(location.search).get('view') || 'progress';
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchResults();
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [searchTerm, statusFilter, pagination.current_page]);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/results', {
                params: {
                    search: searchTerm,
                    status: statusFilter,
                    page: pagination.current_page
                }
            });
            setResults(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                total: response.data.total
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching results:', error);
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 7.5) return 'text-green-600 font-bold';
        if (score >= 6.0) return 'text-indigo-600 font-bold';
        if (score >= 5.0) return 'text-orange-500 font-bold';
        return 'text-red-500 font-bold';
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><CheckCircle size={12} /> Completed</span>;
            case 'in_progress':
                return <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><Clock size={12} /> In Progress</span>;
            default:
                return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><XCircle size={12} /> {status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        {view === 'progress' ? 'Progress Tracking' : view === 'performance' ? 'Performance History' : 'All Results'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {view === 'progress' ? 'Monitor student progress and test completion rates.' : 
                         view === 'performance' ? 'Review historical performance data and trends.' :
                         'View all test results across the platform.'}
                    </p>
                </div>
                <button 
                    onClick={() => navigate('/admin/analytics')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <BarChart2 size={20} />
                    View Analytics
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by student name or test title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={20} className="text-gray-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                        <option value="">All Statuses</option>
                        <option value="completed">Completed</option>
                        <option value="in_progress">In Progress</option>
                    </select>
                </div>
            </div>

            {/* Results Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600 mx-auto"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Student</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Test Title</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Date</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700 text-center">Overall Band</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {results.map((result) => (
                                    <tr key={result.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                                                    {result.user?.full_name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{result.user?.full_name || 'Unknown User'}</div>
                                                    <div className="text-xs text-gray-500">{result.user?.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 font-medium">{result.test?.title || 'Unknown Test'}</div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 uppercase font-bold border border-gray-200">
                                                    {result.test?.type || 'Academic'}
                                                </span>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold border ${
                                                    result.test?.test_format?.startsWith('partial') 
                                                        ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                }`}>
                                                    {result.test?.test_format?.startsWith('partial') ? 'Partial' : 'Full'} Test
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {result.completed_at ? new Date(result.completed_at).toLocaleDateString() : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(result.status)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {result.status === 'pending_evaluation' ? (
                                                <span className="text-sm text-amber-600 font-medium bg-amber-50 px-2 py-1 rounded-full">
                                                    Pending
                                                </span>
                                            ) : result.overall_band_score !== null && result.overall_band_score !== undefined ? (
                                                <span className={`text-lg ${getScoreColor(result.overall_band_score)}`}>
                                                    {result.overall_band_score}
                                                </span>
                                            ) : (
                                                <span className="text-sm text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => navigate(`/admin/results/${result.id}`)}
                                                className="text-gray-400 hover:text-indigo-600 transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {results.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                            No results found matching your criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
                
                {/* Pagination */}
                {pagination.last_page > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                        <button
                            disabled={pagination.current_page === 1}
                            onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page - 1 }))}
                            className="px-4 py-2 border border-gray-300 rounded-lg bg-white disabled:opacity-50 text-sm"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-600">
                            Page {pagination.current_page} of {pagination.last_page}
                        </span>
                        <button
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page + 1 }))}
                            className="px-4 py-2 border border-gray-300 rounded-lg bg-white disabled:opacity-50 text-sm"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Results;
