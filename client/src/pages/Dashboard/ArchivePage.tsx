import { getAPIUrl, getAuthHeaders } from '../../services/apiService';
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Project, Workspace } from '../../components/Kanban/types';

const API_URL = getAPIUrl();

export const ArchivePage = () => {
    const navigate = useNavigate();
    const { workspaceId } = useParams();
    const [archivedProjects, setArchivedProjects] = useState<Project[]>([]);
    const [workspace, setWorkspace] = useState<Workspace | null>(null);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async (signal?: AbortSignal) => {
        if (localStorage.getItem('token') === 'bypass-demo-token') {
            setArchivedProjects([]);
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            let wsId = workspaceId ? Number(workspaceId) : null;

            if (!wsId) {
                const wsRes = await fetch(`${API_URL}/api/workspaces`, { headers: getAuthHeaders(), signal });
                if (wsRes.status === 401) {
                    navigate('/login');
                    return;
                }
                const workspaces = await wsRes.json();
                if (Array.isArray(workspaces) && workspaces.length > 0) {
                    wsId = workspaces[0].id;
                    setWorkspace(workspaces[0]);
                }
            }

            if (wsId) {
                const res = await fetch(`${API_URL}/api/workspaces/${wsId}/projects/archived`, { headers: getAuthHeaders(), signal });
                if (res.ok) {
                    setArchivedProjects(await res.json());
                }
            }
        } catch (err: any) {
            if (err.name === 'AbortError') return;
            console.error('Failed to load archived projects:', err);
        } finally {
            if (!signal || !signal.aborted) {
                setLoading(false);
            }
        }
    }, [workspaceId, navigate]);

    useEffect(() => {
        const controller = new AbortController();
        loadData(controller.signal);
        return () => controller.abort(); // fixed: abort cleanup
    }, [loadData]);

    const handleUnarchive = async (projectId: string) => {
        try {
            await fetch(`${API_URL}/api/projects/${projectId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ isArchived: false }),
            });
            loadData();
        } catch (err) {
            console.error('Failed to unarchive project:', err);
        }
    };

    const handleDelete = async (projectId: string) => {
        if (!window.confirm('Permanently delete this project and all its tasks? This cannot be undone.')) return;
        try {
            await fetch(`${API_URL}/api/projects/${projectId}`, { method: 'DELETE', headers: getAuthHeaders() });
            loadData();
        } catch (err) {
            console.error('Failed to delete project:', err);
        }
    };

    const formatDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return 'Unknown';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="w-full max-w-7xl mx-auto p-6 lg:p-10">
            {/* Header */}
            <div className="flex items-center gap-4 mb-10">
                <div className="w-14 h-14 bg-[#f0eab4] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-xl flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl" style={{fontVariationSettings: "'FILL' 1"}}>inventory_2</span>
                </div>
                <div>
                    <h1 className="text-3xl lg:text-4xl font-headline font-black uppercase tracking-tight italic">Archive</h1>
                    <p className="text-sm font-bold text-black/60 mt-1">
                        {archivedProjects.length} archived project{archivedProjects.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : archivedProjects.length === 0 ? (
                <div className="bg-ss-surface-container-low border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl p-12 text-center relative overflow-hidden">
                    <div className="grainy absolute inset-0 opacity-10 pointer-events-none"></div>
                    <div className="relative z-10">
                        <span className="material-symbols-outlined text-6xl text-black/20 mb-4 block" style={{fontVariationSettings: "'FILL' 1"}}>inventory_2</span>
                        <h3 className="text-xl font-headline font-black uppercase tracking-tight italic text-black/40 mb-2">Nothing archived yet</h3>
                        <p className="text-sm font-bold text-black/30">Archived projects will appear here. You can restore them anytime.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {archivedProjects.map((project) => (
                        <div
                            key={project.id}
                            className="bg-ss-surface-container-low border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-xl p-5 flex items-center gap-4 group hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all"
                        >
                            {/* Icon */}
                            <div className="w-10 h-10 bg-black/10 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-lg flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-black/40" style={{fontVariationSettings: "'FILL' 1"}}>folder</span>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-headline font-extrabold text-lg text-black/60 line-clamp-1">{project.title}</h3>
                                <p className="text-xs font-bold text-black/30 mt-0.5">
                                    Archived {formatDate((project as any).updatedAt)}
                                </p>
                            </div>

                            {/* Status */}
                            <span className="bg-black/10 text-black/50 font-black text-[10px] uppercase px-3 py-1.5 rounded-full border-2 border-black/20 whitespace-nowrap hidden sm:block">
                                Archived
                            </span>

                            {/* Actions */}
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleUnarchive(project.id)}
                                    title="Restore project"
                                    className="material-symbols-outlined text-black/30 hover:text-green-600 transition-colors bg-white hover:bg-green-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                                >
                                    unarchive
                                </button>
                                <button
                                    onClick={() => handleDelete(project.id)}
                                    title="Delete permanently"
                                    className="material-symbols-outlined text-black/30 hover:text-red-600 transition-colors bg-white hover:bg-red-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                                >
                                    delete_forever
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
