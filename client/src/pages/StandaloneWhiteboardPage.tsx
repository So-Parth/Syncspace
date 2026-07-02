import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectService } from '../services/ProjectService';
import type { Project } from '../components/Kanban/types';
import { CanvasView } from '../components/CanvasView';
import { ArrowLeft } from 'lucide-react';

export const StandaloneWhiteboardPage = () => {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { projects, loading: contextLoading, loadData, currentWorkspace } = useProjectService();
  const [project, setProject] = useState<Project | null>(null);
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchContext = async () => {
        if (!currentWorkspace) {
            await loadData();
        }
        if (mounted) setIsValidating(false);
    };
    fetchContext();
    return () => { mounted = false; };
  }, [currentWorkspace, loadData]);

  useEffect(() => {
    if (isValidating || contextLoading) return;

    if (boardId) {
      if (boardId === 'demo') {
         setProject({
             id: 'demo',
             title: 'Demo Whiteboard',
             name: 'Demo Whiteboard',
             description: 'A demo whiteboard to test features out.',
             status: 'in_progress',
             priority: 'medium',
             health: 'stable',
             progress: 0,
             color: '#ffeb3b',
             icon: 'brush',
             dueDate: null,
             isArchived: false,
             ownerName: 'You',
             createdAt: Date.now(),
             updatedAt: Date.now(),
         });
      } else {
         const p = projects.find(p => String(p.id) === String(boardId));
         setProject(p || null);
      }
    }
  }, [boardId, projects, isValidating, contextLoading]);

  if (isValidating || contextLoading) {
     return (
       <div className="flex flex-col items-center justify-center h-screen bg-gray-50 gap-4">
         <p className="text-gray-500 font-medium">Validating board access...</p>
       </div>
     );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50 gap-4">
        <p className="text-gray-500 font-medium">Project not found or access denied.</p>
        <button
          onClick={() => navigate('/dashboard/projects')}
          className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm font-medium cursor-pointer"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-white overflow-hidden">
      <div className="flex justify-between items-center px-4 py-3 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100">
        <button
          onClick={() => navigate(`/dashboard/projects/${project.id}`)}
          className="flex items-center gap-1.5 text-sm text-gray-700 font-bold hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors border border-gray-200 shadow-sm cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Project</span>
        </button>
        <h1 className="text-sm font-bold text-gray-900">{project.title} — Whiteboard</h1>
        <div className="text-xs text-gray-400 font-medium">Auto-saved</div>
      </div>
      <div className="flex-1 relative">
        <CanvasView projectId={String(project.id)} />
      </div>
    </div>
  );
};
