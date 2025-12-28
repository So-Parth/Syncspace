import { Socket } from 'socket.io';
import { z } from 'zod';

// 1. THE SCHEMA (The strict rules for data)
const MessageSchema = z.object({
  protocol: z.string(),
  timestamp: z.number(),
  sessionId: z.string(),
  clientId: z.string(),
  dataType: z.enum(['SPATIAL_VECTOR', 'SEQUENTIAL_TEXT', 'STRUCTURAL_LIST']),
  action: z.string(),
  payload: z.any()
});

/**
 * 2. THE HANDLER FUNCTION
 * This must be named 'handleConnection' to match your server.ts import.
 */
export const handleConnection = (socket: Socket) => {
  console.log(`✅ [CONNECT] Client ${socket.id} connected`);

  // Force join a default room for MVP (Matches the client's roomId)
  const currentRoom = "room-1";
  socket.join(currentRoom);

  // Listen for incoming messages
  socket.on('message', (raw: unknown) => {
    try {
      // A. Validate Data
      const data = MessageSchema.parse(raw);

      // B. Log (but not too noisily)
      if (data.action !== 'DRAW_STROKE') {
        console.log(`📨 [${data.dataType}] Action: ${data.action}`);
      }

      // C. Broadcast Logic
      // "to(room)" sends to everyone in that room EXCEPT the sender
      if (data.dataType === 'SPATIAL_VECTOR') {
        socket.to(data.sessionId).volatile.emit('message', data);
      } else {
        socket.to(data.sessionId).emit('message', data);
      }

    } catch (err) {
      console.error(`❌ [INVALID DATA] Blocked packet from ${socket.id}`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`❌ [DISCONNECT] Client ${socket.id} left`);
  });
};