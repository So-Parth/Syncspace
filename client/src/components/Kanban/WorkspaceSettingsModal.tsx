import { getAPIUrl, getAuthHeaders } from '../../services/apiService';
import { useState, useEffect, useCallback } from 'react';
import { X, Copy, Check, UserPlus, Shield, ChevronDown, Trash2, Link } from 'lucide-react';
import type { WorkspaceMember, WorkspaceInvite } from './types';

const API_URL = getAPIUrl();

const ROLE_LABELS: Record<string, string> = {
  owner: 'Owner',
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

const ROLE_COLORS: Record<string, string> = {
  owner: 'bg-purple-100 text-purple-700',
  admin: 'bg-orange-100 text-orange-700',
  editor: 'bg-blue-100 text-blue-700',
  viewer: 'bg-gray-100 text-gray-600',
};

interface Props {
  workspaceId: number;
  workspaceName: string;
  onClose: () => void;
}

export const WorkspaceSettingsModal = ({ workspaceId, workspaceName, onClose }: Props) => {
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [inviteRole, setInviteRole] = useState('editor');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showRoleMenu, setShowRoleMenu] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>('viewer');

  const loadMembers = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/workspaces/${workspaceId}/members`, {
        headers: getAuthHeaders(),
        signal,
      });
      const data = await res.json();
      setMembers(data);

      // Determine current user's role
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        const me = data.find((m: WorkspaceMember) => m.userId === user.id);
        if (me) setCurrentUserRole(me.role);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Failed to load members:', err);
    } finally {
      if (!signal || !signal.aborted) {
        setLoading(false);
      }
    }
  }, [workspaceId]);

  useEffect(() => {
    const controller = new AbortController();
    loadMembers(controller.signal);
    return () => controller.abort(); // fixed: abort cleanup
  }, [loadMembers]);

  const handleGenerateInvite = async () => {
    try {
      const res = await fetch(`${API_URL}/api/workspaces/${workspaceId}/invites`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: inviteRole, expiresInHours: 72 }),
      });
      const data: WorkspaceInvite = await res.json();
      // Build a frontend-friendly invite URL
      setInviteLink(`${window.location.origin}/join?token=${data.token}`);
    } catch (err) {
      console.error('Failed to generate invite:', err);
    }
  };

  const handleCopyLink = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleChangeRole = async (userId: number, newRole: string) => {
    try {
      await fetch(`${API_URL}/api/workspaces/${workspaceId}/members/${userId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole }),
      });
      setShowRoleMenu(null);
      loadMembers();
    } catch (err) {
      console.error('Failed to change role:', err);
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!confirm('Remove this member from the workspace?')) return;
    try {
      await fetch(`${API_URL}/api/workspaces/${workspaceId}/members/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      loadMembers();
    } catch (err) {
      console.error('Failed to remove member:', err);
    }
  };

  const isAdmin = currentUserRole === 'owner' || currentUserRole === 'admin';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{workspaceName}</h2>
            <p className="text-sm text-gray-500">Manage team members and permissions</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[60vh] p-5 space-y-6">
          {/* Invite Section (admin+ only) */}
          {isAdmin && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <UserPlus size={16} />
                Invite People
              </h3>
              <div className="flex gap-2">
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="px-3 py-2 border rounded-lg text-sm bg-white focus:ring-2 focus:ring-cyan-400 outline-none"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  onClick={handleGenerateInvite}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  <Link size={14} />
                  Generate Link
                </button>
              </div>

              {inviteLink && (
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border">
                  <input
                    type="text"
                    value={inviteLink}
                    readOnly
                    className="flex-1 bg-transparent text-sm text-gray-700 outline-none truncate"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                    title="Copy link"
                  >
                    {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} className="text-gray-500" />}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Members List */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Shield size={16} />
              Members ({members.length})
            </h3>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-500" />
              </div>
            ) : (
              <div className="space-y-1">
                {members.map((member) => (
                  <div
                    key={`${member.userId}-${member.role}`}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 group"
                  >
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                      {member.userName?.charAt(0)?.toUpperCase() || '?'}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{member.userName}</p>
                      <p className="text-xs text-gray-500 truncate">{member.userEmail}</p>
                    </div>

                    {/* Role Badge / Dropdown */}
                    {member.role === 'owner' ? (
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${ROLE_COLORS.owner}`}>
                        {ROLE_LABELS.owner}
                      </span>
                    ) : isAdmin ? (
                      <div className="relative">
                        <button
                          onClick={() => setShowRoleMenu(showRoleMenu === member.userId ? null : member.userId)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 cursor-pointer hover:opacity-80 ${ROLE_COLORS[member.role] || ROLE_COLORS.viewer}`}
                        >
                          {ROLE_LABELS[member.role] || member.role}
                          <ChevronDown size={12} />
                        </button>

                        {showRoleMenu === member.userId && (
                          <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                            {['admin', 'editor', 'viewer'].map((role) => (
                              <button
                                key={role}
                                onClick={() => handleChangeRole(member.userId, role)}
                                className={`w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 ${member.role === role ? 'font-medium text-cyan-600' : 'text-gray-700'}`}
                              >
                                {ROLE_LABELS[role]}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${ROLE_COLORS[member.role] || ROLE_COLORS.viewer}`}>
                        {ROLE_LABELS[member.role] || member.role}
                      </span>
                    )}

                    {/* Remove button (admin+ only, not owner) */}
                    {isAdmin && member.role !== 'owner' && (
                      <button
                        onClick={() => handleRemoveMember(member.userId)}
                        className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded transition-all"
                      >
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
