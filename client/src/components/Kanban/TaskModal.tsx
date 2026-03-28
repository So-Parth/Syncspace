import { useState, useEffect } from 'react';
import { X, Trash2, Calendar, Tag, Flag, MessageSquare, Send, User } from 'lucide-react';
import type { KanbanTask, TaskComment, WorkspaceMember } from './types';

const API_URL = 'http://localhost:3000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

interface TaskModalProps {
  task?: KanbanTask | null;
  workspaceId?: number;
  onSave: (data: Partial<KanbanTask>) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const priorities = [
  { value: 'low', label: 'Low', color: 'bg-gray-200 text-gray-700' },
  { value: 'medium', label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700' },
];

export const TaskModal = ({ task, workspaceId, onSave, onDelete, onClose }: TaskModalProps) => {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate?.split('T')[0] || '');
  const [labels, setLabels] = useState<string[]>(task?.labels || []);
  const [newLabel, setNewLabel] = useState('');
  const [assigneeId, setAssigneeId] = useState<number | null>(task?.assigneeId || null);

  // Team members for assignee dropdown
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  // Comments
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority || 'medium');
      setDueDate(task.dueDate?.split('T')[0] || '');
      setLabels(task.labels || []);
      setAssigneeId(task.assigneeId || null);
      loadComments(task.id);
    }
    if (workspaceId) {
      loadMembers();
    }
  }, [task, workspaceId]);

  const loadMembers = async () => {
    if (!workspaceId) return;
    try {
      const res = await fetch(`${API_URL}/api/workspaces/${workspaceId}/members`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (err) {
      console.error('Failed to load members:', err);
    }
  };

  const loadComments = async (taskId: number) => {
    try {
      setLoadingComments(true);
      const res = await fetch(`${API_URL}/api/tasks/${taskId}/comments`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      dueDate: dueDate || null,
      labels,
      assigneeId,
    });
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !task) return;
    try {
      const res = await fetch(`${API_URL}/api/tasks/${task.id}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ content: newComment.trim() }),
      });
      if (res.ok) {
        const comment = await res.json();
        setComments(prev => [...prev, comment]);
        setNewComment('');
      }
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const addLabel = () => {
    if (newLabel.trim() && !labels.includes(newLabel.trim())) {
      setLabels([...labels, newLabel.trim()]);
      setNewLabel('');
    }
  };

  const removeLabel = (label: string) => {
    setLabels(labels.filter(l => l !== label));
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[85vh] overflow-hidden shadow-xl flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
          <h2 className="text-lg font-semibold">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title..."
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description..."
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none resize-none"
              />
            </div>

            {/* Priority & Due Date Row */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Flag size={14} className="inline mr-1" />
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                >
                  {priorities.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar size={14} className="inline mr-1" />
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Assignee */}
            {members.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <User size={14} className="inline mr-1" />
                  Assignee
                </label>
                <select
                  value={assigneeId || ''}
                  onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                >
                  <option value="">Unassigned</option>
                  {members.map(m => (
                    <option key={m.userId} value={m.userId}>{m.userName} ({m.role})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Labels */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Tag size={14} className="inline mr-1" />
                Labels
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {labels.map(label => (
                  <span
                    key={label}
                    className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-sm flex items-center gap-1"
                  >
                    {label}
                    <button type="button" onClick={() => removeLabel(label)} className="hover:text-red-500">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLabel())}
                  placeholder="Add label..."
                  className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none text-sm"
                />
                <button
                  type="button"
                  onClick={addLabel}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </form>

          {/* Comments Section (only for existing tasks) */}
          {task && (
            <div className="p-4 border-t space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <MessageSquare size={16} />
                Comments ({comments.length})
              </h3>

              {loadingComments ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-500" />
                </div>
              ) : (
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {comments.length === 0 && (
                    <p className="text-sm text-gray-400 italic">No comments yet</p>
                  )}
                  {comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
                        {c.userName?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{c.userName}</span>
                          <span className="text-xs text-gray-400">{formatTime(c.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none text-sm"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className="p-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-lg transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t bg-gray-50 rounded-b-xl flex-shrink-0">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
          <div className="flex gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              {task ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
