# Hub Server - Real-Time Collaborative System

Enterprise-grade WebSocket server implementing the **Unified Concurrency Protocol** for real-time collaboration across heterogeneous data types (Whiteboard drawings, Code edits, Kanban tasks).

## Architecture

The server implements a **Polymorphic Routing** pattern that routes messages based on a `dataType` discriminator:

- **SPATIAL_VECTOR**: Drawing data → `socket.volatile.emit` (Low latency, lossy)
- **SEQUENTIAL_TEXT**: Code/text data → `socket.emit` (Reliable, ordered)
- **STRUCTURAL_LIST**: Structural data → `socket.emit` (Reliable)

## Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript (Strict mode)
- **WebSockets**: Socket.io v4
- **Validation**: Zod
- **Framework**: Express

## Project Structure

```
src/
├── config/          # Environment configuration
│   └── env.ts
├── interfaces/      # TypeScript type definitions
│   └── protocol.ts
├── handlers/        # Socket connection logic
│   └── socketHandler.ts
└── server.ts        # Entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

### Development

```bash
# Run in development mode with hot-reload
npm run dev

# Build TypeScript
npm run build

# Type checking only
npm run type-check
```

### Production

```bash
# Build project
npm run build

# Start server
npm start
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `HOST` | Server host | `localhost` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | CORS allowed origins | `*` |

## Protocol

### Message Format

All messages must conform to the `SyncMessage` interface:

```typescript
{
  protocol: string;        // Protocol version
  timestamp: number;       // Unix timestamp (ms)
  sessionId: string;       // Room/session identifier
  clientId: string;        // Client identifier
  dataType: DataType;      // 'SPATIAL_VECTOR' | 'SEQUENTIAL_TEXT' | 'STRUCTURAL_LIST'
  action: string;          // Action type (e.g., 'draw', 'insert', 'delete')
  payload: unknown;        // Type-specific payload
}
```

### Connection

```javascript
const socket = io('http://localhost:3000', {
  query: { sessionId: 'my-session-id' }
});
```

### Sending Messages

```javascript
socket.emit('message', {
  protocol: '1.0.0',
  timestamp: Date.now(),
  sessionId: 'my-session-id',
  clientId: 'client-123',
  dataType: 'SPATIAL_VECTOR',
  action: 'draw',
  payload: { x: 100, y: 200, color: '#ff0000' }
});
```

### Receiving Messages

```javascript
socket.on('message', (message) => {
  console.log('Received:', message);
});
```

## API Endpoints

### Health Check

```
GET /health
```

Returns server status and timestamp.

## License

ISC
