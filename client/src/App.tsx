import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Whiteboard } from './components/WhiteboardCanvas'; // Renamed to fix casing issue
import { SyncSpaceLayout } from './components/SyncSpaceLayout';

// 1. Initialize Socket
const SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const socket = io(SERVER_URL);

function App() {
  // 2. Connection State
  const [isConnected, setIsConnected] = useState(socket.connected);

  // 3. Tool & Color State (Lifting State Up)
  // This controls what happens when you click the toolbar buttons
  const [activeTool, setActiveTool] = useState('select');
  const [activeColor, setActiveColor] = useState('#2e2e2eff');

  useEffect(() => {
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  return (
    // 4. The "Figma" Shell
    <SyncSpaceLayout
      activeTool={activeTool}
      onToolChange={setActiveTool}
      selectedColor={activeColor}
      onColorChange={setActiveColor}
    >
        {/* 5. The "Konva" Engine */}
        {/* We pass the state DOWN so the board knows what to draw */}
        <Whiteboard 
          tool={activeTool} 
          color={activeColor}
          socket={socket}
        />
        
        {/* Optional: Connection Status Overlay */}
        {!isConnected && (
          <div style={{
            position: 'absolute',
            bottom: 20,
            left: 20,
            background: '#fee2e2',
            color: '#991b1b',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            zIndex: 50
          }}>
            ⚠️ Offline - Reconnecting...
          </div>
        )}
    </SyncSpaceLayout>
  );
}

export default App;