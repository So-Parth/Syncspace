import { getAPIUrl, getAuthHeaders } from '../../services/apiService';
import { getWorkspacesFromStore } from '../../services/store';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  UserMinus, 
  Copy, 
  Check, 
  ChevronDown,
  X
} from 'lucide-react';

const API_URL = getAPIUrl();

interface Member {
  id: number;
  userId: number;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joinedAt: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
}

interface Workspace {
  id: number;
  name: string;
  type: string;
}

const ROLE_COLORS: Record<string, string> = {
  owner: 'bg-purple-300 text-purple-950 border-purple-500',
  admin: 'bg-amber-300 text-amber-950 border-amber-500',
  editor: 'bg-cyan-300 text-cyan-950 border-cyan-500',
  viewer: 'bg-slate-300 text-slate-900 border-slate-500',
};

export const TeamPage = () => {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Invite States
  const [inviteRole, setInviteRole] = useState('editor');
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [generatingInvite, setGeneratingInvite] = useState(false);

  // Role modification dropdowns
  const [activeDropdownUserId, setActiveDropdownUserId] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>('viewer');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadWorkspaces = useCallback(async (signal?: AbortSignal) => {
    if (localStorage.getItem('token') === 'bypass-demo-token') {
      const local = getWorkspacesFromStore();
      if (local.length > 0) {
        setWorkspaces(local as Workspace[]);
        setActiveWorkspace(local[0] as Workspace);
      } else {
        setError('No workspace found. Please initialize a personal sandbox workspace first.');
      }
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const wsRes = await fetch(`${API_URL}/api/workspaces`, { headers: getAuthHeaders(), signal });
      if (wsRes.status === 401) { navigate('/login'); return; }
      const wsData = await wsRes.json();
      if (Array.isArray(wsData) && wsData.length > 0) {
        setWorkspaces(wsData);
        setActiveWorkspace(wsData[0]);
      } else {
        throw new Error('empty');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      // Offline fallback: use local store workspaces
      const local = getWorkspacesFromStore();
      if (local.length > 0) {
        setWorkspaces(local as Workspace[]);
        setActiveWorkspace(local[0] as Workspace);
      } else {
        setError('No workspace found. Please initialize a personal sandbox workspace first.');
      }
    } finally {
      if (!signal || !signal.aborted) setLoading(false);
    }
  }, [navigate]);

  const loadMembers = useCallback(async (wsId: number, signal?: AbortSignal) => {
    if (localStorage.getItem('token') === 'bypass-demo-token') {
      setMembers([
        { id: 1, userId: 1, userName: 'Parth S.', userEmail: 'parth@syncspace.io', role: 'owner', joinedAt: new Date().toISOString() },
        { id: 2, userId: 2, userName: 'Aria Mehta', userEmail: 'aria@syncspace.io', role: 'admin', joinedAt: new Date().toISOString() },
        { id: 3, userId: 3, userName: 'Dev Team', userEmail: 'dev@syncspace.io', role: 'editor', joinedAt: new Date().toISOString() },
      ]);
      setCurrentUserId(1);
      setCurrentUserRole('owner');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/api/workspaces/${wsId}/members`, {
        headers: getAuthHeaders(),
        signal,
      });
      if (res.ok) {
        const data = await res.json();
        setMembers(data);

        // Figure out current user id and clearance level
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const uObj = JSON.parse(userStr);
          setCurrentUserId(uObj.id);
          const currentMe = data.find((m: Member) => m.userId === uObj.id);
          if (currentMe) {
            setCurrentUserRole(currentMe.role);
          } else {
            // Find if user is the direct workspace owner (failsafe check)
            setCurrentUserRole('viewer');
          }
        }
      } else {
        throw new Error('Access denied to workspace members index.');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Failed to load team members:', err);
      setError(err.message || 'Failed to sync workspace participants list.');
    } finally {
      if (!signal || !signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // --- LIFECYCLE EFFECT HOOKS ---
  useEffect(() => {
    const controller = new AbortController();
    loadWorkspaces(controller.signal);
    return () => controller.abort(); // fixed: abort cleanup
  }, [loadWorkspaces]);

  useEffect(() => {
    if (activeWorkspace) {
      const controller = new AbortController();
      loadMembers(activeWorkspace.id, controller.signal);
      return () => controller.abort(); // fixed: abort cleanup
    }
  }, [activeWorkspace, loadMembers]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdownUserId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGenerateLink = async () => {
    if (!activeWorkspace) return;
    setGeneratingInvite(true);
    try {
      const res = await fetch(`${API_URL}/api/workspaces/${activeWorkspace.id}/invites`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: inviteRole, expiresInHours: 72 }),
      });
      const data = await res.json();
      if (res.ok) {
        const originUrl = window.location.origin;
        setGeneratedLink(`${originUrl}/login?join=${data.token}`);
      } else {
        throw new Error(data.error || 'Failed to create invite token.');
      }
    } catch (err: any) {
      alert(`Generator Error: ${err.message}`);
    } finally {
      setGeneratingInvite(false);
    }
  };

  const handleCopyLink = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleChangeRole = async (targetUserId: number, newRole: string) => {
    if (!activeWorkspace) return;
    try {
      const res = await fetch(`${API_URL}/api/workspaces/${activeWorkspace.id}/members/${targetUserId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        loadMembers(activeWorkspace.id);
        setActiveDropdownUserId(null);
      } else {
        const data = await res.json();
        alert(`Unauthorized: ${data.error || 'Clearance modification rejected.'}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveMember = async (targetUserId: number, name: string) => {
    if (!activeWorkspace) return;
    if (!confirm(`Are you absolutely sure you want to dismiss operative [${name}] from this operation workspace?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/workspaces/${activeWorkspace.id}/members/${targetUserId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        loadMembers(activeWorkspace.id);
      } else {
        const data = await res.json();
        alert(`Failed to dismiss member: ${data.error || 'Access Denied.'}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isAdmin = currentUserRole === 'owner' || currentUserRole === 'admin';

  return (
    <div className="max-w-6xl mx-auto pb-12 select-none">
      {/* Top Header Utilities */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-black/10 pb-5 mb-8">
        <div>
          <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] inline-block">Operation Hub</span>
          <h1 className="text-3xl font-headline font-black text-black uppercase tracking-tight italic mt-1">Workspace Operatives</h1>
          <p className="text-xs font-bold text-slate-500 max-w-xl mt-1">Coordinate clearances, select team functions, and generate recruit tokens.</p>
        </div>

        {/* Workspace select trigger */}
        {workspaces.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wide text-black/40">Sector:</span>
            <select
              value={activeWorkspace?.id || ''}
              onChange={(e) => {
                const found = workspaces.find(w => w.id === Number(e.target.value));
                if (found) setActiveWorkspace(found);
              }}
              className="px-4 py-2 bg-white border-2 border-black rounded-xl text-xs font-headline font-black uppercase tracking-wider shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-[1px] cursor-pointer outline-none select-none text-black"
            >
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-300 border-2 border-black p-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-xl flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-black">!</div>
          <p className="text-black font-extrabold text-xs uppercase tracking-wider">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Recruits Token Code generator - Left side (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-[#fff9c4] border-4 border-black p-6 rounded-xl shadow-[8px_8px_0px_rgba(0,0,0,1)] rotate-[-1deg]">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-dashed border-black/10">
              <UserPlus size={18} className="text-black stroke-[2.5]" />
              <h2 className="font-headline font-black text-sm uppercase tracking-wider text-black">Transmit Recruits Code</h2>
            </div>
            
            <p className="text-xs font-bold text-black/70 mb-5 leading-relaxed">
              Generate encrypted invitation tokens valid for 72 hours. Transmit this secure link key immediately.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">Assigned Clearance Function</label>
                <select
                  value={inviteRole}
                  onChange={(e) => {
                    setInviteRole(e.target.value);
                    setGeneratedLink('');
                  }}
                  className="w-full h-11 bg-white border-2 border-black px-3 text-xs font-bold text-black focus:outline-none rounded-lg"
                  disabled={!isAdmin}
                >
                  <option value="viewer">Viewer (Read-Only Observer)</option>
                  <option value="editor">Editor (Workspace Operative)</option>
                  <option value="admin">Admin (System Administrator)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleGenerateLink}
                disabled={generatingInvite || !isAdmin}
                className="w-full py-3 bg-[#b42c76] text-white hover:bg-[#ff6cb4] border-2 border-black font-headline font-black text-xs uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-sm font-bold">link</span>
                {generatingInvite ? 'Transmitting key...' : 'Generate Recruit Link'}
              </button>

              {generatedLink && (
                <div className="mt-4 p-3 bg-white border-2 border-black rounded-lg flex items-center justify-between gap-2 shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)]">
                  <div className="truncate text-[10px] font-mono text-black font-semibold select-all">
                    {generatedLink}
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className="p-1.5 hover:bg-[#fffae1] rounded border border-black/10 flex-shrink-0"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check size={14} className="text-green-600 stroke-[3]" /> : <Copy size={14} className="text-black stroke-[2.5]" />}
                  </button>
                </div>
              )}
            </div>

            {!isAdmin && (
              <div className="mt-4 p-2 bg-red-100 border border-red-300 rounded text-[9px] font-bold text-red-800 uppercase tracking-wide">
                 ⚠️ ADMIN/COMMAND clearance required to issue recruits links.
              </div>
            )}
          </div>

          <div className="bg-emerald-100 border-2 border-black p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-xl">
            <h3 className="font-headline font-black text-xs uppercase tracking-wider text-black flex items-center gap-1.5 mb-2">
              <ShieldCheck size={15} className="stroke-[2.5]" />
              Clearance Matrix Definitions
            </h3>
            <ul className="text-[11px] font-bold text-black/75 space-y-2 list-none">
              <li>
                <strong className="text-purple-950 font-extrabold uppercase">Commander/Owner:</strong> Fully authoritative. Responsible for budget, resources, deletion of the sector workspace.
              </li>
              <li>
                <strong className="text-amber-950 font-extrabold uppercase">Administrator:</strong> Sub-director. Can add members, dismiss operatives, alter task statuses, save settings.
              </li>
              <li>
                <strong className="text-cyan-950 font-extrabold uppercase">Editor/Operative:</strong> Core workforce. Can edit vector whiteboards, draw lines, add cards, assign statuses.
              </li>
              <li>
                <strong className="text-slate-900 font-extrabold uppercase">Viewer/Spectator:</strong> Analytical access. Read-only view feed.
              </li>
            </ul>
          </div>
        </div>

        {/* Active Members Index - Right side (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6" ref={dropdownRef}>
          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white border-2 border-black rounded-xl shadow-[5px_5px_0px_rgba(0,0,0,1)]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
            </div>
          ) : (
            <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_rgba(0,0,0,1)] rounded-xl">
              <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-dashed border-black/10">
                <Users size={18} className="text-[#b42c76] stroke-[2.5]" />
                <h2 className="font-headline font-black text-sm uppercase tracking-wider text-black">Active Workspace Roster ({members.length})</h2>
              </div>

              <div className="space-y-4">
                {members.map((member) => {
                  const isCurrent = member.userId === currentUserId;
                  const canModifyThisTarget = isAdmin && member.role !== 'owner' && !isCurrent;
                  
                  return (
                    <div 
                      key={member.id || `${member.userId}-${member.role}`} 
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border-2 border-black rounded-xl bg-[#fffdf4] hover:bg-white transition-all shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:shadow-[3.5px_3.5px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5`}
                    >
                      {/* Left Block: Operative Avatar and Details */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#fffae1] border-2 border-black rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-sm font-black text-black">
                          {member.userAvatar ? (
                            <img src={member.userAvatar} alt={member.userName} className="w-full h-full object-cover" />
                          ) : (
                            member.userName?.charAt(0)?.toUpperCase() || '?'
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-headline font-black text-xs text-black uppercase tracking-tight">{member.userName}</span>
                            {isCurrent && (
                              <span className="px-1.5 py-0.5 border border-black bg-black text-white text-[7px] font-black uppercase rounded">ME</span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-black/50 block lowercase" style={{ wordBreak: 'break-all' }}>{member.userEmail}</span>
                        </div>
                      </div>

                      {/* Right Block: Actions / Dropdowns */}
                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        
                        {/* Func Badge */}
                        <div className="relative">
                          {canModifyThisTarget ? (
                            <button
                              type="button"
                              onClick={() => setActiveDropdownUserId(activeDropdownUserId === member.userId ? null : member.userId)}
                              className={`px-3 py-1.5 border-2 border-black rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 hover:translate-y-[-1px] hover:shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-[1.5px] active:shadow-none transition-all ${ROLE_COLORS[member.role]}`}
                            >
                              {member.role === 'admin' ? 'Admin' : member.role === 'editor' ? 'Editor' : 'Viewer'}
                              <ChevronDown size={10} className="stroke-[3]" />
                            </button>
                          ) : (
                            <span className={`px-3 py-1.5 border-2 border-black rounded-lg text-[9px] font-black uppercase tracking-wider ${ROLE_COLORS[member.role]}`}>
                              {member.role === 'owner' ? 'Commander/Owner' : member.role === 'admin' ? 'Admin' : member.role === 'editor' ? 'Editor' : 'Viewer'}
                            </span>
                          )}

                          {/* Role Change Dropdown Menu */}
                          {activeDropdownUserId === member.userId && (
                            <div className="absolute right-0 top-full mt-2 bg-white border-2 border-black rounded-lg shadow-[4px_4px_0px_rgba(0,0,0,1)] z-40 p-1 min-w-[130px]">
                              {['admin', 'editor', 'viewer'].map((role) => {
                                const active = member.role === role;
                                return (
                                  <button
                                    key={role}
                                    type="button"
                                    onClick={() => handleChangeRole(member.userId, role)}
                                    className={`w-full text-left font-headline font-extrabold text-[9px] uppercase tracking-wide px-3 py-2 rounded transition-colors block ${active ? 'bg-[#b42c76] text-white' : 'text-black hover:bg-[#fffae1]'}`}
                                  >
                                    {role}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Kick member triggers */}
                        {canModifyThisTarget && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(member.userId, member.userName)}
                            className="p-1.5 border-2 border-black bg-white hover:bg-red-400 rounded-lg hover:text-black transition-colors"
                            title="Dismiss Operative"
                          >
                            <UserMinus size={14} className="stroke-[2.5]" />
                          </button>
                        )}

                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
