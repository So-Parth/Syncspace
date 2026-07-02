import React, { useState, useEffect } from 'react';
import type { KanbanTask } from './types';
import * as apiService from '../../services/apiService';

interface TaskModalProps {
  task?: KanbanTask | null;
  workspaceId?: number;
  onSave: (data: Partial<KanbanTask>) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const priorities = [
  { value: 'low', label: 'Low', color: 'bg-slate-200 text-slate-500 border-black/10' },
  { value: 'medium', label: 'Medium', color: 'bg-amber-200 text-amber-800 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' },
  { value: 'high', label: 'High', color: 'bg-orange-400 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' },
  { value: 'urgent', label: 'Urgent', color: 'bg-[#f74b6d] text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' },
];

export const TaskModal = ({ task, workspaceId, onSave, onDelete, onClose }: TaskModalProps) => {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate?.split('T')[0] || '');
  const [assigneeId, setAssigneeId] = useState<string | null>(task?.assigneeId as unknown as string || null);
  const [members, setMembers] = useState<any[]>([]);

  useEffect(() => {
    if (!workspaceId) return;
    let active = true;
    const fetchMembers = async () => {
      try {
        const res = await fetch(`${apiService.getAPIUrl()}/api/workspaces/${workspaceId}/members`, {
          headers: apiService.getAuthHeaders(),
        });
        if (res.ok && active) {
          const data = await res.json();
          setMembers(data);
        }
      } catch (err) {
        console.error('Failed to load workspace members in modal:', err);
      }
    };
    fetchMembers();
    return () => { active = false; };
  }, [workspaceId]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate || undefined,
      assigneeId: assigneeId as unknown as number || undefined,
    });
  };

  const selectedAssignee = members.find(m => String(m.userId) === String(assigneeId));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 lg:p-8" onClick={onClose}>
      <div 
        className="w-full h-full max-w-[1400px] max-h-[90vh] bg-[#fffbff] neo-grid border-4 border-black rounded-2xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col lg:flex-row overflow-hidden relative" 
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 z-50 w-10 h-10 bg-white border-2 border-black rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:bg-gray-100 hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <span className="material-symbols-outlined font-bold text-[20px]">close</span>
        </button>

        {/* Main Content Pane */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-12 space-y-8 lg:space-y-10 border-b-4 lg:border-b-0 lg:border-r-4 border-black bg-white/80">
          <div className="flex items-center gap-4">
            <span className="bg-[#f8ce2a] text-[#574600] px-3 py-1 border-2 border-black rounded-full text-xs font-bold uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              {task?.status?.replace('_', ' ') || 'New Task'}
            </span>
            <div className="h-[2px] w-8 bg-black"></div>
            <span className="font-headline font-bold text-slate-500 uppercase text-xs tracking-tighter">Task Reference</span>
          </div>
          
          <div className="space-y-2">
            <input 
              type="text" 
              value={title} 
              autoFocus
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="Task Title..."
              className="w-full bg-transparent border-none focus:ring-0 font-headline text-4xl lg:text-7xl font-black tracking-tighter leading-none text-black p-0 py-2 placeholder-black/20"
            />
          </div>

          <div className="bg-[#100f00] text-white p-6 lg:p-8 rounded-xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] grainy relative group">
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-headline text-lg text-[#f8ce2a] flex items-center gap-2">
                  <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>notes</span>
                  Description
               </h3>
               <span className="material-symbols-outlined text-slate-500 opacity-50 group-hover:opacity-100 transition-opacity">edit</span>
            </div>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-transparent border-none focus:ring-0 text-lg leading-relaxed font-body placeholder-slate-400 min-h-[160px] p-0 resize-y"
              placeholder="Add a detailed description here..."
            />
          </div>
        </main>

        {/* Right Sidebar Pane */}
        <aside className="w-full lg:w-[400px] bg-[#fffae1] p-6 lg:p-8 space-y-6 lg:space-y-8 overflow-y-auto shrink-0 relative">
          <div className="space-y-4">
            <label className="font-headline text-xs font-black uppercase tracking-widest text-slate-600">Assignee</label>
            <div className="flex items-center gap-3 bg-[#100f00] p-2 pr-4 rounded-full border-2 border-black max-w-max">
               <div className="w-8 h-8 rounded-full border-2 border-white bg-[#b42c76] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {selectedAssignee?.userName?.substring(0, 2) || (assigneeId ? '?' : 'UN')}
               </div>
               <select
                 value={assigneeId || ''}
                 onChange={(e) => setAssigneeId(e.target.value || null)}
                 className="bg-transparent border-none focus:ring-0 text-white font-label font-bold text-sm p-0 pr-6 outline-none"
               >
                 <option value="" className="text-black">Unassigned</option>
                 {members.map(m => (
                   <option key={m.userId} value={String(m.userId)} className="text-black">
                     {m.userName}
                   </option>
                 ))}
               </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="font-headline text-xs font-black uppercase tracking-widest text-slate-600">Timeline</label>
            <div className="bg-[#100f00] text-white p-3 rounded-xl border-2 border-black flex items-center gap-3 max-w-max shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined text-[#94dbff]">calendar_today</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-transparent border-none focus:ring-0 text-white p-0 font-label font-bold outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="p-5 bg-white border-4 border-black rounded-xl space-y-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="space-y-3">
              <label className="font-headline text-xs font-black uppercase tracking-widest text-slate-600">Priority</label>
              <div className="flex flex-wrap gap-2">
                 {priorities.map(p => (
                   <button 
                     key={p.value}
                     onClick={() => setPriority(p.value as 'low' | 'medium' | 'high' | 'urgent')}
                     className={`border-2 px-3 py-1.5 rounded-full text-xs font-black uppercase transition-all ${priority === p.value ? p.color : 'bg-white text-slate-400 border-black/10'}`}
                   >
                     {p.label}
                   </button>
                 ))}
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-3 pb-8 lg:pb-0">
             <button 
               onClick={() => handleSubmit()} 
               className="w-full bg-[#006d8f] text-white py-4 rounded-xl border-4 border-black font-headline font-black uppercase tracking-tighter shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all flex items-center justify-center gap-2 text-lg"
             >
               <span className="material-symbols-outlined font-bold">check_circle</span>
               {task ? 'Update Task' : 'Create Task'}
             </button>
             
             {onDelete && (
               <button 
                 onClick={onDelete} 
                 className="w-full bg-white text-red-600 py-3 rounded-xl border-4 border-black font-headline font-black uppercase tracking-tighter shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:bg-red-500 hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
               >
                 Archive / Delete
               </button>
             )}
          </div>
        </aside>
      </div>
    </div>
  );
};
