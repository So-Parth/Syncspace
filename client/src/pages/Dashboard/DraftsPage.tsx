import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderOpen, Layers, Sparkles, Wand2, Palette } from 'lucide-react';

export const DraftsPage = () => {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<any[]>([]);

  useEffect(() => {
    // Generate some beautiful mock drafts based on local sandbox whiteboard nodes
    const localDrafts = [
      { id: 'creative-flow-1', title: 'Creative Brainwaves Mindmap', elementsCount: 14, lastEdited: '2 hours ago', bg: 'bg-emerald-100', icon: 'mindmap', border: 'border-emerald-500' },
      { id: 'retro-grid-v2', title: 'Operational Sprint Retro', elementsCount: 22, lastEdited: 'Yesterday', bg: 'bg-amber-100', icon: 'retro', border: 'border-amber-500' },
      { id: 'userflow-mvp', title: 'MVP Sector User Journey Map', elementsCount: 8, lastEdited: '3 days ago', bg: 'bg-[#fffae1]', icon: 'userflow', border: 'border-pink-500' }
    ];
    setDrafts(localDrafts);
  }, []);

  return (
    <div className="max-w-5xl mx-auto pb-12 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-black/10 pb-5 mb-8">
        <div>
          <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] inline-block">Draft Workspace</span>
          <h1 className="text-3xl font-headline font-black text-black uppercase tracking-tight italic mt-1">Creative Slate Drafts</h1>
          <p className="text-xs font-bold text-slate-500 mt-1">Manage single-user offline vector sandboxes and design templates.</p>
        </div>

        <button
          onClick={() => navigate('/board/demo')}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#f8ce2a] text-[#574600] border-2 border-black rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none font-headline font-black text-xs uppercase tracking-wider transition-all select-none cursor-pointer"
        >
          <Plus size={16} className="stroke-[3]" />
          Launch Whiteboard Sandbox
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Dynamic Draft Cards */}
        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] transition-all flex flex-col justify-between min-h-[190px]"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2.5 py-0.5 border-2 border-black text-[8px] font-black uppercase tracking-wider rounded ${draft.bg} text-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]`}>
                  Draft // local
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono italic">
                  {draft.lastEdited}
                </span>
              </div>

              <h2 className="text-lg font-headline font-black text-black uppercase tracking-tight leading-snug hover:text-[#b42c76] transition-colors cursor-pointer select-none mb-2" onClick={() => navigate('/board/demo')}>
                {draft.title}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Layers size={11} />
                {draft.elementsCount} Vector Shapes Loaded
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 mt-5 select-none pt-3 border-t border-dashed border-black/10">
              <span className="text-[9px] font-black text-[#574600] uppercase tracking-wide flex items-center gap-1 select-none">
                <Sparkles size={11} className="text-amber-500" />
                V2 UNICORN PROTOCOL active
              </span>
              <button
                onClick={() => navigate('/board/demo')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-[#b42c76] border border-black rounded-lg text-[9px] font-headline font-bold uppercase tracking-wider active:translate-y-[0.5px] transition-all cursor-pointer select-none shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] hover:shadow-none"
              >
                <FolderOpen size={11} />
                Load Canvas
              </button>
            </div>
          </div>
        ))}

        {/* Empty Draft Container sticker */}
        <div className="bg-[#fffae1] border-2 border-dashed border-black/30 rounded-xl p-5 flex flex-col justify-center items-center text-center min-h-[190px]">
          <Wand2 className="text-[#b42c76] mb-2 stroke-[2] animate-bounce" size={24} />
          <h3 className="font-headline font-black text-xs uppercase tracking-wider text-black">Explored all slates?</h3>
          <p className="text-[10px] font-bold text-slate-400 max-w-[200px] mt-1">Initialize sandbox vectors or convert projects to creative whiteboards.</p>
        </div>
      </div>
    </div>
  );
};
