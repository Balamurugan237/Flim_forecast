import React from 'react';
import { Film, Home, BarChart3 } from 'lucide-react';

export default function Layout({ children, activeTab, setActiveTab }) {
    return (
        <div className="flex min-h-screen bg-darkBg text-white">
            {/* Sidebar */}
            <aside className="w-64 glass-card m-4 hidden md:flex flex-col border-r border-cardBorder z-10 sticky top-4 h-[calc(100vh-2rem)]">
                <div className="p-6 flex items-center gap-3 border-b border-cardBorder">
                    <Film className="w-8 h-8 text-neonPurple" />
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-neon-gradient">
                        FilmForecast AI
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab('predict')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'predict' ? 'bg-white/10 text-neonCyan shadow-[inset_2px_0_0_#00D2D3]' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <Home className="w-5 h-5" /> Prediction Engine
                    </button>
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-white/10 text-neonCyan shadow-[inset_2px_0_0_#00D2D3]' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <BarChart3 className="w-5 h-5" /> AI Dashboard
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 overflow-y-auto relative z-0">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between mb-6 glass-card p-4">
                    <div className="flex items-center gap-2">
                        <Film className="w-6 h-6 text-neonPurple" />
                        <span className="font-bold">FilmForecast AI</span>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => setActiveTab('predict')} className={`text-sm ${activeTab === 'predict' ? 'text-neonCyan' : 'text-gray-400'}`}>Predict</button>
                        <button onClick={() => setActiveTab('dashboard')} className={`text-sm ${activeTab === 'dashboard' ? 'text-neonCyan' : 'text-gray-400'}`}>Dashboard</button>
                    </div>
                </div>

                {children}
            </main>
        </div>
    );
}
