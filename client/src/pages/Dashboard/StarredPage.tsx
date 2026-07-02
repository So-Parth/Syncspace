import { getAPIUrl } from '../../services/apiService';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Flame, ExternalLink, Calendar, HelpCircle, Layers } from 'lucide-react';

const API_URL = getAPIUrl();

interface Board {
  id: number;
  name: string;
  isPublic: boolean;
  lastEdited?: string;
  elementsCount?: number;
}

export const StarredPage = () => {
  const navigate = useNavigate();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [starredIds, setStarredIds] = useState<number[]>([]);

  const fetchBoards = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/boards`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        signal
      });
      if (res.ok) {
        const data = await res.json();
        setBoards(data);
      }
    } catch (e: any) {
      if (e.name === 'AbortError') return;
      console.error(e);
    } finally {
      if (!signal || !signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    // Collect Starred indices from LocalStorage
    const saved = localStorage.getItem('starred_boards');
    if (saved) {
      try {
        setStarredIds(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse starred boards keys', e);
      }
    }
    fetchBoards(controller.signal);
    return () => controller.abort(); // fixed: abort cleanup
  }, []);

  const handleToggleStar = (id: number) => {
    let updated: number[] = [];
    if (starredIds.includes(id)) {
      updated = starredIds.filter(x => x !== id);
    } else {
      updated = [...starredIds, id];
    }
    setStarredIds(updated);
    localStorage.setItem('starred_boards', JSON.stringify(updated));
  };

  // Filter boards to show only starred ones
  const starredBoards = boards.filter(b => starredIds.includes(b.id));

  return (
    <div className="max-w-5xl mx-auto pb-12 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-black/10 pb-5 mb-8">
        <div>
          <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] inline-block">High Priority Nodes</span>
          <h1 className="text-3xl font-headline font-black text-black uppercase tracking-tight italic mt-1">Starred Boards</h1>
          <p className="text-xs font-bold text-slate-500 mt-1">Direct portal access keys to your bookmarked and starred sketches.</p>
        </div>

        <span className="bg-amber-300 text-amber-950 px-3.5 py-1.5 border-2 border-black rounded-xl text-[10px] font-headline font-black tracking-wider uppercase shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] select-none">
           ★ PRIMARY FAVORITES LOADED
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20 bg-white border-2 border-black rounded-xl shadow-[5px_5px_0px_rgba(0,0,0,1)]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
        </div>
      ) : starredBoards.length === 0 ? (
        <div className="bg-white border-2 border-black p-12 text-center rounded-xl shadow-[5px_5px_0px_rgba(0,0,0,1)]">
          <div className="w-16 h-16 bg-[#ffda44] border-2 border-black rounded-full shadow-[3px_3px_0px_rgba(0,0,0,1)] flex items-center justify-center mx-auto mb-6 transform rotate-[12deg]">
            <Star size={30} className="fill-black text-black stroke-[2]" />
          </div>
          <h2 className="text-xl font-headline font-black text-black uppercase tracking-tight mb-2">No Starred Boards</h2>
          <p className="text-xs font-bold text-slate-500 max-w-sm mx-auto leading-relaxed">
            Click the star element inside your dynamic Whiteboard Canvas dashboard list to save high-priority boards under this shortcut catalog!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {starredBoards.map((board) => (
            <div
              key={board.id}
              className="bg-[#fffdf4] border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] transition-all flex flex-col justify-between min-h-[190px]"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="px-2 py-0.5 border-2 border-black text-[7px] font-black uppercase tracking-widest rounded bg-[#f8ce2a] text-[#574600] shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                     <Star size={10} className="fill-current text-[#574600]" />
                     Starred Index
                  </span>
                  <button
                    onClick={() => handleToggleStar(board.id)}
                    className="text-amber-500 hover:text-black transition-colors"
                    title="Unstar board"
                  >
                    <Star size={16} className="fill-current" />
                  </button>
                </div>

                <h2 
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="text-lg font-headline font-black text-black uppercase tracking-tight leading-snug cursor-pointer hover:text-[#b42c76] transition-colors mb-2 select-none"
                >
                  {board.name || 'Untitled Whiteboard Vector'}
                </h2>
                
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1 mt-1">
                  <Flame size={11} className="text-rose-500" />
                  Node priority setting: IMMINENT
                </p>
              </div>

              {/* Loader controls */}
              <div className="mt-5 pt-3 border-t border-dashed border-black/10 flex items-center justify-between select-none">
                 <span className="text-[8.5px] font-bold text-black/50 font-mono">
                   COORDINATES: CL_NODE_{board.id}
                 </span>
                
                <button
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-[#b42c76] text-[8.5px] font-headline font-bold uppercase tracking-wider border border-black rounded-lg shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all active:translate-y-[0.5px] cursor-pointer"
                >
                  Edit Canvas
                  <ExternalLink size={8} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
