import React, { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { TaskModal } from './TaskModal';
import type { Project } from '../../components/Kanban/types';
import { getTasks, saveTask, deleteTask as localDeleteTask } from '../../services/store';
import * as apiService from '../../services/apiService';
import { v4 as uuidv4 } from 'uuid';

interface KanbanBoardProps {
  project: Project;
  workspaceId?: number;
  hideHeader?: boolean;
}

const BOARD_STATUSES = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'completed', title: 'Completed' },
];

export const KanbanBoard = ({ project, workspaceId, hideHeader = false }: KanbanBoardProps) => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<any | null>(null);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskStatus, setNewTaskStatus] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const loadTasks = () => {
    // Always load from local store first (fast, offline)
    const localTasks = getTasks(String(project.id));
    setTasks(localTasks);
    setLoading(false);

    // Then try to refresh from API in background
    fetch(`${apiService.getAPIUrl()}/api/projects/${project.id}/tasks`, { headers: apiService.getAuthHeaders() })
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data && Array.isArray(data) && data.length > 0) setTasks(data); })
      .catch(() => {/* silent — local data already shown */});
  };

  useEffect(() => {
    loadTasks();
  }, [project.id]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const sourceTask = tasks.find(t => t.id === active.id);
    if (!sourceTask) return;

    const overIdStr = String(over.id);
    let targetStatus: string;
    if (overIdStr.startsWith('column-')) {
      targetStatus = overIdStr.replace('column-', '');
    } else {
      const targetTask = tasks.find(t => t.id === overIdStr);
      if (!targetTask) return;
      targetStatus = targetTask.status || 'todo';
    }

    const targetStatusTasks = tasks
      .filter(t => t.status === targetStatus && t.id !== active.id)
      .sort((a, b) => a.position - b.position);

    let newPosition = overIdStr.startsWith('column-')
      ? targetStatusTasks.length
      : Math.max(0, targetStatusTasks.findIndex(t => t.id === overIdStr));

    const updatedTask = { ...sourceTask, status: targetStatus, position: newPosition };
    targetStatusTasks.splice(newPosition, 0, updatedTask);
    targetStatusTasks.forEach((t, i) => (t.position = i));

    const otherTasks = tasks.filter(t => t.id !== active.id && t.status !== targetStatus);
    setTasks([...otherTasks, ...targetStatusTasks]);

    // Persist to local store
    saveTask({ ...updatedTask, order: newPosition });

    // Try to sync to API (non-blocking)
    apiService.updateTask(updatedTask.id, { status: targetStatus, position: newPosition }).catch(() => {});
  };

  const handleAddTask = (status: string) => {
    setNewTaskStatus(status);
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setNewTaskStatus(null);
    setShowTaskModal(true);
  };

  const handleSaveTask = async (taskData: any) => {
    if (editingTask) {
      const updated = { ...editingTask, ...taskData, updatedAt: Date.now() };
      saveTask(updated);
      apiService.updateTask(editingTask.id, taskData).catch(() => {});
    } else if (newTaskStatus) {
      const newTask = {
        id: uuidv4(),
        projectId: String(project.id),
        title: taskData.title || 'New Task',
        description: taskData.description || '',
        status: (newTaskStatus || 'todo') as 'todo' | 'in_progress' | 'completed',
        priority: (taskData.priority || 'medium') as 'low' | 'medium' | 'high' | 'urgent',
        assignee: taskData.assignee || '',
        dueDate: taskData.dueDate || '',
        tags: taskData.tags || [],
        position: tasks.filter(t => t.status === newTaskStatus).length,
        order: tasks.filter(t => t.status === newTaskStatus).length,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      saveTask(newTask);
      apiService.createTask({
        title: newTask.title,
        description: newTask.description,
        project_id: project.id,
        status: newTaskStatus,
        priority: newTask.priority,
        dueDate: newTask.dueDate,
      }).catch(() => {});
    }
    setShowTaskModal(false);
    loadTasks();
  };

  const handleDeleteTask = async (taskId: string) => {
    localDeleteTask(taskId);
    apiService.deleteTask(taskId).catch(() => {});
    setShowTaskModal(false);
    loadTasks();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-gray-800 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pt-0">
      {!hideHeader && (
        <div className="flex items-center justify-between mb-6 px-1">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase px-2 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">Mission Command</span>
            </div>
            <h1 className="text-3xl font-headline font-black text-black tracking-tight uppercase italic">{project.title}</h1>
            <p className="text-xs font-bold text-slate-500 max-w-2xl mt-1 leading-relaxed">{project.description || 'No mission objective described.'}</p>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex-1 overflow-x-auto min-h-[480px]">
          <div className="flex gap-5 pb-6">
            {BOARD_STATUSES.map(statusCol => (
              <KanbanColumn
                key={statusCol.id}
                id={statusCol.id}
                title={statusCol.title}
                tasks={tasks.filter(t => t.status === statusCol.id)}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask as any}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeTask && <KanbanCard task={activeTask as any} />}
        </DragOverlay>
      </DndContext>

      {showTaskModal && (
        <TaskModal
          task={editingTask as any}
          workspaceId={workspaceId}
          onSave={handleSaveTask as any}
          onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
          onClose={() => setShowTaskModal(false)}
        />
      )}
    </div>
  );
};
