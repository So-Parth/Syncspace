import { getWorkspaces as apiGetWorkspaces, getProjects as apiGetProjects, updateProject as apiUpdateProject, deleteProject as apiDeleteProject, getAuthHeaders, getAPIUrl } from '../../services/apiService';
import { getTasks as localGetTasks } from '../../services/store';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Project, Workspace } from '../../components/Kanban/types';

const API_URL = getAPIUrl();

// Healthy fallback pictures from the mockup
const fallbackAvatars = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDw992dSUch5ZTXE2p8ugRpAOFOcc4LTyc2oP7s1G8q_9OsOprIeQ6QpsFndkxwtTs5Y9ujj9A3c4OSwenvMI2QM1MaXO472CVm-KjgtKQCjAzMJSc0ossVihuvKD38yQFcQ7cHGre79G-P_9D-JeRDJm6pldm7obe2qS66-2AKRe_AjM4K2ko5-H3njNUlTeNB9PP__-mvHO8N27uC-mRoNn9XSiBiVOKTddz_kUo09HI42ghQHl9Bb4PuEsWfeHu_9gijSlocl5ct",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBo38WLKdVWDVe2QjZkML4imySgYaCURvvicIw3XuifnykKbE86eoiSdabTYQBCCAz30b_keBj1FyEupmhETsR4Mf9kL5we90kykpRtwVbWH_bp-1Y5ZqBCkd6iqTmX76QLe3teyV6qbYC0rMlIy5ukDQ2rdmHGmsUWyOpMy932lkXh6UZb2p7r4PoLonqhz0F-lFkS0kfX8LNcJMe31pCT17bGVJ9yafxRbdQ41Wj6Ia3tDqMaVB-wOStOPDtygn4na41V6wirROaG",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuACqXm52VuwxJN3UCiYvP1ABp6HS-ONH28ZZVoSmy_XjGmoVGfo-xwx3RtVDffq8iOgQtcPeblVvh2GP0H2oMq4kaPEnVusEYqMYUBVgNM84TCT7EyuGFyjbQICn0puxWGdu8_WTYJXqkOgIlxIgFBfIZsIMz9C0RR6_0y610GUEjeh-whGSfHC5pDd-uE8lP-ucAxK61mK5CHi8KK-1tMSoKWQI0tvIT0iX9WfMuFgVSxWc3OKimI4-iylzp9-RZuKonvfHSLYYIeL"
];

export const SettingsPage = () => {
  const navigate = useNavigate();

  // Root loaded states
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Focus configuration states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [health, setHealth] = useState('stable');
  const [accessProtocol, setAccessProtocol] = useState<'private' | 'team' | 'public'>('private');
  const [strictEncryption, setStrictEncryption] = useState(true);

  // Stats state
  const [totalTaskCount, setTotalTaskCount] = useState(0);

  // Invite states
  const [emailInvite, setEmailInvite] = useState('');
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('');
  const [inviting, setInviting] = useState(false);

  // Members list state
  const [members, setMembers] = useState<any[]>([]);

  // Page utility indicators
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Load projects for specific workspace (offline-first)
  const loadProjectsForWorkspace = async (wsId: number, signal?: AbortSignal) => {
    try {
      const projectsData = await apiGetProjects(wsId, signal);
      setProjects(projectsData as Project[]);
      if (projectsData.length > 0) {
        setSelectedProjectId(String(projectsData[0].id));
      } else {
        setSelectedProjectId(null);
        setLoading(false);
      }
    } catch (e: any) {
      if (e.name === 'AbortError') return;
      console.error(e);
      setLoading(false);
    }
  };

  // First cycle: Load workspaces (offline-first)
  useEffect(() => {
    const controller = new AbortController();
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const workspacesData = await apiGetWorkspaces(controller.signal);
        if (Array.isArray(workspacesData) && workspacesData.length > 0) {
          setWorkspaces(workspacesData as Workspace[]);
          const defaultWs = workspacesData[0] as Workspace;
          setActiveWorkspace(defaultWs);
          await loadProjectsForWorkspace(defaultWs.id, controller.signal);
        } else {
          setLoading(false);
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.error("Failed to load initial settings workspace data", err);
        setLoading(false);
      }
    };

    fetchInitialData();
    return () => controller.abort();
  }, [navigate]);

  // Whenever selected project id is altered: Load details, members, stats (offline-first)
  useEffect(() => {
    if (!selectedProjectId) return;

    const controller = new AbortController();
    const loadProjectSpecificDetails = async () => {
      try {
        setLoading(true);
        const activeProject = projects.find(p => String(p.id) === String(selectedProjectId));
        if (!activeProject) {
          setLoading(false);
          return;
        }

        setTitle(activeProject.title || '');
        setDescription(activeProject.description || '');
        setProgress((activeProject as any).progress || 0);
        setHealth((activeProject as any).health || 'stable');

        // Use local store for task count (instant, offline)
        const localTasks = localGetTasks(String(activeProject.id));
        setTotalTaskCount(localTasks.length);

        // Try to load real members from API, show empty list on failure
        try {
          if (activeWorkspace) {
            const membersRes = await fetch(`${API_URL}/api/workspaces/${activeWorkspace.id}/members`, { headers: getAuthHeaders(), signal: controller.signal });
            if (membersRes.ok) setMembers(await membersRes.json());
          }
        } catch { /* offline — members panel stays empty */ }

        setLoading(false);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.error(err);
        setLoading(false);
      }
    };

    loadProjectSpecificDetails();
    return () => controller.abort();
  }, [selectedProjectId, projects, activeWorkspace]);

  // Show a message/toast helper
  const triggerToast = (text: string, type: 'success' | 'error') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // DISCARD CHANGES
  const handleDiscardChanges = () => {
    if (!selectedProjectId) return;
    const activeProject = projects.find(p => String(p.id) === String(selectedProjectId));
    if (activeProject) {
      setTitle(activeProject.title || '');
      setDescription(activeProject.description || '');
      setProgress((activeProject as any).progress || 0);
      setHealth((activeProject as any).health || 'stable');
      triggerToast("Changes discarded successfully", "success");
    }
  };

  // SAVE CONFIGURATION - offline-first via apiService fallback
  const handleSaveConfiguration = async () => {
    if (!selectedProjectId) return;
    try {
      setSaving(true);
      const updatedProject = await apiUpdateProject(selectedProjectId, { title, description, progress, health });
      setProjects(prev => prev.map(p => String(p.id) === String(selectedProjectId) ? { ...p, ...updatedProject } : p));
      triggerToast("Configuration saved successfully", "success");
    } catch (e: any) {
      console.error(e);
      triggerToast(e.message || "Failed to save board settings", "error");
    } finally {
      setSaving(false);
    }
  };

  // Generate invite token
  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInvite || !activeWorkspace) return;

    try {
      setInviting(true);
      const res = await fetch(`${API_URL}/api/workspaces/${activeWorkspace.id}/invites`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          role: 'editor',
          expiresInHours: 24,
          maxUses: 10
        })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedInviteUrl(data.inviteUrl || '');
        triggerToast(`Invite generated for ${emailInvite}!`, "success");
        setEmailInvite('');
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to create invitation link");
      }
    } catch (e: any) {
      console.error(e);
      triggerToast(e.message || "Admin access required or request failed", "error");
    } finally {
      setInviting(false);
    }
  };

  // DANGEROUS CHECKS
  const handleExportBoard = () => {
    if (!selectedProjectId) return;
    const activeProject = projects.find(p => String(p.id) === String(selectedProjectId));
    if (!activeProject) return;

    // Export payload including layout
    const exportPayload = {
      project: activeProject,
      exportedAt: new Date().toISOString(),
      totalTaskCount: totalTaskCount,
      environment: "SyncSpace Creative Cloud"
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${title.toLowerCase().replace(/\s+/g, '-')}-settings-dump.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast("Project configuration exported successfully!", "success");
  };

  const handleArchiveProject = async () => {
    if (!selectedProjectId) return;
    if (!window.confirm("Archive this project? It will be safely moved from active workspace lists.")) return;
    try {
      await apiUpdateProject(selectedProjectId, { isArchived: true });
      triggerToast("Project archived successfully!", "success");
      if (activeWorkspace) await loadProjectsForWorkspace(activeWorkspace.id);
    } catch (e: any) {
      triggerToast(e.message, "error");
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProjectId) return;
    if (!window.confirm("CRITICAL WARNING: Are you absolutely sure you want to permanently delete this project? All lists, boards, and tasks will be forever lost!")) return;
    try {
      await apiDeleteProject(selectedProjectId);
      triggerToast("Project successfully purged!", "success");
      if (activeWorkspace) await loadProjectsForWorkspace(activeWorkspace.id);
    } catch (e: any) {
      triggerToast(e.message, "error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] w-full">
        <div className="w-16 h-16 border-8 border-black border-t-ss-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  // Fallback when workspace doesn't have any boards
  if (projects.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-6">
        <span className="material-symbols-outlined text-7xl text-ss-primary animate-pulse" style={{fontVariationSettings: "'FILL' 1"}}>rocket_launch</span>
        <h2 className="text-3xl font-headline font-black text-black uppercase">No active projects found!</h2>
        <p className="text-slate-600 font-bold max-w-md mx-auto">Board Settings are configured per-project. Create a new project folder from the Projects page to access these protocols.</p>
        <button 
          onClick={() => navigate('/dashboard/projects?new=true')}
          className="px-6 py-3 bg-[#b42c76] text-white font-headline font-black uppercase tracking-wider rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer inline-flex items-center gap-2"
        >
          <span className="material-symbols-outlined">add</span> Create Project Board
        </button>
      </div>
    );
  }

  return (
    <div id="board-settings-container" className="max-w-7xl mx-auto relative pb-16">
      
      {/* Toast Alert popups */}
      {toast && (
        <div 
          className={`fixed bottom-6 right-6 z-50 px-6 py-4 border-4 border-black rounded-xl shadow-[6px_6px_0px_rgba(0,0,0,1)] flex items-center gap-3 transition-transform animate-bounce ${
            toast.type === 'success' ? 'bg-[#22c55e] text-white' : 'bg-ss-error text-white'
          }`}
        >
          <span className="material-symbols-outlined font-black">
            {toast.type === 'success' ? 'check_circle' : 'warning'}
          </span>
          <span className="font-headline font-black text-xs uppercase tracking-wider">{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-2 border-black/10 pb-6">
        <div>
          <h2 className="text-5xl md:text-6xl font-headline font-black tracking-tight text-ss-primary uppercase italic">Board Settings</h2>
          
          {/* Dropdown element to pick project board */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-sm font-bold text-ss-on-surface-variant uppercase tracking-widest block py-1.5">Configure Project:</span>
            <div className="relative inline-block">
              <select 
                value={selectedProjectId || ''} 
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="bg-white text-black font-headline font-black border-2 border-black px-4 py-2.5 rounded-xl text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] uppercase tracking-wide outline-none focus:ring-2 focus:ring-[#b42c76] cursor-pointer appearance-none pr-10 transition-all"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-black">
                <span className="material-symbols-outlined font-black text-sm">arrow_drop_down</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={handleDiscardChanges}
            disabled={saving}
            className="flex-1 md:flex-none px-6 py-3 bg-white border-2 border-black font-headline font-black text-xs uppercase tracking-widest text-black rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer"
          >
            Discard Changes
          </button>
          
          <button 
            onClick={handleSaveConfiguration}
            disabled={saving}
            className="flex-1 md:flex-none px-6 py-3 bg-[#b42c76] text-white border-2 border-black font-headline font-black text-xs uppercase tracking-widest rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Configuration</span>
            )}
          </button>
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="grid grid-cols-12 gap-8">
        
        {/* Left Column Settings cards */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          
          {/* Metadata overrides edit section (General Settings) */}
          <section className="bg-[#fffdf2] border-2 border-black p-8 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black/10 pb-4">
              <span className="material-symbols-outlined text-[#b42c76] scale-125" style={{fontVariationSettings: "'FILL' 1"}}>tactic</span>
              <h3 className="text-2xl font-headline font-black uppercase tracking-tight text-black">Project Settings</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="settings-project-title" className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">Project Title</label>
                <input 
                  type="text" 
                  id="settings-project-title"
                  name="projectTitle"
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Neon Symphony"
                  className="w-full bg-white border-2 border-black rounded-xl px-4 py-3 font-medium text-black focus:ring-2 focus:ring-ss-primary outline-none"
                />
              </div>

              <div>
                <label htmlFor="settings-project-health" className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">Project Health</label>
                <div className="relative">
                  <select 
                    id="settings-project-health"
                    name="projectHealth"
                    value={health || 'stable'} 
                    onChange={(e) => setHealth(e.target.value)}
                    className="w-full bg-white border-2 border-black rounded-xl px-4 py-3 font-bold text-black focus:ring-2 focus:ring-ss-primary outline-none cursor-pointer appearance-none uppercase text-xs tracking-wider"
                  >
                    <option value="stable">💚 STABLE STATUS</option>
                    <option value="at_risk">⚠️ AT RISK LEVEL</option>
                    <option value="delayed">🚨 DELAYED BLOCKERS</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-black">
                    <span className="material-symbols-outlined font-black text-sm">arrow_drop_down</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="settings-project-description" className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">Mission Objective & Description</label>
              <textarea 
                id="settings-project-description"
                name="projectDescription"
                rows={3} 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe current strategic benchmarks, active milestones, or visual components..."
                className="w-full bg-white border-2 border-black rounded-xl p-4 font-medium text-black focus:ring-2 focus:ring-ss-primary outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="settings-project-progress" className="text-xs font-black uppercase tracking-wider text-slate-700">Project Completion: <span className="text-[#b42c76]">{progress}%</span></label>
              </div>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  id="settings-project-progress"
                  name="projectProgress"
                  min="0" 
                  max="100" 
                  value={progress} 
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="flex-1 accent-[#b42c76] cursor-pointer h-2 bg-slate-200 rounded-lg appearance-none"
                />
                <span className="bg-[#f0eab4] px-3 py-1 font-headline font-black text-xs border-2 border-black text-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] shrink-0 select-none">
                  {progress}%
                </span>
              </div>
            </div>
          </section>

          {/* Access Protocols Section */}
          <section className="bg-[#fffae1] border-2 border-black p-8 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-[#b42c76] scale-125" style={{fontVariationSettings: "'FILL' 1"}}>security</span>
              <h3 className="text-2xl font-headline font-black uppercase tracking-tight text-black">Access Protocols</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label htmlFor="access-private" className="relative cursor-pointer group">
                <input 
                  type="radio" 
                  id="access-private"
                  name="access" 
                  checked={accessProtocol === 'private'} 
                  onChange={() => setAccessProtocol('private')} 
                  className="peer sr-only"
                />
                <div className="p-5 border-2 border-black rounded-xl bg-white peer-checked:bg-[#ff6cb4]/20 peer-checked:shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all min-h-[120px] flex flex-col justify-between">
                  <span className="material-symbols-outlined text-black font-bold mb-2">lock</span>
                  <div>
                    <p className="font-headline font-black text-sm uppercase text-black leading-tight">Private</p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1">Only invited workspace collaborators can view and edit.</p>
                  </div>
                </div>
              </label>

              <label htmlFor="access-team" className="relative cursor-pointer group">
                <input 
                  type="radio" 
                  id="access-team"
                  name="access" 
                  checked={accessProtocol === 'team'} 
                  onChange={() => setAccessProtocol('team')} 
                  className="peer sr-only"
                />
                <div className="p-5 border-2 border-black rounded-xl bg-white peer-checked:bg-[#94dbff]/40 peer-checked:shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all min-h-[120px] flex flex-col justify-between">
                  <span className="material-symbols-outlined text-black font-bold mb-2">groups</span>
                  <div>
                    <p className="font-headline font-black text-sm uppercase text-black leading-tight">Team Org</p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1">Anyone in SyncSpace Org can discover and contribute.</p>
                  </div>
                </div>
              </label>

              <label htmlFor="access-public" className="relative cursor-pointer group">
                <input 
                  type="radio" 
                  id="access-public"
                  name="access" 
                  checked={accessProtocol === 'public'} 
                  onChange={() => setAccessProtocol('public')} 
                  className="peer sr-only"
                />
                <div className="p-5 border-2 border-black rounded-xl bg-white peer-checked:bg-[#f8ce2a]/30 peer-checked:shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all min-h-[120px] flex flex-col justify-between">
                  <span className="material-symbols-outlined text-black font-bold mb-2">public</span>
                  <div>
                    <p className="font-headline font-black text-sm uppercase text-black leading-tight">Public Link</p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1">Read-only metadata accessible via share address.</p>
                  </div>
                </div>
              </label>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between p-4 bg-white border-2 border-black rounded-xl">
                <div>
                  <p className="font-black text-xs uppercase tracking-wider text-black">Strict Encryption Mode</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">Force cryptographically verified MFA for project team access.</p>
                </div>
                <button 
                  onClick={() => setStrictEncryption(!strictEncryption)}
                  className={`w-14 h-8 rounded-full p-1 relative transition-colors border-2 border-black ${strictEncryption ? 'bg-[#b42c76]' : 'bg-slate-300'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full border-2 border-black absolute top-0.5 transition-transform ${strictEncryption ? 'right-0.5' : 'left-0.5'}`}></div>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column settings panel (Team & Critical blocks) */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          
          {/* Team Members card */}
          <section className="bg-white border-2 border-black p-6 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-2 mb-6 pb-2 border-b-2 border-black/10">
              <span className="material-symbols-outlined text-ss-primary font-bold">group</span>
              <h3 className="text-xl font-headline font-black uppercase tracking-tight text-black">Team Members</h3>
            </div>

            <div className="space-y-4 mb-6 max-h-[290px] overflow-y-auto">
              {members.map((m, idx) => (
                <div key={m.userId || idx} className="flex items-center gap-3">
                  <img 
                    className="w-10 h-10 rounded-full border-2 border-black object-cover" 
                    src={m.userAvatar || fallbackAvatars[idx % fallbackAvatars.length]} 
                    alt={m.userName}
                    onError={(e) => {
                      (e.target as any).src = fallbackAvatars[idx % fallbackAvatars.length];
                    }}
                  />
                  <div className="flex-1">
                    <p className="font-bold text-sm text-black leading-none">{m.userName || "Workspace Colleague"}</p>
                    <p className="text-[9px] uppercase font-black text-slate-400 mt-1 leading-none">{m.role || "editor"}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400 text-sm">more_vert</span>
                </div>
              ))}

              {members.length === 0 && (
                <p className="text-xs font-bold text-slate-400">Loading directory...</p>
              )}
            </div>

            {/* Email form launcher */}
            <form onSubmit={handleInviteMember} className="space-y-3 pt-6 border-t-2 border-black/10">
              <label htmlFor="invite-member-email" className="block">
                <span className="text-xs font-black uppercase tracking-wider text-slate-600 block mb-2">Invite Collaboration Partner</span>
                <div className="flex gap-2">
                  <input 
                    type="email"
                    id="invite-member-email"
                    name="inviteEmail"
                    required
                    value={emailInvite}
                    onChange={(e) => setEmailInvite(e.target.value)}
                    className="flex-1 bg-white border-2 border-black rounded-xl px-4 py-2.5 text-xs font-medium text-black placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#b42c76]"
                    placeholder="colleague@syncspace.io"
                  />
                  <button 
                    type="submit"
                    disabled={inviting}
                    className="bg-[#b42c76] p-2.5 border-2 border-black rounded-xl text-white shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-[1.5px] active:shadow-none transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined font-black text-sm block">send</span>
                  </button>
                </div>
              </label>

              {generatedInviteUrl && (
                <div className="bg-[#b42c76]/10 border-2 border-dashed border-[#b42c76] rounded-xl p-3 space-y-2 mt-4 animate-fadeIn">
                  <p className="text-[10px] font-black text-[#b42c76] uppercase tracking-wider leading-none">Share invitation Link:</p>
                  <p className="text-[9px] font-bold text-slate-600 font-mono break-all line-clamp-2 select-all bg-white p-2 border border-[#b42c76]/20 rounded">{generatedInviteUrl}</p>
                  <button 
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedInviteUrl);
                      triggerToast("Invite URL copied to clipboard!", "success");
                    }} 
                    className="w-full text-center py-1.5 bg-[#b42c76] text-white font-headline font-black text-[9px] uppercase tracking-wide border-2 border-black rounded shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none cursor-pointer"
                  >
                    COPY LINK ADDRESS
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Dangerous Settings Panel */}
          <section className="bg-ss-panel border-2 border-black p-6 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] text-white">
            <h3 className="text-xl font-headline font-black uppercase tracking-tight mb-4 text-[#ff6cb4]">Critical Zone</h3>
            
            <div className="space-y-6">
              <div>
                <p className="font-extrabold text-[#fbf5c5] uppercase tracking-wide text-xs mb-1">Board Export</p>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">Download current task lists, and project metadata as a secure .JSON file.</p>
                <button 
                  onClick={handleExportBoard}
                  className="w-full py-2 border-2 border-white rounded-xl text-xs font-headline font-black uppercase tracking-widest text-white hover:bg-white hover:text-black transition-all cursor-pointer"
                >
                  EXPORT PACKAGE
                </button>
              </div>

              <div>
                <p className="font-extrabold text-[#fbf5c5] uppercase tracking-wide text-xs mb-1">Archive Project</p>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">Project folder will be hidden from main dashboards but safely kept in backend archives.</p>
                <button 
                  onClick={handleArchiveProject}
                  className="w-full py-2 border-2 border-[#f8ce2a] text-[#f8ce2a] rounded-xl text-xs font-headline font-black uppercase tracking-widest hover:bg-[#f8ce2a] hover:text-black transition-all cursor-pointer"
                >
                  ARCHIVE BOARD
                </button>
              </div>

              <div className="pt-4 border-t border-white/20">
                <p className="font-extrabold text-rose-400 uppercase tracking-wide text-xs mb-1">Permanent Deletion</p>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">Once deleted, files are instantly purged from record tables. Recover is impossible.</p>
                <button 
                  onClick={handleDeleteProject}
                  className="w-full py-3 bg-[#c12048] border-2 border-black rounded-xl text-xs font-headline font-black uppercase tracking-widest text-white shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-[1.5px] active:shadow-none transition-all cursor-pointer"
                >
                  DELETE PROJECT
                </button>
              </div>
            </div>
          </section>

          {/* Board Stats Metadata card */}
          <section className="bg-[#f8ce2a]/90 border-2 border-black p-6 rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <h3 className="text-sm font-headline font-black uppercase text-black tracking-widest mb-4">Board Stats</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/50 border border-black/20 p-3 rounded-lg shadow-[1px_1px_0px_rgba(0,0,0,0.15)]">
                <p className="text-[9px] uppercase font-black text-slate-700">Total Cards</p>
                <p className="text-2xl font-headline font-black text-black">{totalTaskCount}</p>
              </div>

              <div className="bg-white/50 border border-black/20 p-3 rounded-lg shadow-[1px_1px_0px_rgba(0,0,0,0.15)]">
                <p className="text-[9px] uppercase font-black text-slate-700">Storage Size</p>
                <p className="text-2xl font-headline font-black text-black">2.4<span className="text-xs">GB</span></p>
              </div>

              <div className="bg-white/50 border border-black/20 p-3 rounded-lg shadow-[1px_1px_0px_rgba(0,0,0,0.15)]">
                <p className="text-[9px] uppercase font-black text-slate-700">Last Action</p>
                <p className="text-xs font-black text-black line-clamp-1 mt-1 leading-tight">ACTIVE</p>
              </div>

              <div className="bg-white/50 border border-black/20 p-3 rounded-lg shadow-[1px_1px_0px_rgba(0,0,0,0.15)]">
                <p className="text-[9px] uppercase font-black text-slate-700">Created Date</p>
                <p className="text-xs font-black text-black line-clamp-1 mt-1 leading-tight">
                  {projects.find(p => String(p.id) === String(selectedProjectId))?.createdAt 
                    ? new Date(projects.find(p => String(p.id) === String(selectedProjectId))!.createdAt!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : "JAN 12"
                  }
                </p>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};
