import { getUrgentTasks } from '../../services/apiService';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Project } from '../../components/Kanban/types';
import { useProjectService } from '../../services/ProjectService';

export const DashboardHub = () => {
    const navigate = useNavigate();
    const { projects, activities, loading, loadData, currentWorkspace } = useProjectService();
    const [isReady, setIsReady] = useState(false);
    const [urgentTasks, setUrgentTasks] = useState<any[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const loadDashboardData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            await loadData(undefined, controller.signal);
        };

        loadDashboardData();
        return () => controller.abort(); // fixed: abort cleanup
    }, [navigate, loadData]);

    useEffect(() => {
        if (!loading) {
            const timer = setTimeout(() => setIsReady(true), 200);
            return () => clearTimeout(timer);
        } else {
            setIsReady(false);
        }
    }, [loading]);

    useEffect(() => {
        // Load urgent tasks from local store (offline-first via apiService)
        const fetchTasks = async () => {
            setLoadingTasks(true);
            try {
                const tasks = await getUrgentTasks();
                setUrgentTasks(tasks);
            } catch (err) {
                console.error('Failed fetching urgent tasks', err);
            } finally {
                setLoadingTasks(false);
            }
        };
        fetchTasks();
    }, [currentWorkspace]);

    return (
        <div className="max-w-7xl mx-auto w-full space-y-6 lg:space-y-10">
            {/* Intro Section */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-4">
                <div>
                    <h1 className={`text-4xl md:text-5xl font-headline font-black uppercase tracking-tighter italic text-black leading-none ${isReady ? 'animate-dash-flicker-1' : 'opacity-10'}`}>
                        Command Center
                    </h1>
                    <p className="text-sm font-bold text-black/60 uppercase tracking-widest mt-2">Welcome back to SyncSpace.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => navigate('/dashboard/projects?new=true')} className="flex items-center gap-2 px-6 py-3 bg-ss-primary text-white border-neo-thick border-black rounded-neo-xl shadow-neo hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-neo-md font-headline font-extrabold text-sm uppercase tracking-wider transition-all">
                        <span className="material-symbols-outlined font-bold">add_box</span> New Project
                    </button>
                </div>
            </div>

            {/* Widget Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Velocity Widget */}
                <div className="bg-ss-tertiary-container border-neo-thick border-black rounded-neo shadow-neo-md relative overflow-hidden group p-5">
                    <div className="absolute top-2 right-2 opacity-20 group-hover:scale-150 transition-transform duration-500 pointer-events-none">
                        <span className="material-symbols-outlined text-8xl">speed</span>
                    </div>
                    <h3 className="font-headline font-black text-black uppercase tracking-widest text-xs mb-4">Team Velocity</h3>
                    <div className="text-5xl font-black font-headline tracking-tighter">84%</div>
                    <div className="flex items-center gap-2 mt-4 text-xs font-bold bg-white text-black border-neo border-black px-2 py-1 inline-flex rounded shadow-neo-sm">
                        <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
                        +12% vs last wk
                    </div>
                </div>

                {/* Active Projects */}
                <div className="bg-ss-secondary-container border-neo-thick border-black rounded-neo shadow-neo-md relative overflow-hidden group p-5">
                    <div className="absolute top-2 right-2 opacity-20 group-hover:scale-150 transition-transform duration-500 pointer-events-none">
                        <span className="material-symbols-outlined text-8xl">tactic</span>
                    </div>
                    <h3 className="font-headline font-black text-black uppercase tracking-widest text-xs mb-4">Active Projects</h3>
                    <div className="text-5xl font-black font-headline tracking-tighter">{projects.filter(g => g.status !== 'done').length}</div>
                    <div className="mt-4 text-xs font-bold bg-white text-black border-neo border-black px-2 py-1 inline-flex rounded shadow-neo-sm">
                        {projects.filter(g => g.status === 'done').length} Completed
                    </div>
                </div>

                {/* High Priority Tasks */}
                <div className="bg-ss-error-container text-white border-neo-thick border-black rounded-neo shadow-neo-md relative overflow-hidden group p-5">
                    <div className="absolute top-2 right-2 opacity-20 group-hover:scale-150 transition-transform duration-500 pointer-events-none">
                        <span className="material-symbols-outlined text-8xl">warning</span>
                    </div>
                    <h3 className="font-headline font-black text-white uppercase tracking-widest text-xs mb-4">Urgent Tasks</h3>
                    <div className="text-5xl font-black font-headline tracking-tighter">{projects.filter(g => g.priority === 'urgent' && g.status !== 'done').length}</div>
                    <div className="flex items-center gap-2 mt-4 text-xs font-bold bg-black text-ss-error-container border-neo border-black px-2 py-1 inline-flex rounded shadow-neo-sm">
                        Requires attention
                    </div>
                </div>

                {/* Storage / Resources */}
                <div className="bg-ss-primary-container border-neo-thick border-black rounded-neo shadow-neo-md relative overflow-hidden group p-5">
                    <div className="absolute top-2 right-2 opacity-20 group-hover:scale-150 transition-transform duration-500 pointer-events-none">
                        <span className="material-symbols-outlined text-8xl">cloud</span>
                    </div>
                    <h3 className="font-headline font-black text-black uppercase tracking-widest text-xs mb-4">Drive Usage</h3>
                    <div className="text-5xl font-black font-headline tracking-tighter">45<span className="text-2xl">GB</span></div>
                    <div className="w-full bg-white border-neo border-black h-3 mt-4 rounded-full shadow-[inset_1px_1px_0px_rgba(0,0,0,0.3)] overflow-hidden">
                       <div className="h-full bg-black w-[45%]"></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-10">
                {/* Main Content Area - Recent Projects */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="flex items-center justify-between border-b-neo-thick border-black pb-4">
                        <h2 className={`text-2xl font-headline font-black uppercase tracking-tight italic ${isReady ? 'animate-dash-flicker-2' : 'opacity-10'}`}>Active Missions</h2>
                        <button onClick={() => navigate('/dashboard/projects')} className="text-sm font-bold uppercase tracking-widest text-black hover:text-ss-primary transition-colors flex items-center gap-1">
                            View All <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {loading ? (
                            <div className="col-span-2 text-center py-12"><div className="animate-spin w-8 h-8 border-neo-thick border-black border-t-ss-primary rounded-full mx-auto"></div></div>
                        ) : projects.slice(0, 4).map((project, idx) => {
                            const bgColors = ['bg-ss-primary/10', 'bg-ss-secondary/20', 'bg-ss-tertiary-container', 'bg-ss-surface-variant'];
                            const colorClass = bgColors[idx % bgColors.length];
                            
                            return (
                                <div key={project.id} onClick={() => navigate(`/dashboard/projects/${project.id}`)} className={`bg-white border-neo-thick border-black rounded-neo shadow-neo-md hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-neo-lg transition-all cursor-pointer flex flex-col group p-5`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`w-12 h-12 rounded-lg border-neo border-black flex items-center justify-center ${colorClass}`}>
                                            <span className="material-symbols-outlined text-black font-bold">tactic</span>
                                        </div>
                                        <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-widest border-neo border-black rounded ${project.status === 'done' ? 'bg-ss-secondary-container text-black' : project.status === 'in_progress' ? 'bg-ss-primary text-white' : 'bg-ss-surface-variant'}`}>
                                            {project.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <h3 className="font-headline font-black text-xl line-clamp-1 group-hover:text-ss-primary transition-colors">{project.title}</h3>
                                    <p className="text-xs font-bold text-slate-500 mt-2 flex-grow line-clamp-2">{project.description || 'No description provided.'}</p>
                                    
                                    <div className="mt-6 pt-4 border-t-neo border-black/10 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full border-neo border-black bg-black text-white flex items-center justify-center text-[9px] font-bold">
                                                {project.ownerName?.substring(0, 2) || 'ME'}
                                            </div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">{project.ownerName || 'You'}</span>
                                        </div>
                                        <span className="text-[10px] font-bold bg-ss-surface-container px-2 py-1 rounded inline-flex border border-black/10">
                                            <span className="material-symbols-outlined text-[12px] mr-1">calendar_today</span> 
                                            {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No date'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                        {projects.length === 0 && !loading && (
                            <div className="col-span-2 bg-ss-surface-container-low border-neo-thick border-black border-dashed rounded-neo p-10 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-ss-surface-container transition-colors" onClick={() => navigate('/dashboard/projects?new=true')}>
                                <span className="material-symbols-outlined text-4xl mb-2 opacity-50">add_circle</span>
                                <h3 className="font-headline font-black text-xl mb-1">No Projects Found</h3>
                                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Click to launch your first mission</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar - Activity & Tasks */}
                <div className="space-y-6">
                    <div className="bg-ss-inverse-surface text-white border-neo-thick border-ss-primary rounded-neo shadow-neo-pink p-6 grainy">
                        <div className="flex items-center justify-between mb-6">
                           <h2 className={`font-headline font-black uppercase text-xl text-ss-tertiary-container italic ${isReady ? 'animate-dash-flicker-3' : 'opacity-10'}`}>Live Pulse</h2>
                           <span className="material-symbols-outlined animate-pulse text-ss-error-container">sensors</span>
                        </div>
                        
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/20">
                            {activities.slice(0, 8).map((act, idx) => (
                                <div key={act.id} className="flex gap-3 text-sm">
                                    <div className={`w-2 h-2 mt-1.5 rounded-full border border-black shrink-0 ${idx % 2 === 0 ? 'bg-ss-secondary-container' : 'bg-ss-primary-container'}`}></div>
                                    <p className="leading-tight text-slate-300">
                                        <span className="font-bold text-white">{act.user?.name || 'User'}</span> {act.action} <span className="italic underline opacity-80">{act.metadata?.title || `a ${act.entityType}`}</span>
                                        <span className="block text-[10px] text-slate-500 mt-1 uppercase tracking-widest">Just now</span>
                                    </p>
                                </div>
                            ))}
                            {activities.length === 0 && (
                                <p className="text-xs font-bold text-slate-500 italic">All quiet on the network front.</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border-neo-thick border-black rounded-neo p-6 shadow-neo-md">
                        <h2 className={`font-headline font-black uppercase text-xl border-b-neo-thick border-black pb-2 mb-4 ${isReady ? 'animate-dash-flicker-slow' : 'opacity-10'}`}>Global Urgent Tasks</h2>
                        <div className="space-y-3">
                             {loadingTasks ? (
                                 <p className="text-xs font-bold text-slate-500 italic">Scanning priority protocols...</p>
                             ) : urgentTasks.length > 0 ? (
                                 urgentTasks.slice(0, 5).map(task => (
                                     <div key={task.id} onClick={() => navigate(`/dashboard/projects/${task.projectId}`)} className="flex items-start gap-3 p-3 bg-ss-surface-container border-neo border-black rounded-lg cursor-pointer hover:bg-ss-surface-container-low transition-colors group">
                                         <input 
                                             type="checkbox" 
                                             id={`task-check-${task.id}`}
                                             name={`taskCheck-${task.id}`}
                                             className="mt-1 border-neo border-black text-ss-primary focus:ring-0 rounded-sm cursor-pointer" 
                                             onClick={(e) => e.stopPropagation()}
                                         />
                                         <div>
                                             <h4 className="font-bold text-sm leading-tight group-hover:text-ss-primary transition-colors">{task.title}</h4>
                                             <span className={`text-[10px] font-bold uppercase ${task.priority === 'urgent' ? 'text-ss-error-container' : 'text-[#b42c76]'}`}>{task.priority} Priority • {task.projectTitle}</span>
                                         </div>
                                     </div>
                                 ))
                             ) : (
                                 <p className="text-xs font-bold text-slate-500 italic">No urgent tasks across active projects.</p>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
