import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { KanbanBoard } from '../../components/Kanban';
import type { Goal } from '../../components/Kanban/types';

const API_URL = 'http://localhost:3000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

export const GoalDetailPage = () => {
  const { goalId } = useParams();
  const navigate = useNavigate();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [workspaceId, setWorkspaceId] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGoal();
  }, [goalId]);

  const loadGoal = async () => {
    if (!goalId) {
      setError('No goal ID provided');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // First get all workspaces to find the goal
      const wsRes = await fetch(`${API_URL}/api/workspaces`, {
        headers: getAuthHeaders(),
      });
      const workspaces = await wsRes.json();

      // Search for the goal in each workspace
      for (const ws of workspaces) {
        const goalsRes = await fetch(`${API_URL}/api/workspaces/${ws.id}/goals`, {
          headers: getAuthHeaders(),
        });
        const goals = await goalsRes.json();
        const foundGoal = goals.find((g: Goal) => g.id === Number(goalId));
        if (foundGoal) {
          setGoal(foundGoal);
          setWorkspaceId(ws.id);
          setLoading(false);
          return;
        }
      }

      setError('Goal not found');
    } catch (err) {
      console.error('Failed to load goal:', err);
      setError('Failed to load goal');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
      </div>
    );
  }

  if (error || !goal) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-gray-500">{error || 'Goal not found'}</p>
        <button
          onClick={() => navigate('/dashboard/goals')}
          className="px-4 py-2 bg-cyan-500 text-white rounded-lg"
        >
          Back to Goals
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4">
      {/* Back Button */}
      <button
        onClick={() => navigate('/dashboard/goals')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 w-fit"
      >
        <ArrowLeft size={20} />
        Back to Goals
      </button>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard goal={goal} workspaceId={workspaceId} />
      </div>
    </div>
  );
};
