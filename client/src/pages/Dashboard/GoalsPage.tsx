import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, ArrowLeft, Target, Calendar, Trash2, Users } from 'lucide-react';
import type { Goal, Workspace } from '../../components/Kanban/types';
import { WorkspaceSettingsModal } from '../../components/Kanban/WorkspaceSettingsModal';

const API_URL = 'http://localhost:3000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

const statusColors: Record<string, string> = {
  not_started: 'bg-gray-200 text-gray-700',
  in_progress: 'bg-cyan-100 text-cyan-700',
  done: 'bg-green-100 text-green-700',
  on_hold: 'bg-yellow-100 text-yellow-700',
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-200 text-gray-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

export const GoalsPage = () => {
  const navigate = useNavigate();
  const { workspaceId } = useParams();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadData();
  }, [workspaceId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // If no workspaceId, create or get default workspace
      let wsId = workspaceId ? Number(workspaceId) : null;
      
      if (!wsId) {
        const wsRes = await fetch(`${API_URL}/api/workspaces`, {
          headers: getAuthHeaders(),
        });
        const workspaces = await wsRes.json();
        
        if (workspaces.length > 0) {
          wsId = workspaces[0].id;
          setWorkspace(workspaces[0]);
        } else {
          // Create default workspace
          const createRes = await fetch(`${API_URL}/api/workspaces`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ name: 'My Workspace', type: 'personal' }),
          });
          const newWs = await createRes.json();
          wsId = newWs.id;
          setWorkspace(newWs);
        }
      }
      
      if (wsId) {
        const goalsRes = await fetch(`${API_URL}/api/workspaces/${wsId}/goals`, {
          headers: getAuthHeaders(),
        });
        const goalsData = await goalsRes.json();
        setGoals(goalsData);
      }
    } catch (err) {
      console.error('Failed to load goals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim()) return;
    
    try {
      const wsId = workspace?.id || workspaceId;
      await fetch(`${API_URL}/api/workspaces/${wsId}/goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newGoalTitle.trim() }),
      });
      setNewGoalTitle('');
      setShowNewGoal(false);
      loadData();
    } catch (err) {
      console.error('Failed to create goal:', err);
    }
  };

  const handleDeleteGoal = async (goalId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this goal and all its tasks?')) return;
    
    try {
      await fetch(`${API_URL}/api/goals/${goalId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      loadData();
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {workspace?.name || 'Goals'}
            </h1>
            <p className="text-gray-500">Track your goals and projects</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Users size={18} />
            Members
          </button>
          <button
            onClick={() => setShowNewGoal(true)}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={18} />
            New Goal
          </button>
        </div>
      </div>

      {/* New Goal Input */}
      {showNewGoal && (
        <div className="mb-6 p-4 bg-white rounded-xl border-2 border-cyan-200 shadow-lg">
          <div className="flex gap-3">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateGoal()}
              placeholder="Enter goal title..."
              className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 outline-none"
              autoFocus
            />
            <button
              onClick={handleCreateGoal}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              Create
            </button>
            <button
              onClick={() => setShowNewGoal(false)}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <Target size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No goals yet</h3>
          <p className="text-gray-500 mb-4">Create your first goal to get started</p>
          <button
            onClick={() => setShowNewGoal(true)}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg inline-flex items-center gap-2"
          >
            <Plus size={18} />
            Create Goal
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <div
              key={goal.id}
              onClick={() => navigate(`/dashboard/goals/${goal.id}`)}
              className="bg-white rounded-xl p-4 border border-gray-200 hover:border-cyan-300 hover:shadow-lg cursor-pointer transition-all group"
            >
              {/* Goal Header */}
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 group-hover:text-cyan-600 transition-colors">
                  {goal.title}
                </h3>
                <button
                  onClick={(e) => handleDeleteGoal(goal.id, e)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded transition-all"
                >
                  <Trash2 size={16} className="text-red-500" />
                </button>
              </div>

              {/* Description */}
              {goal.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                  {goal.description}
                </p>
              )}

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 transition-all"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[goal.status] || statusColors.not_started}`}>
                  {goal.status.replace('_', ' ')}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${priorityColors[goal.priority] || priorityColors.medium}`}>
                  {goal.priority}
                </span>
                {goal.dueDate && (
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={12} />
                    {formatDate(goal.dueDate)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Workspace Settings Modal */}
      {showSettings && workspace && (
        <WorkspaceSettingsModal
          workspaceId={workspace.id}
          workspaceName={workspace.name}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};
