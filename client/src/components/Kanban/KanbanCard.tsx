import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar } from 'lucide-react';
import type { KanbanTask } from './types';

interface KanbanCardProps {
  task: KanbanTask;
  onEdit?: (task: KanbanTask) => void;
}

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-50 text-blue-600',
  high: 'bg-orange-50 text-orange-600',
  urgent: 'bg-red-50 text-red-600',
};

export const KanbanCard = ({ task, onEdit }: KanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `task-${task.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const now = new Date();
    const isOverdue = date < now;
    const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { formatted, isOverdue };
  };

  const dueInfo = formatDate(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onEdit?.(task)}
      className={`
        bg-white rounded-md p-3 border border-gray-200 shadow-sm
        hover:shadow hover:border-gray-300 transition-all cursor-grab active:cursor-grabbing group outline-none
        ${isDragging ? 'ring-2 ring-gray-400/50 shadow-lg' : ''}
      `}
    >
      {/* Title */}
      <h4 className="font-medium text-sm text-gray-900 mb-3 line-clamp-2 leading-tight">
        {task.title}
      </h4>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex flex-wrap items-center gap-2">
          {/* Priority */}
          {task.priority && (
            <span className={`px-1.5 py-0.5 rounded-sm font-medium text-[10px] lowercase ${priorityColors[task.priority] || priorityColors.medium}`}>
              {task.priority}
            </span>
          )}
          
          {/* Due Date */}
          {dueInfo && (
            <span className={`flex items-center gap-1 ${dueInfo.isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
              <Calendar size={12} />
              <span className="text-[11px]">{dueInfo.formatted}</span>
            </span>
          )}
        </div>

        {/* Assignee Avatar */}
        {task.assignee && (
          <div className="flex -space-x-1 shrink-0 ml-2">
            <div 
              className="w-5 h-5 rounded-full border border-white bg-gray-900 text-white flex items-center justify-center font-medium text-[9px] uppercase shadow-sm"
              title={task.assignee}
            >
              {task.assignee.substring(0, 2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
