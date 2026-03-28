import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, MoreHorizontal } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import type { KanbanColumn as ColumnType, KanbanTask } from './types';

interface KanbanColumnProps {
  column: ColumnType;
  onAddTask: (columnId: number) => void;
  onEditTask: (task: KanbanTask) => void;
  onEditColumn?: (column: ColumnType) => void;
}

export const KanbanColumn = ({ column, onAddTask, onEditTask, onEditColumn }: KanbanColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
  });

  return (
    <div
      className={`
        flex-shrink-0 w-72 bg-gray-100 rounded-xl p-3
        ${isOver ? 'ring-2 ring-cyan-400 bg-cyan-50' : ''}
      `}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: column.color || '#94a3b8' }}
          />
          <h3 className="font-semibold text-gray-900">{column.title}</h3>
          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
            {column.tasks.length}
          </span>
        </div>
        <button
          onClick={() => onEditColumn?.(column)}
          className="p-1 hover:bg-gray-200 rounded transition-colors"
        >
          <MoreHorizontal size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Tasks Container */}
      <div
        ref={setNodeRef}
        className="space-y-2 min-h-[100px]"
      >
        <SortableContext
          items={column.tasks.map(t => `task-${t.id}`)}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map((task) => (
            <KanbanCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </SortableContext>
      </div>

      {/* Add Task Button */}
      <button
        onClick={() => onAddTask(column.id)}
        className="w-full mt-2 py-2 flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
      >
        <Plus size={16} />
        <span className="text-sm">Add task</span>
      </button>
    </div>
  );
};
