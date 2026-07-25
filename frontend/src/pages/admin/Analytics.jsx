import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Legend, 
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Analytics = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await api.get('/admin/results/analytics');
            setData(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    // Transform data for charts
    const sectionData = [
        { name: 'Listening', score: parseFloat(data.section_averages.avg_listening).toFixed(1) },
        { name: 'Reading', score: parseFloat(data.section_averages.avg_reading).toFixed(1) },
        { name: 'Writing', score: parseFloat(data.section_averages.avg_writing).toFixed(1) },
        { name: 'Speaking', score: parseFloat(data.section_averages.avg_speaking).toFixed(1) },
    ];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate('/admin/results')}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={24} className="text-gray-600" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Performance Analytics</h1>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Average Overall Band</h3>
                    <div className="text-3xl font-bold text-indigo-600 mt-2">
                        {parseFloat(data.section_averages.avg_overall).toFixed(1)}
                    </div>
                </div>
                {/* Add more metrics cards here if needed */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Score Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Score Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.score_distribution}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="overall_band_score" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Section Performance */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Average Section Scores</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sectionData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" domain={[0, 9]} />
                                <YAxis dataKey="name" type="category" width={80} />
                                <Tooltip />
                                <Bar dataKey="score" fill="#10B981" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Performance Trend */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Performance Trend (Last 6 Months)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.monthly_performance}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis domain={[0, 9]} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="avg_score" stroke="#4F46E5" strokeWidth={2} activeDot={{ r: 8 }} name="Average Band Score" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Popular Tests */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Top 5 Popular Tests</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 font-semibold text-gray-600">Test Title</th>
                                    <th className="px-4 py-2 font-semibold text-gray-600 text-right">Attempts</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {data.test_popularity.map((test, index) => (
                                    <tr key={index}>
                                        <td className="px-4 py-3 text-sm text-gray-800">{test.test_title}</td>
                                        <td className="px-4 py-3 text-sm text-gray-800 text-right">{test.attempts}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
