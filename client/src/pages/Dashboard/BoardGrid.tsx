import React, { useEffect, useState } from 'react';
import { MoreVertical, File, Plus, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Board {
    id: number;
    title: string;
    lastEdited: string;
    thumbnail: string | null;
}

const BoardCard = ({ id, title, lastEdited, thumbnail }: { id: number, title: string, lastEdited: string, thumbnail?: string }) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => navigate(`/board/${id}`)}
      className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer flex flex-col"
    >
      {/* THUMBNAIL */}
      <div className="h-40 bg-gray-100 relative overflow-hidden">
        {thumbnail ? (
           <img src={thumbnail} alt="preview" className="w-full h-full object-cover" />
        ) : (
           <div className="w-full h-full flex items-center justify-center text-gray-300">
             <File size={40} />
           </div>
        )}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-1 bg-white rounded-md shadow-sm border border-gray-200 hover:bg-gray-50">
             <Star size={14} className="text-gray-400" />
          </button>
        </div>
      </div>

      {/* FOOTER */}
      <div className="p-4 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{title}</h3>
          <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] font-bold">P</span>
            Edited {new Date(lastEdited).toLocaleDateString()}
          </p>
        </div>
        <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100">
          <MoreVertical size={16} />
        </button>
      </div>
    </div>
  );
};

// Template Card
const TemplateCard = ({ label, color, onClick }: { label: string, color: string, onClick?: () => void }) => (
    <div onClick={onClick} className="h-32 rounded-xl border border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer flex items-center justify-center flex-col gap-3 transition-all">
       <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center opacity-80`}>
         <Plus className="text-white" size={20} />
       </div>
       <span className="text-sm font-medium text-gray-600">{label}</span>
    </div>
);

export const BoardGrid = () => {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Helper to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://localhost:3000/api/boards', {
      headers: getAuthHeaders()
    })
        .then(res => {
          if (res.status === 401) {
            navigate('/login');
            return [];
          }
          return res.json();
        })
        .then(data => {
            setBoards(data || []);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
  }, [navigate]);

  const createBoard = async (title: string = 'Untitled Board') => {
      try {
          const token = localStorage.getItem('token');
          if (!token) {
              navigate('/login');
              return;
          }

          const res = await fetch('http://localhost:3000/api/boards', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ title })
          });
          
          if (res.status === 401) {
            navigate('/login');
            return;
          }
          
          if (!res.ok) throw new Error('Failed to create');
          
          const newBoard = await res.json();
          navigate(`/board/${newBoard.id}`);
      } catch(e) {
          console.error(e);
          alert('Failed to create board.');
      }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-10 pb-20">
      
      {/* SECTION: NEW BOARD / TEMPLATES */}
      <section>
         <div className="flex items-center justify-between mb-4">
           <h2 className="text-base font-bold text-gray-900">Start a new whiteboard</h2>
           <button className="text-sm text-blue-600 hover:underline">Browse all templates</button>
         </div>
         <div className="grid grid-cols-4 gap-4">
            <div 
                onClick={() => createBoard('New Whiteboard')}
                className="h-32 bg-blue-600 rounded-xl flex flex-col items-center justify-center text-white cursor-pointer hover:bg-blue-700 transition-colors shadow-sm"
            >
               <Plus size={32} />
               <span className="text-sm font-semibold mt-2">New Blank Board</span>
            </div>
            <TemplateCard label="Brainstorming" color="bg-orange-400" onClick={() => createBoard('Brainstorming Session')} />
            <TemplateCard label="Flowchart" color="bg-emerald-400" onClick={() => createBoard('Flowchart')} />
            <TemplateCard label="Kanban" color="bg-violet-400" onClick={() => createBoard('Kanban Board')} />
         </div>
      </section>

      {/* SECTION: RECENT */}
      <section>
         <div className="flex items-center justify-between mb-4">
           <h2 className="text-base font-bold text-gray-900">Recent documents</h2>
           <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
             {/* Mock View Switcher */}
             <div className="p-1 px-2 bg-white shadow-sm rounded-md text-xs font-semibold">Grid</div>
             <div className="p-1 px-2 text-gray-500 text-xs font-medium cursor-pointer">List</div>
           </div>
         </div>
         
         <div className="grid grid-cols-4 gap-6">
            {loading ? (
                // Skeletons
                [1,2,3,4].map(i => (
                    <div key={i} className="h-64 border border-gray-100 rounded-xl bg-gray-50/50 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full border-2 border-gray-200 border-t-blue-500 animate-spin" />
                    </div>
                ))
            ) : boards.length > 0 ? (
                boards.map(board => (
                    <BoardCard 
                        key={board.id} 
                        id={board.id}
                        title={board.title} 
                        lastEdited={board.lastEdited} 
                        thumbnail={board.thumbnail || undefined}
                    />
                ))
            ) : (
                <div className="col-span-4 py-20 text-center text-gray-400">
                    No boards found. Create one to get started!
                </div>
            )}
         </div>
      </section>
    </div>
  );
};
