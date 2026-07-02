import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ProjectModal } from '../../components/ProjectModal';
import { useProjectService } from '../../services/ProjectService';
import type { Project } from '../../components/Kanban/types';

const statusMap: Record<string, { label: string, classes: string }> = {
    not_started: { label: 'Planning', classes: 'bg-tertiary-container text-on-tertiary-container' },
    in_progress: { label: 'In Progress', classes: 'bg-secondary-container text-on-secondary-container' },
    done: { label: 'Complete', classes: 'bg-gray-100 text-black' },
    on_hold: { label: 'Review', classes: 'bg-primary-container text-on-primary-container' },
};

export const ProjectsPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    
    const { projects, loading, loadData, currentWorkspace, activities, saveProject, deleteProject, archiveProject } = useProjectService();

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create'|'edit'>('create');
    const [modalData, setModalData] = useState<Project | null>(null);

    useEffect(() => {
        if (!currentWorkspace && !loading) {
            loadData();
        }
    }, [currentWorkspace, loading, loadData]);

    useEffect(() => {
        if (searchParams.get('new') === 'true') {
            setModalMode('create');
            setModalData(null);
            setModalOpen(true);
            searchParams.delete('new');
            setSearchParams(searchParams, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    const handleSaveProject = async (projectData: Partial<Project>) => {
        try {
            if (modalMode === 'create') {
                const newProject = await saveProject({
                    ...projectData,
                    title: projectData.title || 'Untitled Project',
                    description: projectData.description || '',
                });
                setModalOpen(false);
                navigate(`/dashboard/projects/${newProject.id}`);
            } else if (modalMode === 'edit' && modalData) {
                await saveProject({
                    ...projectData,
                    title: projectData.title || modalData.title,
                    description: projectData.description || modalData.description,
                }, modalData.id);
                setModalOpen(false);
            }
        } catch (err: any) {
            console.error('Failed to save project:', err);
            alert(err.message || "Network error: Failed to save project details.");
        }
    };

    const openCreateModal = () => {
        setModalMode('create');
        setModalData(null);
        setModalOpen(true);
    };

    const openEditModal = (e: React.MouseEvent, project: Project) => {
        e.stopPropagation();
        setModalMode('edit');
        setModalData(project);
        setModalOpen(true);
    };

    const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm('Delete this project and all its tasks?')) return;
        try {
            await deleteProject(projectId);
        } catch (err) {
            console.error('Failed to delete project:', err);
        }
    };

    const handleArchiveProject = async (projectId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await archiveProject(projectId);
        } catch (err) {
            console.error('Failed to archive project:', err);
        }
    };

    const formatDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return 'No Date';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getHealthBadge = (health: string = 'stable') => {
        switch(health) {
            case 'at_risk': return { color: 'bg-yellow-400', label: 'At Risk' };
            case 'delayed': return { color: 'bg-red-500', label: 'Delayed' };
            default: return { color: 'bg-green-500', label: 'Stable' };
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full w-full min-h-[500px]">
                <div className="w-16 h-16 border-8 border-black border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto w-full space-y-6">
            {/* Embedded animation styles */}
            <style>{`
                @keyframes rowSlideIn {
                    0% { opacity: 0; transform: translateY(8px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .project-row {
                    animation: rowSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                    opacity: 0;
                }
            `}</style>
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <nav className="flex gap-2 mb-3">
                        <span className="bg-ss-tertiary-container text-ss-on-tertiary-container text-[10px] font-black uppercase px-2 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Workspace</span>
                        <span className="text-[10px] font-black uppercase px-2 py-1 text-black/40">/</span>
                        <span className="text-[10px] font-black uppercase px-2 py-1 text-black">Active Projects</span>
                    </nav>
                    <h2 className="text-4xl md:text-5xl font-headline font-black tracking-tighter text-black italic">
                        The Project Board
                    </h2>
                </div>
                
                <button onClick={openCreateModal} className="flex items-center gap-2 px-6 py-3 bg-[#b42c76] text-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-headline font-extrabold text-sm uppercase tracking-wider transition-all">
                    <span className="material-symbols-outlined font-bold">add</span> New Project
                </button>
            </div>

            {/* Table Container - Zoomed out density */}
            <div className="bg-white border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl overflow-hidden overflow-x-auto w-full">
                {projects.length === 0 ? (
                     <div className="text-center py-20 bg-ss-surface-container-low">
                        <span className="material-symbols-outlined text-5xl text-slate-300 mb-3 block">rocket_launch</span>
                        <h3 className="text-xl font-headline font-black text-black">No projects yet</h3>
                        <p className="text-slate-500 font-bold mt-1 text-sm">Create your first project to blast off.</p>
                     </div>
                ) : (
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-slate-50 border-b-2 border-black">
                                <th className="px-5 py-3 font-headline font-extrabold uppercase tracking-tight text-[11px] text-slate-500">Project Name</th>
                                <th className="px-5 py-3 font-headline font-extrabold uppercase tracking-tight text-[11px] text-slate-500">Status</th>
                                <th className="px-5 py-3 font-headline font-extrabold uppercase tracking-tight text-[11px] text-slate-500">Lead</th>
                                <th className="px-5 py-3 font-headline font-extrabold uppercase tracking-tight text-[11px] text-slate-500">Due Date</th>
                                <th className="px-5 py-3 font-headline font-extrabold uppercase tracking-tight text-[11px] text-slate-500">Health</th>
                                <th className="px-5 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y border-black/10">
                            {projects.map((project, idx) => {
                                const statusInfo = statusMap[project.status] || statusMap.not_started;
                                const healthInfo = getHealthBadge(project.health);
                                const icons = ['rocket_launch', 'campaign', 'shopping_cart', 'terminal'];
                                const bgColors = ['bg-[#b42c76]/20', 'bg-emerald-100', 'bg-amber-100', 'bg-purple-100'];
                                const iconClasses = ['text-[#b42c76]', 'text-emerald-700', 'text-amber-700', 'text-purple-700'];
                                const customIcon = project.icon || icons[idx % icons.length];
                                
                                return (
                                    <tr 
                                        key={project.id} 
                                        onClick={() => navigate(`/dashboard/projects/${project.id}`)} 
                                        className="hover:bg-slate-50 transition-colors group cursor-pointer project-row"
                                        style={{ animationDelay: `${idx * 45}ms` }}
                                    >
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 ${bgColors[idx % bgColors.length]} border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] rounded-md flex items-center justify-center shrink-0`}>
                                                    <span className={`material-symbols-outlined text-[16px] ${iconClasses[idx % iconClasses.length]}`} style={{fontVariationSettings: "'FILL' 1"}}>{customIcon}</span>
                                                </div>
                                                <div>
                                                  <span className="font-headline font-extrabold text-base group-hover:text-[#b42c76] transition-colors line-clamp-1 block">{project.title}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className={`${statusInfo.classes} font-black text-[9px] uppercase px-2 py-1 rounded border border-black whitespace-nowrap`}>
                                                {statusInfo.label}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full border border-black bg-black text-white flex items-center justify-center font-bold text-[10px] uppercase shrink-0">
                                                    ME
                                                </div>
                                                <span className="font-bold text-xs whitespace-nowrap hidden md:block">Active User</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 font-bold text-xs text-black/60 whitespace-nowrap">{formatDate(new Date(project.updatedAt).toISOString())}</td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 ${healthInfo.color} rounded-full border border-black shrink-0`}></div>
                                                <span className="font-bold text-[10px] uppercase whitespace-nowrap hidden lg:block">{healthInfo.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-right space-x-1">
                                            <button 
                                                onClick={(e) => openEditModal(e, project)} 
                                                className="material-symbols-outlined text-base text-black/40 hover:text-blue-600 transition-colors bg-transparent hover:bg-blue-50 p-1.5 rounded border border-transparent hover:border-black hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100 inline-flex"
                                                title="Edit"
                                            >
                                                edit
                                            </button>
                                            <button 
                                                onClick={(e) => handleArchiveProject(project.id, e)}
                                                className="material-symbols-outlined text-base text-black/40 hover:text-amber-600 transition-colors bg-transparent hover:bg-amber-50 p-1.5 rounded border border-transparent hover:border-black hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100 inline-flex"
                                                title="Archive"
                                            >
                                                archive
                                            </button>
                                            <button 
                                                onClick={(e) => handleDeleteProject(project.id, e)} 
                                                className="material-symbols-outlined text-base text-black/40 hover:text-red-600 transition-colors bg-transparent hover:bg-red-50 p-1.5 rounded border border-transparent hover:border-black hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100 inline-flex"
                                                title="Delete"
                                            >
                                                delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Dashboard Stats / Asymmetric Layout */}
            <div className="flex flex-col xl:flex-row gap-6 w-full">
                <div className="flex-1 bg-[#f9f9f9] border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl p-5 lg:p-6 relative overflow-hidden flex flex-col justify-between">
                    <div className="relative z-10 flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-headline font-black tracking-tight uppercase italic mb-1">Workspace Velocity</h3>
                            <p className="text-xs font-bold text-black/50">Performance over the last 30 days</p>
                        </div>
                        <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase px-2 py-0.5 border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hidden sm:block">Live</span>
                    </div>
                    
                    <div className="h-32 flex items-end gap-2 lg:gap-3 px-1 mt-auto z-10">
                        {[40, 70, 55, 90, 65, 80, 45, 95].map((h, i) => (
                            <div key={i} className={`flex-1 border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] rounded-t-sm ${i % 3 === 0 ? 'bg-amber-300' : i % 3 === 1 ? 'bg-[#b42c76]' : 'bg-blue-300'}`} style={{ height: `${h}%` }}></div>
                        ))}
                    </div>
                </div>

                <div className="w-full xl:w-[300px] flex flex-col gap-6 shrink-0">                    
                    <div className="bg-[#f0eab4] border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl p-5 flex-1 max-h-56 overflow-y-auto">
                        <h4 className="font-headline font-black uppercase tracking-tight text-black italic text-lg border-b-2 border-black/10 pb-2">Recent Activity</h4>
                        <div className="mt-3 space-y-3">
                            {activities.length > 0 ? activities.map((act, idx) => {
                                const colors = ['bg-[#b42c76]', 'bg-amber-400', 'bg-emerald-400'];
                                const dotColor = colors[idx % colors.length];
                                
                                return (
                                    <div key={act.id} className="flex items-start gap-2.5">
                                        <div className={`w-2 h-2 mt-1 rounded-full ${dotColor} border border-black shrink-0`}></div>
                                        <p className="text-[10px] font-bold leading-[1.4] text-slate-800">
                                            <span className="font-extrabold text-black">{act.user?.name || 'User'}</span> {act.action} <span className="underline italic opacity-80">{act.metadata?.title || `a ${act.entityType}`}</span>
                                        </p>
                                    </div>
                                );
                            }) : (
                                <p className="text-[10px] font-bold opacity-50 italic">No recent activity.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <ProjectModal 
                isOpen={modalOpen}
                mode={modalMode}
                initialData={modalData}
                onClose={() => setModalOpen(false)}
                onSave={handleSaveProject}
            />
        </div>
    );
};
