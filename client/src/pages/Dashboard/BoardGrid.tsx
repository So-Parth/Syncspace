import React, { useState } from 'react';

export const BoardGrid = () => {
    const [checklist, setChecklist] = useState([
        { id: 1, text: "Map out hover state offsets", done: true },
        { id: 2, text: "Define button click animation (flatten)", done: true },
        { id: 3, text: "Apply 2% noise texture to primary blocks", done: true },
        { id: 4, text: "Integrate Material Symbols icon logic", done: false },
        { id: 5, text: "Final audit on WCAG color contrast", done: false },
    ]);
    const [description, setDescription] = useState("The interaction model needs to reflect the high-contrast Neo-Brutalist style. All buttons should have a 4px offset shadow that collapses on click. Ensure we use the Primary Pink (#b42c76) for success states and the Tertiary Yellow for high-priority highlights. \n\nKey focus: Tactile response for every hover state.");

    const completedCount = checklist.filter(c => c.done).length;
    const totalCount = checklist.length;
    const progressPercent = Math.round((completedCount / totalCount) * 100);

    const toggleCheck = (id: number) => {
        setChecklist(prev => prev.map(c => c.id === id ? { ...c, done: !c.done } : c));
    };

    return (
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-8">
                {/* Breadcrumbs & Status */}
                <div className="flex items-center gap-4">
                    <span className="bg-[#f8ce2a] text-[#574600] px-3 py-1 border-2 border-black rounded-full text-xs font-bold uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">In Progress</span>
                    <div className="h-[2px] w-8 bg-black"></div>
                    <span className="font-headline font-bold text-slate-500 uppercase text-xs tracking-tighter">Project Alpha / Design System</span>
                </div>

                {/* Task Header */}
                <div className="space-y-4">
                    <h1 className="font-headline text-5xl lg:text-7xl font-black tracking-tighter leading-none text-[#3b391c]">
                        Finalize <span className="text-[#b42c76] italic">Pop-Art</span> Interaction States
                    </h1>
                </div>

                {/* Description Area */}
                <div className="bg-[#3b391c] text-white p-8 rounded-xl border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] grainy relative">
                    <h3 className="font-headline text-lg mb-4 text-[#f8ce2a]">Description</h3>
                    <textarea 
                        className="w-full bg-transparent border-none focus:ring-0 text-lg leading-relaxed font-body placeholder-slate-400 min-h-[200px]" 
                        placeholder="Add a detailed description here..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <div className="absolute top-4 right-4 text-slate-500 opacity-50 select-none">
                        <span className="material-symbols-outlined">edit</span>
                    </div>
                </div>

                {/* Subtasks List */}
                <div className="space-y-6">
                    <div className="flex justify-between items-end">
                        <div>
                            <h3 className="font-headline text-2xl font-black uppercase tracking-tight">Checklist</h3>
                            <p className="text-sm font-label text-slate-500">{completedCount} of {totalCount} subtasks completed</p>
                        </div>
                        <div className="text-right">
                            <span className="font-headline font-black text-3xl text-[#b42c76]">{progressPercent}%</span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-6 bg-[#f6f0bc] border-2 border-black rounded-full overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div className="h-full bg-[#b42c76] border-r-2 border-black transition-all" style={{ width: `${progressPercent}%` }}></div>
                    </div>

                    <div className="grid gap-3">
                        {checklist.map(item => (
                            <div 
                                key={item.id} 
                                onClick={() => toggleCheck(item.id)}
                                className="flex items-center gap-4 bg-white p-4 border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer select-none"
                            >
                                <div className={`w-6 h-6 border-2 border-black rounded flex items-center justify-center transition-colors ${item.done ? 'bg-[#b42c76]' : 'bg-white'}`}>
                                    {item.done && <span className="material-symbols-outlined text-white text-sm" style={{fontVariationSettings: "'FILL' 1"}}>check</span>}
                                </div>
                                <span className={`font-label font-bold flex-1 transition-all ${item.done ? 'line-through text-slate-400' : 'text-black'}`}>
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Sidebar Metadata */}
            <aside className="w-full lg:w-80 space-y-6">
                <div className="bg-[#f6f0bc] border-2 border-black p-6 rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-8">
                    {/* Assignee */}
                    <div className="space-y-3">
                        <label className="font-headline text-xs font-black uppercase tracking-widest text-[#696545]">Assignee</label>
                        <div className="flex items-center gap-3 bg-[#3b391c] p-2 pr-4 rounded-full border-2 border-black">
                            <img alt="Alex Rivera" className="w-8 h-8 rounded-full border-2 border-white" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvweMl-lTZygLAMWyRj2dlG0bZt8uUwmOoXeNwlUtsMZpcsSAZHEJQQ6CrBGxbPgCL7nrJdBQ6e99sdcp4ixJdiBMVGVO2sooNFMibf-S4_YRmN-t_CrLhV4ombc0jwqg-wf92SGLc7cTQNrhOE3L-p0E4qInanJc0T7x7ujqDtDYIhGaZDw6mdqofhV-oOMqtPClEFP64x7739oftmC9yoQ3ow9ZvGWIUv6gyrxjqrbJOmm-zf646po1l8tOT-UAbxtE5kDtgP0u-" />
                            <span className="text-white font-label font-bold text-sm">Alex Rivera</span>
                        </div>
                    </div>

                    {/* Due Date */}
                    <div className="space-y-3">
                        <label className="font-headline text-xs font-black uppercase tracking-widest text-[#696545]">Due Date</label>
                        <div className="bg-[#3b391c] text-white p-3 rounded-xl border-2 border-black flex items-center gap-3">
                            <span className="material-symbols-outlined text-[#94dbff]">calendar_today</span>
                            <span className="font-label font-bold">Oct 24, 2023</span>
                        </div>
                    </div>

                    {/* Priority */}
                    <div className="space-y-3">
                        <label className="font-headline text-xs font-black uppercase tracking-widest text-[#696545]">Priority</label>
                        <div className="flex flex-wrap gap-2">
                            <span className="bg-[#f74b6d] text-[#510017] border-2 border-black px-4 py-1 rounded-full text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">High</span>
                            <span className="bg-slate-200 text-slate-400 border-2 border-black/10 px-4 py-1 rounded-full text-xs font-black uppercase">Medium</span>
                            <span className="bg-slate-200 text-slate-400 border-2 border-black/10 px-4 py-1 rounded-full text-xs font-black uppercase">Low</span>
                        </div>
                    </div>

                    {/* Labels */}
                    <div className="space-y-3">
                        <label className="font-headline text-xs font-black uppercase tracking-widest text-[#696545]">Labels</label>
                        <div className="flex flex-wrap gap-2">
                            <span className="bg-[#94dbff] text-[#004d67] border-2 border-black px-3 py-1 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Interface</span>
                            <span className="bg-[#ff6cb4] text-[#4a002c] border-2 border-black px-3 py-1 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Design-System</span>
                            <span className="bg-white border-2 border-black px-3 py-1 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1 cursor-pointer hover:bg-gray-50">
                                <span className="material-symbols-outlined text-[14px]">add</span>
                                Add Label
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 space-y-3">
                        <button className="w-full bg-[#006d8f] text-white py-4 rounded-xl border-2 border-black font-headline font-black uppercase tracking-tighter shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] transition-all flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined">send</span>
                            Update Task
                        </button>
                        <button className="w-full bg-white text-black py-4 rounded-xl border-2 border-black font-headline font-black uppercase tracking-tighter shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] transition-all">
                            Archive Task
                        </button>
                    </div>
                </div>

                {/* Meta Info Card */}
                <div className="bg-[#3b391c] text-white p-6 rounded-xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(180,44,118,1)] grainy">
                    <div className="flex items-center gap-2 text-[#ff6cb4] mb-4">
                        <span className="material-symbols-outlined">info</span>
                        <span className="font-headline font-bold uppercase text-xs tracking-widest">Task Activity</span>
                    </div>
                    <ul className="space-y-4">
                        <li className="flex gap-3 text-xs">
                            <div className="w-1.5 h-1.5 bg-[#ff6cb4] rounded-full mt-1 shrink-0"></div>
                            <p><span className="font-bold text-[#ff6cb4]">Alex Rivera</span> changed status to "In Progress" <br/><span className="text-slate-500">2 hours ago</span></p>
                        </li>
                        <li className="flex gap-3 text-xs">
                            <div className="w-1.5 h-1.5 bg-slate-500 rounded-full mt-1 shrink-0"></div>
                            <p><span className="font-bold text-white">System</span> created task <br/><span className="text-slate-500">Oct 20, 2023</span></p>
                        </li>
                    </ul>
                </div>
            </aside>
        </div>
    );
};
