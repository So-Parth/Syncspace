import { useEffect, useState } from 'react';
import { MoreVertical, Plus, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Board {
    id: number;
    title: string;
    lastEdited: string;
    thumbnail: string | null;
}

// Memphis pattern classes for variety
const patterns = [
  'memphis-pattern-1',
  'memphis-pattern-2',
  'memphis-pattern-3',
  'memphis-pattern-4',
  'memphis-pattern-5',
  'memphis-pattern-6',
  'memphis-pattern-7',
  'memphis-pattern-8',
];

// Board thumbnail shapes SVG - Memphis style with strokes on shapes
const BoardShapes = ({ variant }: { variant: number }) => {
  const shapes = [
    // Shape 1 - Diamond in circle
    <svg key="1" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="15" y="15" width="70" height="70" fill="#00BFFF" stroke="black" strokeWidth="2" rx="4"/>
      <circle cx="50" cy="50" r="15" fill="#FFD700" stroke="black" strokeWidth="2"/>
      <path d="M 50 25 L 65 45 L 50 75 L 35 45 Z" fill="#FF69B4" stroke="black" strokeWidth="2"/>
    </svg>,
    // Shape 2 - Multi shapes
    <svg key="2" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="20" y="20" width="60" height="60" fill="#FF69B4" stroke="black" strokeWidth="2" rx="4"/>
      <circle cx="50" cy="45" r="12" fill="#FFD700" stroke="black" strokeWidth="2"/>
      <polygon points="50,15 62,32 38,32" fill="#00BFFF" stroke="black" strokeWidth="2"/>
      <rect x="30" y="65" width="40" height="12" fill="#00BFFF" stroke="black" strokeWidth="2" rx="2"/>
    </svg>,
    // Shape 3 - Grid squares
    <svg key="3" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="12" y="12" width="35" height="35" fill="#FFD700" stroke="black" strokeWidth="2" rx="4"/>
      <rect x="53" y="12" width="35" height="35" fill="#FF69B4" stroke="black" strokeWidth="2" rx="4"/>
      <rect x="12" y="53" width="35" height="35" fill="#00BFFF" stroke="black" strokeWidth="2" rx="4"/>
      <rect x="53" y="53" width="35" height="35" fill="#FFD700" stroke="black" strokeWidth="2" rx="4"/>
    </svg>,
    // Shape 4 - Project/Strategy
    <svg key="4" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="10" y="15" width="80" height="70" fill="#FFD700" stroke="black" strokeWidth="2" rx="4"/>
      <rect x="20" y="25" width="25" height="50" fill="#FF69B4" stroke="black" strokeWidth="2" rx="2"/>
      <rect x="50" y="25" width="30" height="25" fill="#00BFFF" stroke="black" strokeWidth="2" rx="2"/>
      <rect x="50" y="55" width="30" height="20" fill="white" stroke="black" strokeWidth="2" rx="2"/>
    </svg>,
    // Shape 5 - Brainstorming bubble
    <svg key="5" className="w-full h-full" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="38" fill="#FFD700" stroke="black" strokeWidth="2"/>
      <rect x="30" y="30" width="40" height="40" fill="#00BFFF" stroke="black" strokeWidth="2" rx="4"/>
      <polygon points="50,18 65,38 50,48 35,38" fill="#FF69B4" stroke="black" strokeWidth="2"/>
    </svg>,
    // Shape 6 - Hexagon design
    <svg key="6" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="10" y="10" width="80" height="80" fill="#FFD700" stroke="black" strokeWidth="2" rx="4"/>
      <circle cx="50" cy="50" r="25" fill="#FF69B4" stroke="black" strokeWidth="2"/>
      <polygon points="50,20 70,35 70,65 50,80 30,65 30,35" fill="#00BFFF" stroke="black" strokeWidth="2"/>
    </svg>,
    // Shape 7 - Kanban Task List (yellow card with task lines)
    <svg key="7" className="w-full h-full" viewBox="0 0 100 100">
      {/* Main card */}
      <rect x="15" y="15" width="70" height="70" fill="#FFD700" stroke="black" strokeWidth="2" rx="4"/>
      {/* Task lines */}
      <rect x="22" y="25" width="56" height="10" fill="white" stroke="black" strokeWidth="1.5" rx="2"/>
      <rect x="22" y="40" width="56" height="10" fill="white" stroke="black" strokeWidth="1.5" rx="2"/>
      <rect x="22" y="55" width="56" height="10" fill="white" stroke="black" strokeWidth="1.5" rx="2"/>
      <rect x="22" y="70" width="40" height="10" fill="white" stroke="black" strokeWidth="1.5" rx="2"/>
    </svg>,
    // Shape 8 - Flowchart
    <svg key="8" className="w-full h-full" viewBox="0 0 100 100">
      <rect x="15" y="35" width="20" height="20" fill="#FFD700" stroke="black" strokeWidth="2" rx="2"/>
      <polygon points="45,35 60,35 52.5,55" fill="#00BFFF" stroke="black" strokeWidth="2"/>
      <circle cx="78" cy="45" r="12" fill="#FF69B4" stroke="black" strokeWidth="2"/>
      <line x1="35" y1="45" x2="42" y2="45" stroke="black" strokeWidth="2"/>
      <line x1="63" y1="45" x2="66" y2="45" stroke="black" strokeWidth="2"/>
    </svg>,
  ];
  return shapes[variant % shapes.length];
};

const BoardCard = ({ id, title, lastEdited, patternIndex }: { 
  id: number; 
  title: string; 
  lastEdited: string; 
  patternIndex: number;
}) => {
  const navigate = useNavigate();
  const pattern = patterns[patternIndex % patterns.length];
  
  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `Edited ${diffMins} mins ago`;
    if (diffHours < 24) return `Edited ${diffHours} hours ago`;
    if (diffDays < 7) return `Edited ${diffDays} days ago`;
    return `Opened ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  return (
    <div 
      onClick={() => navigate(`/board/${id}`)}
      className="flex flex-col gap-0 group rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-lg transition-all cursor-pointer"
    >
      {/* Thumbnail */}
      <div className={`aspect-video relative border-b border-gray-200 ${pattern}`}>
        <div className="w-full h-full flex items-center justify-center p-3">
          <BoardShapes variant={patternIndex} />
        </div>
        <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); }}
            className="bg-white p-1.5 rounded-lg shadow-md hover:bg-gray-50 text-gray-500 hover:text-yellow-500"
          >
            <Star size={14} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-gray-900 truncate w-4/5">{title}</h3>
          <button 
            onClick={(e) => { e.stopPropagation(); }}
            className="text-gray-500 hover:text-gray-900"
          >
            <MoreVertical size={14} />
          </button>
        </div>
        <p className="text-[10px] text-gray-500">{formatDate(lastEdited)}</p>
      </div>
    </div>
  );
};

// Template cards
const TemplateCard = ({ label, subtitle, pattern, shapeIndex, onClick }: { 
  label: string; 
  subtitle: string;
  pattern: string; 
  shapeIndex: number;
  onClick?: () => void;
}) => (
  <div onClick={onClick} className="group cursor-pointer">
    <div className={`aspect-[4/3] rounded-lg overflow-hidden mb-2 relative group-hover:ring-2 ring-pink-400 transition-all border-2 border-black ${pattern}`}>
      <div className="w-full h-full flex items-center justify-center p-4">
        <BoardShapes variant={shapeIndex} />
      </div>
    </div>
    <p className="text-sm font-medium text-gray-900 truncate">{label}</p>
    <p className="text-xs text-gray-500">{subtitle}</p>
  </div>
);

export const BoardGrid = () => {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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
    <div className="flex flex-col gap-8">
      
      {/* SECTION: NEW BOARD / TEMPLATES */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Start a new whiteboard</h2>
          <button className="text-pink-500 text-sm font-medium hover:underline">
            Explore all templates
          </button>
        </div>
        
        <div className="flex flex-col gap-4">
          {/* Big New Board Button */}
          <div 
            onClick={() => createBoard('New Whiteboard')}
            className="group cursor-pointer"
          >
            <div className="w-full aspect-[21/6] bg-yellow-200 border-2 border-dashed border-yellow-500 group-hover:border-yellow-600 group-hover:bg-yellow-300 rounded-xl flex items-center justify-center transition-all mb-2 p-8">
              <div className="flex items-center gap-6">
                <Plus size={56} className="text-yellow-600" />
                <div className="flex flex-col">
                  <p className="text-xl font-bold text-gray-900">New Blank Board</p>
                  <p className="text-sm text-gray-600">Start from a clean slate and create your vision</p>
                </div>
              </div>
            </div>
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <TemplateCard 
              label="Brainstorming" 
              subtitle="Generate Ideas" 
              pattern="memphis-pattern-1" 
              shapeIndex={5}
              onClick={() => createBoard('Brainstorming Session')}
            />
            <TemplateCard 
              label="Kanban Board" 
              subtitle="Track Projects" 
              pattern="memphis-pattern-2" 
              shapeIndex={6}
              onClick={() => createBoard('Kanban Board')}
            />
            <TemplateCard 
              label="Flowchart" 
              subtitle="Visualize Processes" 
              pattern="memphis-pattern-3" 
              shapeIndex={7}
              onClick={() => createBoard('Flowchart')}
            />
            <TemplateCard 
              label="Project Plan" 
              subtitle="Strategize Workflows" 
              pattern="memphis-pattern-4" 
              shapeIndex={3}
              onClick={() => createBoard('Project Plan')}
            />
          </div>
        </div>
      </section>

      <hr className="border-gray-300" />

      {/* SECTION: RECENT */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Recent documents</h2>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-900 px-2 py-1 rounded">
              Last opened
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button className="p-1 text-gray-600 hover:text-gray-900 rounded hover:bg-gray-200">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 2h4v4H5V5zm6 0h4v4h-4V5zM5 11h4v4H5v-4zm6 0h4v4h-4v-4z" />
              </svg>
            </button>
            <button className="p-1 text-gray-600 hover:text-gray-900 rounded hover:bg-gray-200">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {loading ? (
            // Skeletons
            [1,2,3,4,5].map(i => (
              <div key={i} className="aspect-video border-2 border-gray-300 rounded-xl bg-yellow-100 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-gray-300 border-t-pink-500 animate-spin" />
              </div>
            ))
          ) : boards.length > 0 ? (
            boards.map((board, idx) => (
              <BoardCard 
                key={board.id} 
                id={board.id}
                title={board.title} 
                lastEdited={board.lastEdited} 
                patternIndex={idx}
              />
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-gray-500">
              <p className="text-lg font-medium">No boards found</p>
              <p className="text-sm">Create one to get started!</p>
            </div>
          )}
        </div>

        {boards.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button className="text-pink-500 text-sm font-bold py-2 px-4 rounded-lg hover:bg-pink-50 transition-colors">
              Load more documents
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
