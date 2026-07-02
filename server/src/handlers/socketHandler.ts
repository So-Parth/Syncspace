import { Socket } from 'socket.io';
import { z } from 'zod';

// 1. THE SCHEMA (The strict rules for data - kept for ABI compatibility)
const MessageSchema = z.object({
  protocol: z.string(),
  timestamp: z.number(),
  sessionId: z.string(),
  clientId: z.string(),
  dataType: z.enum(['SPATIAL_VECTOR', 'SEQUENTIAL_TEXT', 'STRUCTURAL_LIST']),
  action: z.string(),
  payload: z.any()
});

interface CursorData {
  x: number;
  y: number;
  userId: string;
  userName: string;
  color: string;
}

/**
 * 2. THE HANDLER FUNCTION
 * Handles all real-time events: Drawing and Cursors
 */
export function handleConnection(socket: Socket) {
  console.log(`[Socket] User connected: ${socket.id}`);

  // JOIN BOARD
  socket.on('join-board', (boardId: string) => {
    socket.join(`board:${boardId}`);
    console.log(`[Socket] ${socket.id} joined board:${boardId}`);
  });

  // CURSOR MOVE (Broadcast raw speed)
  socket.on('cursor-move', (data: CursorData & { boardId: string }) => {
    socket.to(`board:${data.boardId}`).emit('cursor-update', data);
  });

  // DRAWING EVENTS
  socket.on('draw-line', (data: { boardId: string; line: any }) => {
    socket.to(`board:${data.boardId}`).emit('draw-line', data.line);
  });

  // LEGACY/GENERIC MESSAGE HANDLER (For robustness)
  socket.on('message', (raw: unknown) => {
    try {
      const data = MessageSchema.parse(raw);
      // Broadcast to specific room to avoid cross-board pollution
      if (data.dataType === 'SPATIAL_VECTOR') {
        socket.to(`board:${data.sessionId}`).emit('message', data);
      }
    } catch (err) {
      // Ignore invalid legacy packets
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] User disconnected: ${socket.id}`);
  });
}