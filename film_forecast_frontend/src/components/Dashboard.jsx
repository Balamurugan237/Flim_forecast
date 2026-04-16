import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BarChart, Activity, Film, TrendingUp } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        axios.get('http://localhost:5000/api/dashboard')
            .then(res => setData(res.data))
            .catch(err => console.error("Failed to load dashboard data", err));
    }, []);

    if (!data) return (
        <div className="h-64 flex items-center justify-center text-neonCyan animate-pulse">
            <Activity className="w-8 h-8 mr-3 animate-spin" /> Fetching Analytics Matrix...
        </div>
    );

    const barData = {
        labels: Object.keys(data.top_genres),
        datasets: [
            {
                label: 'Prediction Volume',
                data: Object.values(data.top_genres),
                backgroundColor: 'rgba(0, 210, 211, 0.6)',
                borderColor: '#00D2D3',
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
        },
        scales: {
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
            x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } },
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6 pb-10"
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 flex items-center gap-4 hover:border-neonPurple transition-all">
                    <div className="p-4 bg-neonPurple/20 rounded-xl">
                        <Activity className="w-8 h-8 text-neonPurple" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">Avg Predicted Rating</p>
                        <h2 className="text-3xl font-bold">{data.avg_rating}%</h2>
                    </div>
                </div>

                <div className="glass-card p-6 flex items-center gap-4 hover:border-neonCyan transition-all">
                    <div className="p-4 bg-neonCyan/20 rounded-xl">
                        <BarChart className="w-8 h-8 text-neonCyan" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">Total Models Processed</p>
                        <h2 className="text-3xl font-bold">16,638</h2>
                    </div>
                </div>

                <div className="glass-card p-6 flex items-center gap-4 border border-cardBorder hover:border-white/20 transition-all">
                    <div className="p-4 bg-white/10 rounded-xl">
                        <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">Top Performer Match</p>
                        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-neon-gradient">Action</h2>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2"><Film className="w-5 h-5 text-neonPurple" /> Top Genres Analyzed</h3>
                    <div className="h-64">
                        <Bar data={barData} options={barOptions} />
                    </div>
                </div>

                <div className="glass-card p-6 flex flex-col">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-neonCyan" /> Recent Prediction Logs
                    </h3>
                    <div className="space-y-4 flex-1 overflow-y-auto">
                        {data.recent_predictions.map((pred, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-black/30 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
                                <div>
                                    <p className="font-semibold text-gray-200">{pred.title}</p>
                                    <p className="text-sm text-gray-500">Forecast: {pred.class}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`text-xl font-bold ${pred.rating > 70 ? 'text-neonCyan' : pred.rating > 50 ? 'text-orange-400' : 'text-neonPurple'}`}>
                                        {pred.rating}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
