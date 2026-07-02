import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import type { KanbanTask } from './types';

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: KanbanTask[];
  onAddTask: (status: string) => void;
  onEditTask: (task: KanbanTask) => void;
}

export const KanbanColumn = ({ id, title, tasks, onAddTask, onEditTask }: KanbanColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${id}`,
  });

  return (
    <div
      className={`
        flex-shrink-0 w-[18rem] rounded-md p-1.5 flex flex-col transition-colors
        ${isOver ? 'bg-gray-100' : ''}
      `}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm text-gray-800 line-clamp-1">{title}</h3>
          <span className="text-xs font-medium text-gray-400 bg-gray-100 px-1.5 rounded-full min-w-[20px] text-center">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onAddTask(id)}
            className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Tasks Container */}
      <div
        ref={setNodeRef}
        className="space-y-2.5 min-h-[150px] pb-2"
      >
        <SortableContext
          items={tasks.map(t => `task-${t.id}`)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};
