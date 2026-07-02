import React, { useState, useEffect, useCallback } from 'react';
import { X, Copy, Check, Users, Link2, Mail, Trash2 } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: number | string;
  boardTitle: string;
}

interface Permission {
  id: number;
  email: string;
  permission: 'view' | 'edit';
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  boardId,
  boardTitle
}) => {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'view' | 'edit'>('view');
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const shareUrl = `${window.location.origin}/dashboard/projects/${boardId}`;

  const fetchPermissions = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch(`/api/boards/${boardId}/permissions`, { signal });
      if (res.ok) {
        const data = await res.json();
        setPermissions(data);
      }
    } catch (e: any) {
      if (e.name === 'AbortError') return;
      console.error('Failed to fetch permissions', e);
    }
  }, [boardId]);

  // Fetch existing permissions
  useEffect(() => {
    const controller = new AbortController();
    if (isOpen && boardId) {
      fetchPermissions(controller.signal);
    }
    return () => controller.abort(); // fixed: abort cleanup
  }, [isOpen, boardId, fetchPermissions]);

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), permission })
      });
      
      if (res.ok) {
        setEmail('');
        fetchPermissions();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to share');
      }
    } catch (e) {
      setError('Failed to share board');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (emailToRemove: string) => {
    try {
      await fetch(`/api/boards/${boardId}/share/${encodeURIComponent(emailToRemove)}`, {
        method: 'DELETE'
      });
      fetchPermissions();
    } catch (e) {
      console.error('Failed to remove permission', e);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl shadow-2xl z-50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Users size={16} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Share Board</h2>
              <p className="text-xs text-gray-500">{boardTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Copy Link */}
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">
              Share Link
            </label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-gray-50 border rounded-lg">
                <Link2 size={14} className="text-gray-400" />
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 bg-transparent text-sm text-gray-700 outline-none"
                />
              </div>
              <button
                onClick={copyLink}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center gap-2 transition-colors"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Add People */}
          <form onSubmit={handleShare}>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">
              Add People
            </label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 border rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <Mail size={14} className="text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
              <select
                value={permission}
                onChange={e => setPermission(e.target.value as 'view' | 'edit')}
                className="px-3 py-2 border rounded-lg text-sm text-gray-700 bg-white"
              >
                <option value="view">Can view</option>
                <option value="edit">Can edit</option>
              </select>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition-colors"
              >
                {loading ? '...' : 'Share'}
              </button>
            </div>
            {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
          </form>

          {/* People with Access */}
          {permissions.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">
                People with Access
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {permissions.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                        {p.email.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{p.email}</p>
                        <p className="text-xs text-gray-500 capitalize">{p.permission}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(p.email)}
                      className="p-2 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </>
  );
};
