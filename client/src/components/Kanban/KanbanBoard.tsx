import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import { Plus, Settings } from 'lucide-react';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { TaskModal } from './TaskModal';
import type { KanbanColumn as ColumnType, KanbanTask, Goal } from './types';

interface KanbanBoardProps {
  goal: Goal;
  workspaceId?: number;
}

const API_URL = 'http://localhost:3000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

export const KanbanBoard = ({ goal, workspaceId }: KanbanBoardProps) => {
  const [columns, setColumns] = useState<ColumnType[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskColumnId, setNewTaskColumnId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  // Load columns and tasks
  useEffect(() => {
    loadData();
  }, [goal.id]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Fetch columns
      const colRes = await fetch(`${API_URL}/api/goals/${goal.id}/columns`, {
        headers: getAuthHeaders(),
      });
      const columnsData: ColumnType[] = await colRes.json();

      // Fetch tasks
      const tasksRes = await fetch(`${API_URL}/api/goals/${goal.id}/tasks`, {
        headers: getAuthHeaders(),
      });
      const tasksData: KanbanTask[] = await tasksRes.json();

      // Group tasks by column
      const columnsWithTasks = columnsData.map(col => ({
        ...col,
        tasks: tasksData
          .filter(t => t.columnId === col.id)
          .sort((a, b) => a.position - b.position),
      }));

      setColumns(columnsWithTasks);
    } catch (err) {
      console.error('Failed to load kanban data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const taskId = Number(String(active.id).replace('task-', ''));
    
    for (const col of columns) {
      const task = col.tasks.find(t => t.id === taskId);
      if (task) {
        setActiveTask(task);
        break;
      }
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = Number(String(active.id).replace('task-', ''));
    const overId = String(over.id);

    // Find source column
    let sourceCol: ColumnType | undefined;
    let sourceTask: KanbanTask | undefined;
    for (const col of columns) {
      const task = col.tasks.find(t => t.id === activeId);
      if (task) {
        sourceCol = col;
        sourceTask = task;
        break;
      }
    }

    if (!sourceCol || !sourceTask) return;

    // Determine target column
    let targetColId: number;
    if (overId.startsWith('column-')) {
      targetColId = Number(overId.replace('column-', ''));
    } else if (overId.startsWith('task-')) {
      const overTaskId = Number(overId.replace('task-', ''));
      const targetCol = columns.find(c => c.tasks.some(t => t.id === overTaskId));
      if (!targetCol) return;
      targetColId = targetCol.id;
    } else {
      return;
    }

    const targetCol = columns.find(c => c.id === targetColId);
    if (!targetCol) return;

    // Calculate new position
    let newPosition = 0;
    if (overId.startsWith('task-')) {
      const overTaskId = Number(overId.replace('task-', ''));
      const overIndex = targetCol.tasks.findIndex(t => t.id === overTaskId);
      newPosition = overIndex >= 0 ? overIndex : targetCol.tasks.length;
    } else {
      newPosition = targetCol.tasks.length;
    }

    // Update locally
    const newColumns = columns.map(col => {
      if (col.id === sourceCol!.id) {
        return {
          ...col,
          tasks: col.tasks.filter(t => t.id !== activeId),
        };
      }
      if (col.id === targetColId) {
        const newTask = { ...sourceTask!, columnId: targetColId, position: newPosition };
        const newTasks = [...col.tasks.filter(t => t.id !== activeId)];
        newTasks.splice(newPosition, 0, newTask);
        return { ...col, tasks: newTasks };
      }
      return col;
    });
    setColumns(newColumns);

    // Update on server
    try {
      await fetch(`${API_URL}/api/tasks/${activeId}/move`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ columnId: targetColId, position: newPosition }),
      });
    } catch (err) {
      console.error('Failed to move task:', err);
      loadData(); // Reload on error
    }
  };

  const handleAddTask = (columnId: number) => {
    setNewTaskColumnId(columnId);
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task: KanbanTask) => {
    setEditingTask(task);
    setNewTaskColumnId(null);
    setShowTaskModal(true);
  };

  const handleSaveTask = async (taskData: Partial<KanbanTask>) => {
    try {
      if (editingTask) {
        // Update existing
        await fetch(`${API_URL}/api/tasks/${editingTask.id}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(taskData),
        });
      } else if (newTaskColumnId) {
        // Create new
        await fetch(`${API_URL}/api/columns/${newTaskColumnId}/tasks`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ ...taskData, goalId: goal.id }),
        });
      }
      setShowTaskModal(false);
      loadData();
    } catch (err) {
      console.error('Failed to save task:', err);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await fetch(`${API_URL}/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      setShowTaskModal(false);
      loadData();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleAddColumn = async () => {
    try {
      await fetch(`${API_URL}/api/goals/${goal.id}/columns`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: 'New Column',
          position: columns.length,
        }),
      });
      loadData();
    } catch (err) {
      console.error('Failed to add column:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{goal.title}</h1>
          <p className="text-sm text-gray-500">{goal.description || 'No description'}</p>
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-lg">
          <Settings size={20} className="text-gray-500" />
        </button>
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-4 pb-4 min-h-full">
            {columns.map(column => (
              <KanbanColumn
                key={column.id}
                column={column}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
              />
            ))}

            {/* Add Column Button */}
            <button
              onClick={handleAddColumn}
              className="flex-shrink-0 w-72 h-12 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 transition-colors"
            >
              <Plus size={20} />
              Add column
            </button>
          </div>
        </div>

        <DragOverlay>
          {activeTask && <KanbanCard task={activeTask} />}
        </DragOverlay>
      </DndContext>

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          task={editingTask}
          workspaceId={workspaceId}
          onSave={handleSaveTask}
          onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
          onClose={() => setShowTaskModal(false)}
        />
      )}
    </div>
  );
};
