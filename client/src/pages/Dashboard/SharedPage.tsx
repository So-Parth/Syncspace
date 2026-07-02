import { getAPIUrl, getAuthHeaders } from '../../services/apiService';
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Share2, Layers, FolderHeart, Calendar, Compass, ExternalLink } from 'lucide-react';

const API_URL = getAPIUrl();

interface Board {
  id: number;
  name: string;
  isPublic: boolean;
  lastEdited?: string;
  ownerName?: string;
  ownerEmail?: string;
}

export const SharedPage = () => {
  const navigate = useNavigate();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const MOCK_BOARDS: Board[] = [
    { id: 1, name: 'SyncSpace Platform v2 — Whiteboard', isPublic: false, lastEdited: '2 hours ago', ownerName: 'Parth S.', ownerEmail: 'parth@syncspace.io' },
    { id: 2, name: 'Marketing Campaign Q3 — Strategy Map', isPublic: true, lastEdited: '1 day ago', ownerName: 'Aria Mehta', ownerEmail: 'aria@syncspace.io' },
    { id: 3, name: 'AI Co-Pilot — Architecture Diagram', isPublic: false, lastEdited: '3 days ago', ownerName: 'Dev Team', ownerEmail: 'dev@syncspace.io' },
  ];

  const fetchSharedBoards = useCallback(async (signal?: AbortSignal) => {
    if (localStorage.getItem('token') === 'bypass-demo-token') {
      setBoards(MOCK_BOARDS);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/api/boards`, { headers: getAuthHeaders(), signal });
      if (res.status === 401) { navigate('/login'); return; }
      if (res.ok) {
        const data = await res.json();
        setBoards(data.length > 0 ? data : MOCK_BOARDS);
      } else {
        setBoards(MOCK_BOARDS);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      // Offline: show mock boards
      setBoards(MOCK_BOARDS);
    } finally {
      if (!signal || !signal.aborted) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSharedBoards(controller.signal);
    return () => controller.abort(); // fixed: abort cleanup
  }, [fetchSharedBoards]);

  return (
    <div className="max-w-5xl mx-auto pb-12 select-none">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-black/10 pb-5 mb-8">
        <div>
          <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] inline-block">Distributed Vector Nodes</span>
          <h1 className="text-3xl font-headline font-black text-black uppercase tracking-tight italic mt-1">Shared with Me</h1>
          <p className="text-xs font-bold text-slate-500 mt-1">Access mutual team drawing sketches, wireframes, and vector board systems.</p>
        </div>

        <button
          onClick={() => fetchSharedBoards()}
          className="px-4 py-2 bg-white text-black border-2 border-black rounded-lg text-xs font-headline font-black uppercase tracking-wider shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:translate-y-[-0.5px] active:translate-y-[0.5px] active:shadow-none transition-all cursor-pointer"
        >
          Resync Node Directory
        </button>
      </div>

      {error && (
        <div className="bg-red-300 border-2 border-black p-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-xl flex items-center gap-3 mb-8">
          <p className="text-black font-extrabold text-xs uppercase tracking-wider">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20 bg-white border-2 border-black rounded-xl shadow-[5px_5px_0px_rgba(0,0,0,1)]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
        </div>
      ) : boards.length === 0 ? (
        <div className="bg-white border-2 border-black p-12 text-center rounded-xl shadow-[5px_5px_0px_rgba(0,0,0,1)]">
          <Share2 className="mx-auto text-black mb-4 stroke-[1.5] animate-pulse" size={44} />
          <h2 className="text-xl font-headline font-black text-black uppercase tracking-tight mb-2">No Shared Boards Registered</h2>
          <p className="text-xs font-bold text-slate-500 max-w-sm mx-auto leading-relaxed">
            Other operatives haven't shared access coordinates with your clearance profile yet. Request a share link or workspace invitation!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board) => (
            <div
              key={board.id}
              className="bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] transition-all flex flex-col justify-between min-h-[190px]"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="px-2 py-0.5 border-2 border-black text-[7px] font-black uppercase tracking-widest rounded bg-cyan-300 text-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">
                     Shared Node
                  </span>
                  <span className="text-[10px] font-mono text-black/40 font-extrabold">
                     B_ID: {board.id}
                  </span>
                </div>

                <h2 
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="text-lg font-headline font-black text-black uppercase tracking-tight leading-snug cursor-pointer hover:text-[#b42c76] transition-colors mb-2 select-none"
                >
                  {board.name || 'Untitled Whiteboard Vector'}
                </h2>
                
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1 mt-1">
                  <Compass size={11} className="stroke-[2.5]" />
                  Sector: {board.isPublic ? 'Public Clearance' : 'Authorized Personnel Only'}
                </p>
              </div>

              {/* Footer user indicators */}
              <div className="mt-5 pt-3 border-t border-dashed border-black/10 flex items-center justify-between select-none">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-[#f8ce2a] border border-black flex items-center justify-center text-[8px] font-black text-black flex-shrink-0">
                    {board.ownerName?.charAt(0)?.toUpperCase() || 'OP'}
                  </div>
                  <span className="text-[9px] font-bold text-black/60 truncate font-mono">
                    Owner: {board.ownerName || 'Operative'}
                  </span>
                </div>
                
                <button
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-black text-white hover:bg-[#b42c76] text-[8px] font-headline font-bold uppercase tracking-wider border border-black rounded-lg shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all active:translate-y-[0.5px] cursor-pointer"
                >
                  Join Board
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
