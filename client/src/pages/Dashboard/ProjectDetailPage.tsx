import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutPanelLeft, StickyNote, PenTool, Calendar, User, Tag, AlignLeft } from 'lucide-react';
import { useProjectService } from '../../services/ProjectService';
import type { Project } from '../../components/Kanban/types';
import { CanvasView } from '../../components/CanvasView';
import { DocsView } from '../../components/DocsView';
import { KanbanBoard } from '../../components/Kanban/KanbanBoard';

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, saveProject, loading, loadData, currentWorkspace } = useProjectService();
  const [project, setProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<'kanban' | 'docs' | 'canvas'>('kanban');

  useEffect(() => {
     if (!currentWorkspace && !loading) {
         loadData();
     }
  }, [currentWorkspace, loading, loadData]);

  useEffect(() => {
    if (!loading && id) {
      const p = projects.find(p => String(p.id) === String(id));
      if (p) setProject(p);
    }
  }, [id, projects, loading]);

  if (loading) {
      return <div className="p-8">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-gray-500 font-medium">Project not found</p>
        <button
          onClick={() => navigate('/dashboard/projects')}
          className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const updateField = (field: keyof Project, value: string) => {
    const updated = { ...project, [field]: value, updatedAt: Date.now() };
    setProject(updated as Project);
    saveProject(updated, project.id);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Top Header Navigation (Notion Style) */}
      <div className="flex justify-between items-center px-4 py-3 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100">
        <button
          onClick={() => navigate('/dashboard/projects')}
          className="flex items-center gap-1.5 text-sm text-gray-700 font-bold hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors border border-gray-200 shadow-sm"
        >
          <ArrowLeft size={16} />
          <span>Back to Projects</span>
        </button>
        <div className="text-xs text-gray-400 font-medium">Edited just now</div>
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        <div className="max-w-[70rem] mx-auto px-8 sm:px-16 py-12">
          
          {/* Notion Header block */}
          <div className="group relative">
            <h1 
              className="text-4xl font-bold text-gray-900 mb-6 tracking-tight outline-none" 
              contentEditable 
              suppressContentEditableWarning
              onBlur={(e) => updateField('title', e.currentTarget.textContent || 'Untitled')}
            >
              {(project as any).title || (project as any).name || 'Untitled'}
            </h1>
          </div>

          {/* Properties */}
          <div className="flex flex-col gap-2.5 w-full max-w-sm mb-12">
            <div className="flex items-center gap-4 text-sm hover:bg-gray-50 px-2 py-1 -ml-2 rounded-md transition-colors group">
              <div className="flex items-center gap-2 w-28 text-gray-400 group-hover:text-gray-500">
                <Tag size={16} />
                <span>Status</span>
              </div>
              <div className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-medium">
                In Progress
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm hover:bg-gray-50 px-2 py-1 -ml-2 rounded-md transition-colors group">
              <div className="flex items-center gap-2 w-28 text-gray-400 group-hover:text-gray-500">
                <User size={16} />
                <span>Assignee</span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="w-5 h-5 rounded-full bg-gray-200 border border-gray-300"></div>
                 <span className="text-gray-600">ME</span>
              </div>
            </div>

            <div className="flex items-start gap-4 text-sm hover:bg-gray-50 px-2 py-1.5 -ml-2 rounded-md transition-colors group">
              <div className="flex items-center gap-2 w-28 text-gray-400 group-hover:text-gray-500 shrink-0">
                <AlignLeft size={16} />
                <span>Description</span>
              </div>
              <p 
                className="text-gray-600 outline-none w-full min-h-[1.5rem]" 
                contentEditable 
                suppressContentEditableWarning
                onBlur={(e) => updateField('description', e.currentTarget.textContent || '')}
              >
                {project.description || 'Add a description...'}
              </p>
            </div>
          </div>

          {/* Views Tabs */}
          <div className="flex items-center gap-6 border-b border-gray-200 mb-8 overflow-x-auto relative">
            <button 
                onClick={() => setActiveView('kanban')}
                className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeView === 'kanban' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
                <LayoutPanelLeft size={16} />
                Tasks / Kanban
            </button>
            <button 
                onClick={() => setActiveView('docs')}
                className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeView === 'docs' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
                <StickyNote size={16} />
                Docs
            </button>
            <button 
                onClick={() => setActiveView('canvas')}
                className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeView === 'canvas' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
                <PenTool size={16} />
                Whiteboard Canvas
            </button>
          </div>

          {/* Render Views */}
          <div className="min-h-[500px] border border-gray-100 rounded-lg bg-gray-50">
            {activeView === 'kanban' && (
                <div className="p-4 h-full relative">
                    <KanbanBoard project={project} hideHeader={true} />
                </div>
            )}
            {activeView === 'docs' && (
                <DocsView projectId={String(project.id)} />
            )}
            {activeView === 'canvas' && (
                <div className="absolute inset-0 bg-white z-50">
                    <div className="flex justify-between items-center px-4 py-3 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100">
                        <button
                        onClick={() => setActiveView('kanban')}
                        className="flex items-center gap-1.5 text-sm text-gray-700 font-bold hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors border border-gray-200 shadow-sm"
                        >
                        <ArrowLeft size={16} />
                        <span>Back to {(project as any).title || (project as any).name || 'Project'}</span>
                        </button>
                    </div>
                    {/* Integrated Canvas */}
                    <div className="w-full h-[calc(100vh-60px)] relative">
                        <CanvasView projectId={String(project.id)} />
                    </div>
                </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};


