import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Target, AlertCircle, RefreshCw } from 'lucide-react';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

export default function PredictionForm() {
    const [meta, setMeta] = useState({ genres: [], studios: [] });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const [formData, setFormData] = useState({
        genre: '',
        studio: '',
        budget: 50,
        marketing: 25,
        runtime: 120,
        release_month: 6,
        director_popularity: 50,
        cast_popularity: 50,
    });



    useEffect(() => {
        axios.get('http://localhost:5000/api/metadata')
            .then(res => {
                setMeta(res.data);
                if (res.data.genres.length > 0) {
                    setFormData(prev => ({ ...prev, genre: res.data.genres[0], studio: res.data.studios[0] }));
                }
            })
            .catch(err => console.error("Failed to load metadata", err));
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };



    const handlePredict = async (e) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        try {
            const res = await axios.post('http://localhost:5000/api/predict', formData);
            // Simulate slight delay for cinematic effect
            setTimeout(() => {
                setResult(res.data);
                setLoading(false);
            }, 1500);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const radarData = {
        labels: ['Budget', 'Marketing', 'Cast Pop.', 'Dir Pop.', 'Runtime'],
        datasets: [
            {
                label: 'Movie Profile',
                data: [
                    (formData.budget / 250) * 100,
                    (formData.marketing / 150) * 100,
                    formData.cast_popularity,
                    formData.director_popularity,
                    (formData.runtime / 200) * 100,
                ],
                backgroundColor: 'rgba(0, 210, 211, 0.2)',
                borderColor: 'rgba(0, 210, 211, 1)',
                borderWidth: 2,
            },
        ],
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
            {/* Left Column - Input Form */}
            <div className="lg:col-span-7 glass-card p-6 md:p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Target className="text-neonPurple" /> Target Parameters
                </h2>

                <form onSubmit={handlePredict} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Primary Genre</label>
                            <select name="genre" value={formData.genre} onChange={handleChange} className="glass-input">
                                {meta.genres.map(g => <option key={g} value={g} className="bg-darkBg">{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Studio</label>
                            <select name="studio" value={formData.studio} onChange={handleChange} className="glass-input text-ellipsis">
                                {meta.studios.map(s => <option key={s} value={s} className="bg-darkBg">{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Production Budget</span>
                                    <span className="text-neonCyan">${formData.budget}M</span>
                                </label>
                                <input type="range" name="budget" min="1" max="250" value={formData.budget} onChange={handleChange} className="w-full accent-neonCyan" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Marketing Budget</span>
                                    <span className="text-neonCyan">${formData.marketing}M</span>
                                </label>
                                <input type="range" name="marketing" min="1" max="150" value={formData.marketing} onChange={handleChange} className="w-full accent-neonCyan" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Runtime</span>
                                    <span className="text-neonCyan">{formData.runtime}m</span>
                                </label>
                                <input type="range" name="runtime" min="60" max="240" step="5" value={formData.runtime} onChange={handleChange} className="w-full accent-neonCyan" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Cast Popularity</span>
                                    <span className="text-neonPurple">{formData.cast_popularity}/100</span>
                                </label>
                                <input type="range" name="cast_popularity" min="1" max="100" value={formData.cast_popularity} onChange={handleChange} className="w-full accent-neonPurple" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Director Popularity</span>
                                    <span className="text-neonPurple">{formData.director_popularity}/100</span>
                                </label>
                                <input type="range" name="director_popularity" min="1" max="100" value={formData.director_popularity} onChange={handleChange} className="w-full accent-neonPurple" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm text-gray-400 mb-2">
                                    <span>Release Month</span>
                                    <span className="text-neonPurple">{formData.release_month}</span>
                                </label>
                                <input type="range" name="release_month" min="1" max="12" value={formData.release_month} onChange={handleChange} className="w-full accent-neonPurple" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary mt-8 flex justify-center items-center gap-2">
                        {loading ? <RefreshCw className="animate-spin" /> : <Star />}
                        {loading ? 'Initializing Neural Network...' : 'Generate Prediction'}
                    </button>
                </form>
            </div>

            {/* Right Column - Results / Preview */}
            <div className="lg:col-span-5 space-y-6">


                {/* Prediction Results */}
                <AnimatePresence>
                    {result && !loading && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-6 relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-neon-gradient"></div>

                            <div className="flex justify-between items-end mb-6">
                                <div>
                                    <p className="text-sm text-gray-400">Predicted Audience Score</p>
                                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-white">
                                        {result.rating}%
                                    </h1>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-400">Success Factor</p>
                                    <h2 className="text-3xl font-bold text-neonPurple">{result.success_probability}%</h2>
                                </div>
                            </div>

                            <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold mb-6 ${result.success_class === 'Hit' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                result.success_class === 'Average' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                                    'bg-red-500/20 text-red-400 border border-red-500/30'
                                }`}>
                                Classification: {result.success_class}
                            </div>

                            {/* Radar Chart */}
                            <div className="w-full h-48 mb-6">
                                <Radar data={radarData} options={{ maintainAspectRatio: false, scales: { r: { ticks: { display: false }, grid: { color: 'rgba(255,255,255,0.1)' }, pointLabels: { color: 'rgba(255,255,255,0.7)', font: { size: 10 } } } } }} />
                            </div>

                            {/* Insights */}
                            <div className="space-y-3 pt-4 border-t border-cardBorder">
                                <h4 className="font-semibold flex items-center gap-2 pb-2"><AlertCircle className="w-4 h-4 text-neonCyan" /> AI Insights Engine</h4>
                                {result.insights.map((insight, idx) => (
                                    <p key={idx} className="text-sm text-gray-300 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
                                        {insight}
                                    </p>
                                ))}
                            </div>

                            {/* Similar Movies */}
                            {result.similar_movies && result.similar_movies.length > 0 && (
                                <div className="mt-6 space-y-3 pt-4 border-t border-cardBorder">
                                    <h4 className="font-semibold flex items-center gap-2 pb-2 text-gray-300">Comparable Profiles</h4>
                                    {result.similar_movies.map((sm, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm p-3 bg-black/10 rounded-lg">
                                            <span className="font-medium truncate max-w-[200px]">{sm.title}</span>
                                            <span className="text-neonCyan">{sm.rating}%</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>
        </div>
    );
}
