import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { WhiteboardCanvas } from './components/WhiteboardCanvas';
import { SyncSpaceLayout } from './components/SyncSpaceLayout';
import { DashboardLayout } from './pages/Dashboard/DashboardLayout';
import { BoardGrid } from './pages/Dashboard/BoardGrid';
import { ProfilePage } from './pages/Dashboard/ProfilePage';
import { SettingsPage } from './pages/Dashboard/SettingsPage';
import { GoalsPage } from './pages/Dashboard/GoalsPage';
import { GoalDetailPage } from './pages/Dashboard/GoalDetailPage';
import { ReportsPage } from './pages/Dashboard/ReportsPage';
import { ArchivePage } from './pages/Dashboard/ArchivePage';
import { LoginPage } from './pages/LoginPage';

const SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const socket = io(SERVER_URL);

// Wrapper for the Editor to handle Layout + Canvas
const EditorPage = () => {
  const [activeTool, setActiveTool] = useState('select');
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const [fillColor, setFillColor] = useState<string>('transparent');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [opacity, setOpacity] = useState(1);
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState(16);
  const [textAlign, setTextAlign] = useState('left');
  const [arrowStart, setArrowStart] = useState('none');
  const [arrowEnd, setArrowEnd] = useState('arrow');
  const [customColors, setCustomColors] = useState<string[]>([]);
  const [hasSelection, setHasSelection] = useState(false);
  const [scale, setScale] = useState(1);
  const whiteboardRef = React.useRef<any>(null); 
  const { boardId } = useParams();

  // Helper to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  // LOAD BOARD DATA
  React.useEffect(() => {
    const loadBoard = async () => {
        try {
            // Demo board ID = 1 for now if boardId is 'demo'
            const targetId = boardId === 'demo' ? 1 : boardId;
            const res = await fetch(`http://localhost:3000/api/boards/${targetId}`, {
              headers: getAuthHeaders()
            });
            if (res.ok) {
                const data = await res.json();
                console.log('Loaded board:', data);
                if (data.content && Array.isArray(data.content) && whiteboardRef.current) {
                    whiteboardRef.current.setData(data.content);
                }
            } else if (res.status === 401 || res.status === 403) {
                // Redirect to login if not authorized
                window.location.href = '/login';
            }
        } catch(e) {
            console.error('Failed to load board', e);
        }
    };
    loadBoard();
  }, [boardId]);

  const handleMenuAction = async (action: 'new' | 'open' | 'save' | 'export') => {
    switch(action) {
      case 'save':
        if (whiteboardRef.current) {
           const data = whiteboardRef.current.getData();
           console.log('Saving board data:', data);
           try {
             const targetId = boardId === 'demo' ? 1 : boardId;
             const res = await fetch(`http://localhost:3000/api/boards/${targetId}`, {
               method: 'PUT',
               headers: getAuthHeaders(),
               body: JSON.stringify({ elements: data, thumbnail: '' })
             });
             if(res.ok) alert('Board saved!');
             else if(res.status === 401) window.location.href = '/login';
             else alert('Save failed');
           } catch(e) { console.error(e); alert('Save failed'); }
        }
        break;
      case 'export':
        whiteboardRef.current?.exportImage();
        break;
      case 'new':
        window.location.href = '/dashboard'; 
        break;
      case 'open':
        window.location.href = '/dashboard/recent';
        break;
    }
  };

  return (
    <SyncSpaceLayout
      activeTool={activeTool}
      onToolChange={setActiveTool}
      // ... (Props pass-through)
      selectedColor={selectedColor}
      onColorChange={setSelectedColor}
      fillColor={fillColor}
      onFillColorChange={setFillColor}
      hasSelection={hasSelection}
      customColors={customColors}
      onAddCustomColor={(c) => setCustomColors([...customColors, c])}
      strokeWidth={strokeWidth}
      onStrokeWidthChange={setStrokeWidth}
      opacity={opacity}
      onOpacityChange={setOpacity}
      fontFamily={fontFamily}
      onFontFamilyChange={setFontFamily}
      fontSize={fontSize}
      onFontSizeChange={setFontSize}
      textAlign={textAlign}
      onTextAlignChange={setTextAlign}
      arrowStart={arrowStart}
      onArrowStartChange={setArrowStart}
      arrowEnd={arrowEnd}
      onArrowEndChange={setArrowEnd}
      onMenuAction={handleMenuAction}
      scale={scale}
      onScaleChange={setScale}
      boardId={boardId}
    >
      <WhiteboardCanvas 
        ref={whiteboardRef}
        tool={activeTool}
        color={selectedColor}
        fillColor={fillColor}
        socket={socket}
        strokeWidth={strokeWidth}
        opacity={opacity}
        fontFamily={fontFamily}
        fontSize={fontSize}
        textAlign={textAlign}
        arrowStart={arrowStart}
        arrowEnd={arrowEnd}
        onSelectionChange={(id) => setHasSelection(!!id)}
        scale={scale}
        onScaleChange={setScale}
      />
    </SyncSpaceLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* DASHBOARD ROUTES */}
        <Route path="/dashboard" element={<DashboardLayout />}>
           {/* 'recent' is the main dashboard feed showing active projects */}
           <Route path="recent" element={<GoalsPage />} />
           <Route path="projects" element={<GoalsPage />} />
           <Route path="goals/:goalId" element={<GoalDetailPage />} />
           <Route path="tasks/:taskId" element={<BoardGrid />} />
           <Route path="reports" element={<ReportsPage />} />
           <Route path="drafts" element={<div className="p-10 font-bold text-slate-500">Drafts coming soon...</div>} />
           <Route path="shared" element={<div className="p-10 font-bold text-slate-500">Shared with me...</div>} />
           <Route path="starred" element={<div className="p-10 font-bold text-slate-500">Starred boards...</div>} />
           <Route path="archive" element={<ArchivePage />} />
           <Route path="team" element={<div className="p-10 font-bold text-slate-500">Team settings...</div>} />
           <Route path="profile" element={<ProfilePage />} />
           <Route path="settings" element={<SettingsPage />} />
           {/* Default redirect to projects */}
           <Route index element={<Navigate to="projects" replace />} />
        </Route>

        {/* EDITOR ROUTE */}
        <Route path="/board/:boardId" element={<EditorPage />} />

        {/* ROOT REDIRECT */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;