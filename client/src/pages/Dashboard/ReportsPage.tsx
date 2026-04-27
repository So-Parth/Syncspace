import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
    };
};

export const ReportsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    
    // In a real implementation, we would fetch from /api/workspaces/:id/reports
    // For now, we mock the stats as requested by the user just mapping the HTML elements.
    useEffect(() => {
        // Simulate loading time
        const t = setTimeout(() => setLoading(false), 500);
        return () => clearTimeout(t);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full w-full min-h-[500px]">
                <div className="w-16 h-16 border-8 border-black border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Header mapped to DashboardLayout */}
            <div className="flex justify-between items-center w-full mb-8">
                <div className="flex items-center gap-8">
                    <h2 className="font-headline font-extrabold tracking-tight text-3xl text-ss-primary uppercase italic">System Reports</h2>
                    <div className="hidden lg:flex items-center bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] px-4 py-2 rounded-xl">
                        <span className="material-symbols-outlined text-slate-500 mr-2">search</span>
                        <input className="bg-transparent border-none focus:ring-0 font-bold text-sm w-64" placeholder="Search analytics..." type="text"/>
                    </div>
                </div>
            </div>

            {/* Hero Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-ss-primary-container border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-transform">
                    <div className="flex justify-between items-start mb-4">
                        <span className="font-headline font-black text-ss-on-primary-container">VELOCITY</span>
                        <span className="material-symbols-outlined text-ss-on-primary-container" style={{fontVariationSettings: "'wght' 700"}}>trending_up</span>
                    </div>
                    <div>
                        <div className="text-4xl font-headline font-black text-ss-on-primary-container">84.2%</div>
                        <div className="text-xs font-bold text-ss-on-primary-container/80 uppercase mt-2">+12% from last week</div>
                    </div>
                </div>
                
                <div className="bg-ss-secondary-container border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-transform">
                    <div className="flex justify-between items-start mb-4">
                        <span className="font-headline font-black text-ss-on-secondary-container">ACTIVE TASKS</span>
                        <span className="material-symbols-outlined text-ss-on-secondary-container" style={{fontVariationSettings: "'wght' 700"}}>task</span>
                    </div>
                    <div>
                        <div className="text-4xl font-headline font-black text-ss-on-secondary-container">128</div>
                        <div className="text-xs font-bold text-ss-on-secondary-container/80 uppercase mt-2">24 tasks due today</div>
                    </div>
                </div>
                
                <div className="bg-ss-tertiary-container border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-transform">
                    <div className="flex justify-between items-start mb-4">
                        <span className="font-headline font-black text-ss-on-tertiary-container">REVENUE</span>
                        <span className="material-symbols-outlined text-ss-on-tertiary-container" style={{fontVariationSettings: "'wght' 700"}}>payments</span>
                    </div>
                    <div>
                        <div className="text-4xl font-headline font-black text-ss-on-tertiary-container">$4.2k</div>
                        <div className="text-xs font-bold text-ss-on-tertiary-container/80 uppercase mt-2">SyncPro Subscriptions</div>
                    </div>
                </div>
                
                <div className="bg-[#f0eab4] border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-transform">
                    <div className="flex justify-between items-start mb-4">
                        <span className="font-headline font-black text-black">TEAM PULSE</span>
                        <span className="material-symbols-outlined text-black" style={{fontVariationSettings: "'wght' 700"}}>favorite</span>
                    </div>
                    <div>
                        <div className="text-4xl font-headline font-black text-black">9.8</div>
                        <div className="text-xs font-bold text-black/80 uppercase mt-2">High engagement</div>
                    </div>
                </div>
            </div>

            {/* Main Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Workspace Velocity Bar Chart */}
                <div className="lg:col-span-8 bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl p-6 lg:p-8 relative overflow-hidden">
                    <div className="grainy absolute inset-0 opacity-10 pointer-events-none"></div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 relative z-10">
                        <div>
                            <h3 className="font-headline font-black text-2xl uppercase italic">Workspace Velocity</h3>
                            <p className="font-bold text-sm text-slate-500">Sprint performance over the last 14 days</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 border-2 border-black bg-ss-primary-container text-black text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Story Points</span>
                            <span className="px-3 py-1 border-2 border-black bg-ss-secondary-container text-black text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Bugs Fixed</span>
                        </div>
                    </div>
                    
                    <div className="h-64 flex items-end justify-between gap-2 sm:gap-4 lg:gap-6 px-2 relative z-10">
                        {/* Day 1 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-black transition-all group-hover:h-full group-hover:-translate-y-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '45%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-black transition-all group-hover:h-2/3 group-hover:-translate-y-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '20%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">MON</span>
                        </div>
                        {/* Day 2 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '65%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '40%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">TUE</span>
                        </div>
                        {/* Day 3 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '85%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '50%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">WED</span>
                        </div>
                        {/* Day 4 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '55%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '25%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">THU</span>
                        </div>
                        {/* Day 5 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '95%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ height: '70%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">FRI</span>
                        </div>
                        {/* Day 6 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group opacity-40">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-dashed border-black" style={{ height: '15%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-dashed border-black" style={{ height: '10%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">SAT</span>
                        </div>
                        {/* Day 7 */}
                        <div className="flex-1 space-y-2 flex flex-col items-center group opacity-40">
                            <div className="w-full flex items-end gap-1 h-full">
                                <div className="bg-ss-primary flex-1 border-2 border-dashed border-black" style={{ height: '20%' }}></div>
                                <div className="bg-ss-secondary flex-1 border-2 border-dashed border-black" style={{ height: '5%' }}></div>
                            </div>
                            <span className="text-[10px] font-black mt-2">SUN</span>
                        </div>
                    </div>
                </div>

                {/* Top Contributors */}
                <div className="lg:col-span-4 bg-ss-surface-container-low border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 lg:p-8 rounded-xl flex flex-col">
                    <h4 className="font-headline font-black text-xl italic mb-6">Top Contributors</h4>
                    <div className="space-y-4 flex-1">
                        <div className="flex items-center justify-between p-3 bg-white border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full border-2 border-black bg-ss-secondary flex items-center justify-center text-[10px] font-black text-white">JD</div>
                                <span className="text-sm font-bold">James Designer</span>
                            </div>
                            <span className="text-xs font-black text-ss-primary">2,490 pts</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full border-2 border-black bg-ss-primary flex items-center justify-center text-[10px] font-black text-white">ML</div>
                                <span className="text-sm font-bold">Mila Lead</span>
                            </div>
                            <span className="text-xs font-black text-ss-primary">1,820 pts</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full border-2 border-black bg-ss-tertiary flex items-center justify-center text-[10px] font-black text-white">AK</div>
                                <span className="text-sm font-bold">Alex Kodet</span>
                            </div>
                            <span className="text-xs font-black text-ss-primary">1,150 pts</span>
                        </div>
                    </div>
                    <button className="mt-6 w-full text-center py-3 border-2 border-black bg-white rounded-xl font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all">
                        View Full Leaderboard
                    </button>
                </div>
            </div>

            {/* Insights Generator */}
            <div className="bg-[#100f00] text-white p-6 lg:p-8 rounded-xl border-2 border-black shadow-[8px_8px_0px_0px_rgba(180,44,118,1)]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h4 className="font-headline font-black text-3xl text-ss-secondary-container uppercase tracking-tight italic">Insights Generator</h4>
                        <p className="text-sm opacity-80 mt-1 font-bold">AI abstracts from your workspace activity</p>
                    </div>
                    <span className="bg-ss-secondary text-white border-2 border-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                        AI ACTIVE
                    </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#1a1900] p-6 border-2 border-ss-secondary-container rounded-xl shadow-[4px_4px_0px_0px_rgba(148,219,255,1)] hover:-translate-y-1 transition-all">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="material-symbols-outlined text-ss-secondary-container bg-ss-secondary-container/20 p-2 rounded-lg">speed</span>
                            <span className="font-headline font-black text-sm uppercase text-ss-secondary-container">Bottleneck Alert</span>
                        </div>
                        <p className="text-sm font-bold leading-relaxed text-slate-300">
                            "Beta Branding" project approvals are taking 24% longer than usual. Recommend shifting Alex to help Mila with review cycles or splitting the board.
                        </p>
                    </div>
                    
                    <div className="bg-[#1a1900] p-6 border-2 border-ss-primary-container rounded-xl shadow-[4px_4px_0px_0px_rgba(255,108,180,1)] hover:-translate-y-1 transition-all">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="material-symbols-outlined text-ss-primary-container bg-ss-primary-container/20 p-2 rounded-lg">auto_awesome</span>
                            <span className="font-headline font-black text-sm uppercase text-ss-primary-container">Optimization</span>
                        </div>
                        <p className="text-sm font-bold leading-relaxed text-slate-300">
                            Project Alpha is hitting peak velocity between 10 AM and 1 PM. Consider moving the daily sync to 9 AM to clear roadblocks earlier.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
