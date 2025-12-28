import { useEffect, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';

// 1. CONFIGURATION
// In production, this allows drawing smoothness
const THROTTLE_MS = 10; 

interface WhiteboardProps {
  socket: Socket;
  roomId?: string; // Production ready: pass dynamic rooms
}

// Must match Server Zod Schema exactly
interface SyncMessage {
  protocol: string;
  timestamp: number;
  sessionId: string;
  clientId: string;
  dataType: 'SPATIAL_VECTOR' | 'SEQUENTIAL_TEXT'; // extensible
  action: string;
  payload: any;
}

export const Whiteboard: React.FC<WhiteboardProps> = ({ socket, roomId = "room-1" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const prevPoint = useRef<{ x: number; y: number } | null>(null);
  const lastEmit = useRef<number>(0); // For throttling

  useEffect(() => {
    // 2. INCOMING DATA HANDLER
    const handleIncoming = (data: SyncMessage) => {
      if (data.dataType === 'SPATIAL_VECTOR' && data.action === 'DRAW_STROKE') {
        const { x, y, prevX, prevY, color } = data.payload;
        // Draw the line from the other user
        drawLine(prevX, prevY, x, y, color);
      }
    };

    socket.on('message', handleIncoming);
    return () => { socket.off('message', handleIncoming); };
  }, [socket]);

  // 3. DRAWING LOGIC (Pure Canvas API)
  const drawLine = (pX: number, pY: number, cX: number, cY: number, color: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(pX, pY);
    ctx.lineTo(cX, cY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  // 4. MOUSE HANDLERS
  const startDrawing = (e: React.MouseEvent) => {
    setIsDrawing(true);
    const { offsetX, offsetY } = e.nativeEvent;
    prevPoint.current = { x: offsetX, y: offsetY };
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !prevPoint.current) return;
    const { offsetX, offsetY } = e.nativeEvent;
    const { x: prevX, y: prevY } = prevPoint.current;

    // A. Draw Locally (Instant Feedback)
    drawLine(prevX, prevY, offsetX, offsetY, '#000000');

    // B. Throttling (Don't spam server 1000 times a second)
    const now = Date.now();
    if (now - lastEmit.current > THROTTLE_MS) {
      
      // C. THE PAYLOAD (Matches Zod Schema)
      const packet: SyncMessage = {
        protocol: 'v1.0',
        timestamp: now,
        sessionId: roomId, // Dynamic Room ID
        clientId: socket.id || 'unknown',
        dataType: 'SPATIAL_VECTOR',
        action: 'DRAW_STROKE',
        payload: { x: offsetX, y: offsetY, prevX, prevY, color: '#000000' }
      };

      socket.emit('message', packet);
      lastEmit.current = now;
    }

    prevPoint.current = { x: offsetX, y: offsetY };
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    prevPoint.current = null;
  };

  return (
    <div style={{ position: 'relative', width: '800px', height: '600px', border: '2px solid #333', borderRadius: '8px', overflow: 'hidden', background: '#fff' }}>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        style={{ cursor: 'crosshair', display: 'block' }}
      />
      <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', pointerEvents: 'none' }}>
        Room: {roomId}
      </div>
    </div>
  );
};