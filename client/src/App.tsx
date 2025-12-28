import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Whiteboard } from '../components/whiteboard';

// Initialize socket outside component to prevent reconnection loops
const SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const socket = io(SERVER_URL);

function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h1>SyncSpace: Unified Concurrency Hub</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <span style={{ 
          display: 'inline-block', 
          width: '10px', 
          height: '10px', 
          backgroundColor: isConnected ? '#4ade80' : '#ef4444',
          borderRadius: '50%',
          marginRight: '8px'
        }}></span>
        {isConnected ? "Connected to Hub" : "Reconnecting..."}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        {/* Pass the socket instance to the Whiteboard */}
        <Whiteboard socket={socket} />
      </div>
      
      <p style={{marginTop: '10px', color: '#666'}}>
        Open this URL in a second browser window (Incognito) to test sync.
      </p>
    </div>
  );
}

export default App;