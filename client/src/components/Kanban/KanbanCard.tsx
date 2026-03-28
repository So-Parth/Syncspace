import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, MessageSquare } from 'lucide-react';
import type { KanbanTask } from './types';

interface KanbanCardProps {
  task: KanbanTask;
  onEdit?: (task: KanbanTask) => void;
}

const priorityColors: Record<string, string> = {
  low: 'bg-gray-200 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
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
        bg-white rounded-lg p-3 shadow-sm border border-gray-200
        hover:shadow-md hover:border-gray-300 transition-all cursor-grab
        ${isDragging ? 'ring-2 ring-cyan-400' : ''}
      `}
    >
      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.labels.slice(0, 3).map((label, i) => (
            <span
              key={i}
              className="px-2 py-0.5 text-xs rounded-full bg-cyan-100 text-cyan-700"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h4 className="font-medium text-gray-900 text-sm mb-2 line-clamp-2">
        {task.title}
      </h4>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          {/* Priority */}
          {task.priority && (
            <span className={`px-1.5 py-0.5 rounded text-xs ${priorityColors[task.priority] || priorityColors.medium}`}>
              {task.priority}
            </span>
          )}
          
          {/* Due Date */}
          {dueInfo && (
            <span className={`flex items-center gap-1 ${dueInfo.isOverdue ? 'text-red-500' : ''}`}>
              <Calendar size={12} />
              {dueInfo.formatted}
            </span>
          )}

          {/* Comment Count */}
          {task.commentCount != null && task.commentCount > 0 && (
            <span className="flex items-center gap-0.5 text-gray-400">
              <MessageSquare size={12} />
              {task.commentCount}
            </span>
          )}
        </div>

        {/* Assignee */}
        {task.assigneeName && (
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-[10px] font-medium" title={task.assigneeName}>
            {task.assigneeName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};
