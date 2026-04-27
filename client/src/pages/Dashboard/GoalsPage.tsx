import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Goal, Workspace } from '../../components/Kanban/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
    };
};

const statusMap: Record<string, { label: string, classes: string }> = {
    not_started: { label: 'Planning', classes: 'bg-tertiary-container text-on-tertiary-container' },
    in_progress: { label: 'In Progress', classes: 'bg-secondary-container text-on-secondary-container' },
    done: { label: 'Complete', classes: 'bg-gray-100 text-black' },
    on_hold: { label: 'Review', classes: 'bg-primary-container text-on-primary-container' },
};

export const GoalsPage = () => {
    const navigate = useNavigate();
    const { workspaceId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const [goals, setGoals] = useState<(Goal & { user?: any })[]>([]);
    const [workspace, setWorkspace] = useState<Workspace | null>(null);
    const [loading, setLoading] = useState(true);
    const [showNewGoal, setShowNewGoal] = useState(false);
    const [newGoalTitle, setNewGoalTitle] = useState('');
    const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
    const [editGoalTitle, setEditGoalTitle] = useState('');
    const [activities, setActivities] = useState<any[]>([]);

    useEffect(() => {
        if (searchParams.get('new') === 'true') {
            setShowNewGoal(true);
            searchParams.delete('new');
            setSearchParams(searchParams, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    useEffect(() => {
        loadData();
    }, [workspaceId]);

    const loadData = async () => {
        try {
            setLoading(true);
            let wsId = workspaceId ? Number(workspaceId) : null;

            if (!wsId) {
                const wsRes = await fetch(`${API_URL}/api/workspaces`, { headers: getAuthHeaders() });
                if (wsRes.status === 401) {
                    console.log("Not authenticated, redirecting to login");
                    navigate('/login');
                    return;
                }
                
                const workspaces = await wsRes.json();
                if (Array.isArray(workspaces) && workspaces.length > 0) {
                    wsId = workspaces[0].id;
                    setWorkspace(workspaces[0]);
                } else if (Array.isArray(workspaces)) {
                    const createRes = await fetch(`${API_URL}/api/workspaces`, {
                        method: 'POST',
                        headers: getAuthHeaders(),
                        body: JSON.stringify({ name: 'My Workspace', type: 'personal' }),
                    });
                    if (!createRes.ok) {
                        const err = await createRes.json();
                        throw new Error(err.error || "Failed to create workspace");
                    }
                    const newWs = await createRes.json();
                    wsId = newWs.id;
                    setWorkspace(newWs);
                } else {
                    throw new Error(workspaces.error || "Invalid response from /api/workspaces");
                }
            }

            if (wsId) {
                const goalsRes = await fetch(`${API_URL}/api/workspaces/${wsId}/goals`, { headers: getAuthHeaders() });
                if (!goalsRes.ok) {
                    const err = await goalsRes.json();
                    throw new Error(err.error || "Failed to load projects");
                }
                const goalsData = await goalsRes.json();
                setGoals(goalsData);

                // Fetch activities
                try {
                    const activitiesRes = await fetch(`${API_URL}/api/workspaces/${wsId}/activities?limit=5`, { headers: getAuthHeaders() });
                    if (activitiesRes.ok) {
                        setActivities(await activitiesRes.json());
                    }
                } catch (actErr) {
                    console.error("Failed to load activities", actErr);
                }
            }
        } catch (err: any) {
            console.error('Failed to load goals:', err);
            alert(`Error loading data: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateGoal = async () => {
        if (!newGoalTitle.trim()) return;
        try {
            const wsId = workspace?.id || workspaceId;
            if (!wsId) {
                alert("No workspace found to create a project.");
                return;
            }

            const req = await fetch(`${API_URL}/api/workspaces/${wsId}/goals`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ title: newGoalTitle.trim() }),
            });

            if (!req.ok) {
                const data = await req.json();
                alert(`Error creating project: ${data.error || req.statusText}`);
                return;
            }

            setNewGoalTitle('');
            setShowNewGoal(false);
            loadData();
        } catch (err) {
            console.error('Failed to create goal:', err);
            alert("Network error: Failed to create project");
        }
    };

    const handleUpdateGoal = async (goalId: number) => {
        if (!editGoalTitle.trim()) return;
        try {
            await fetch(`${API_URL}/api/goals/${goalId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ title: editGoalTitle.trim() }),
            });
            setEditingGoalId(null);
            setEditGoalTitle('');
            loadData();
        } catch (err) {
            console.error('Failed to update goal:', err);
        }
    };

    const startEditing = (e: React.MouseEvent, goal: Goal) => {
        e.stopPropagation();
        setEditingGoalId(goal.id);
        setEditGoalTitle(goal.title);
    };

    const handleDeleteGoal = async (goalId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm('Delete this project and all its tasks?')) return;
        try {
            await fetch(`${API_URL}/api/goals/${goalId}`, { method: 'DELETE', headers: getAuthHeaders() });
            loadData();
        } catch (err) {
            console.error('Failed to delete goal:', err);
        }
    };

    const handleArchiveGoal = async (goalId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await fetch(`${API_URL}/api/goals/${goalId}/archive`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ archived: true }),
            });
            loadData();
        } catch (err) {
            console.error('Failed to archive goal:', err);
        }
    };

    const formatDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return 'No Date';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getHealthBadge = (health: string = 'stable') => {
        switch(health) {
            case 'at_risk':
                return { color: 'bg-yellow-400', label: 'At Risk' };
            case 'delayed':
                return { color: 'bg-red-500', label: 'Delayed' };
            default:
                return { color: 'bg-green-500', label: 'Stable' };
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
        <div className="p-2 lg:p-4 max-w-7xl mx-auto w-full">
            <div className="mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <nav className="flex gap-2 mb-4">
                        <span className="bg-ss-tertiary-container text-ss-on-tertiary-container text-[10px] font-black uppercase px-2 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Workspace</span>
                        <span className="text-[10px] font-black uppercase px-2 py-1 text-black/40">/</span>
                        <span className="text-[10px] font-black uppercase px-2 py-1 text-black">{workspace?.name || 'Active Projects'}</span>
                    </nav>
                    <h2 className="text-4xl md:text-5xl font-headline font-black tracking-tighter text-black italic">
                        The Project Board
                    </h2>
                </div>
                <div className="flex gap-4">
                    {showNewGoal ? (
                        <div className="flex bg-white border-2 border-black rounded-xl p-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <input
                                autoFocus
                                value={newGoalTitle}
                                onChange={(e) => setNewGoalTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCreateGoal()}
                                placeholder="Project Name..."
                                className="border-none focus:ring-0 bg-transparent font-bold text-sm px-4"
                            />
                            <button onClick={handleCreateGoal} className="bg-ss-primary text-white font-bold px-4 py-2 rounded-lg border-2 border-black">Save</button>
                            <button onClick={() => setShowNewGoal(false)} className="px-3 hover:bg-gray-100 rounded-lg ml-1 font-bold">X</button>
                        </div>
                    ) : (
                        <button onClick={() => setShowNewGoal(true)} className="flex items-center gap-2 px-6 py-3 bg-ss-primary text-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-headline font-extrabold text-sm uppercase tracking-wider transition-all">
                            <span className="material-symbols-outlined font-bold">add</span> New Project
                        </button>
                    )}
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl overflow-hidden overflow-x-auto w-full">
                {goals.length === 0 ? (
                     <div className="text-center py-24 bg-ss-surface-container-low">
                        <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">rocket_launch</span>
                        <h3 className="text-2xl font-headline font-black text-black">No projects yet</h3>
                        <p className="text-slate-500 font-bold mt-2">Create your first project to blast off.</p>
                     </div>
                ) : (
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-ss-surface-container-high border-b-2 border-black">
                                <th className="px-6 py-4 font-headline font-extrabold uppercase tracking-tight text-sm">Project Name</th>
                                <th className="px-6 py-4 font-headline font-extrabold uppercase tracking-tight text-sm">Status</th>
                                <th className="px-6 py-4 font-headline font-extrabold uppercase tracking-tight text-sm">Lead</th>
                                <th className="px-6 py-4 font-headline font-extrabold uppercase tracking-tight text-sm">Due Date</th>
                                <th className="px-6 py-4 font-headline font-extrabold uppercase tracking-tight text-sm">Health</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-black/10">
                            {goals.map((goal, idx) => {
                                const statusInfo = statusMap[goal.status] || statusMap.not_started;
                                const healthInfo = getHealthBadge((goal as any).health);
                                const icons = ['rocket_launch', 'campaign', 'shopping_cart', 'terminal'];
                                const bgColors = ['bg-ss-primary-container', 'bg-ss-tertiary-container', 'bg-ss-secondary-container', 'bg-ss-surface-variant'];
                                const iconClasses = ['text-ss-on-primary-container', 'text-ss-on-tertiary-container', 'text-ss-on-secondary-container', 'text-ss-on-surface'];
                                
                                return (
                                    <tr key={goal.id} onClick={() => navigate(`/dashboard/goals/${goal.id}`)} className="hover:bg-ss-surface-container-low transition-colors group cursor-pointer">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 ${bgColors[idx % bgColors.length]} border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-lg flex items-center justify-center shrink-0`}>
                                                    <span className={`material-symbols-outlined ${iconClasses[idx % iconClasses.length]}`} style={{fontVariationSettings: "'FILL' 1"}}>{icons[idx % icons.length]}</span>
                                                </div>
                                                {editingGoalId === goal.id ? (
                                                    <input 
                                                        autoFocus
                                                        value={editGoalTitle}
                                                        onChange={(e) => setEditGoalTitle(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') handleUpdateGoal(goal.id);
                                                            if (e.key === 'Escape') setEditingGoalId(null);
                                                        }}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="border-2 border-black px-2 py-1 rounded bg-white w-full font-headline font-extrabold text-lg"
                                                    />
                                                ) : (
                                                    <span className="font-headline font-extrabold text-lg group-hover:text-ss-primary transition-colors line-clamp-1">{goal.title}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`${statusInfo.classes} font-black text-[10px] uppercase px-3 py-1.5 rounded-full border-2 border-black whitespace-nowrap`}>
                                                {statusInfo.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full border-2 border-black bg-black text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                                                    {(goal as any).ownerName ? (goal as any).ownerName.substring(0, 2) : 'ME'}
                                                </div>
                                                <span className="font-bold text-sm whitespace-nowrap hidden sm:block">{(goal as any).ownerName || 'Active User'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 font-bold text-sm text-black/60 whitespace-nowrap">{formatDate(goal.dueDate)}</td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-3 h-3 ${healthInfo.color} rounded-full border-2 border-black shrink-0`}></div>
                                                <span className="font-bold text-xs uppercase whitespace-nowrap hidden lg:block">{healthInfo.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-right space-x-2">
                                            {editingGoalId === goal.id ? (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleUpdateGoal(goal.id); }} 
                                                    className="material-symbols-outlined text-green-600 hover:text-green-800 transition-colors bg-white hover:bg-green-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                                                >
                                                    check_circle
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={(e) => startEditing(e, goal)} 
                                                    className="material-symbols-outlined text-black/20 hover:text-blue-600 transition-colors bg-white hover:bg-blue-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100"
                                                >
                                                    edit
                                                </button>
                                            )}
                                            <button 
                                                onClick={(e) => handleArchiveGoal(goal.id, e)}
                                                title="Archive project"
                                                className="material-symbols-outlined text-black/20 hover:text-amber-600 transition-colors bg-white hover:bg-amber-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100"
                                            >
                                                archive
                                            </button>
                                            <button 
                                                onClick={(e) => handleDeleteGoal(goal.id, e)} 
                                                title="Delete project"
                                                className="material-symbols-outlined text-black/20 hover:text-red-600 transition-colors bg-white hover:bg-red-50 p-2 rounded-full border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100"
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
            <div className="mt-8 flex flex-col xl:flex-row gap-8 w-full">
                <div className="flex-1 bg-ss-surface-container-low border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl p-6 lg:p-8 relative overflow-hidden">
                    <div className="grainy absolute inset-0 opacity-10 pointer-events-none"></div>
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-headline font-black tracking-tight uppercase italic mb-2">Workspace Velocity</h3>
                                <p className="text-sm font-bold text-black/60">Performance over the last 30 days</p>
                            </div>
                            <span className="bg-ss-primary text-white text-[10px] font-black uppercase px-3 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hidden sm:block">Live Data</span>
                        </div>
                        
                        {/* Mock Graph Representation to maintain Neo-Pop visual */}
                        <div className="h-48 flex items-end gap-2 lg:gap-3 px-2 lg:px-4">
                            {[40, 70, 55, 90, 65, 80, 45, 95].map((h, i) => (
                                <div key={i} className={`flex-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${i % 3 === 0 ? 'bg-ss-secondary' : i % 3 === 1 ? 'bg-ss-primary' : 'bg-ss-tertiary'}`} style={{ height: `${h}%` }}></div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="w-full xl:w-80 flex flex-col gap-6 lg:gap-8 shrink-0">
                    <div className="bg-ss-primary border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl p-6 text-white relative overflow-hidden group">
                        <div className="relative z-10">
                            <span className="material-symbols-outlined text-4xl mb-4" style={{fontVariationSettings: "'FILL' 1"}}>bolt</span>
                            <h4 className="text-xl font-headline font-black uppercase tracking-tight mb-1">Upgrade Pro</h4>
                            <p className="text-xs font-bold opacity-80 mb-6">Unlock unlimited boards and advanced reporting.</p>
                            <button className="w-full bg-white text-ss-primary border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] py-3 rounded-xl font-black text-xs uppercase tracking-widest group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all">Get Unlimited</button>
                        </div>
                        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-ss-on-primary-container/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
                    </div>
                    
                    <div className="bg-[#f0eab4] border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl p-6 flex-1 max-h-64 overflow-y-auto">
                        <h4 className="font-headline font-black uppercase tracking-tight text-black italic">Recent Activity</h4>
                        <div className="mt-4 space-y-4">
                            {activities.length > 0 ? activities.map((act, idx) => {
                                const colors = ['bg-ss-primary', 'bg-ss-secondary', 'bg-ss-tertiary'];
                                const dotColor = colors[idx % colors.length];
                                
                                // Format action e.g., 'created' -> 'created a goal'
                                let actionText = act.action;
                                let metadataTitle = act.metadata?.title || `a ${act.entityType}`;
                                
                                return (
                                    <div key={act.id} className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${dotColor} border border-black shrink-0`}></div>
                                        <p className="text-[10px] sm:text-xs font-bold leading-tight">
                                            {act.user?.name || 'Unknown User'} {actionText} <span className="underline italic">{metadataTitle}</span>
                                        </p>
                                    </div>
                                );
                            }) : (
                                <p className="text-xs font-bold opacity-50 italic">No recent activity.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
