# SyncSpacee

**SyncSpacee** is a real-time collaborative workspace that unifies project management (Kanban), technical diagramming (Whiteboard), and intelligent automation (AI Assistant) into a single, high-fidelity platform. The system addresses the fragmentation problem in modern team workflows by providing a unified environment where heterogeneous data types—vector graphics, structured tasks, and text—coexist with sub-100ms synchronization latency.

---

## 1. Project Overview & Objectives

### The Abstract
Modern remote collaboration is highly fragmented. Teams switch constantly between spatial design tools (whiteboards), task management grids (Kanban), and text editors. SyncSpacee bridges this gap by introducing the **Unified Concurrency Protocol (UCP)**, a WebSocket-based routing model that synchronizes spatial vector shapes, sequential text editing, and transactional list modifications under a single socket room.

### Key Objectives
1. **Low-Latency Synchronization:** Maintain sub-100ms updates across clients for multiplayer drawing and project editing.
2. **Infinite Canvas Whiteboard:** High-performance rendering engine (capable of 60 FPS with 1000+ objects) utilizing React-Konva.
3. **Structured Kanban Boards:** Complete workspace-based planning tools with drag-and-drop mechanics.
4. **AI-Assisted Operations:** Co-pilot features that auto-generate diagram connectors, build board models, and analyze workspace velocity.
5. **Polished Design:** Neo-Pop Brutalist aesthetic ("The Kinetic Editorial") that offers a vibrant, premium visual identity over standard minimal SaaS templates.

---

## 2. Technology Stack

### Frontend (Client)
- **Framework:** React 19, TypeScript, Vite
- **Graphics Engine:** React-Konva & Konva (HTML5 2D Canvas wrapping)
- **Styling:** TailwindCSS & Vanilla CSS
- **Routing:** React Router v6
- **Drag-and-Drop:** `@dnd-kit/core`
- **Real-Time Client:** Socket.io-client

### Backend (Server)
- **Runtime:** Node.js, Express.js with TypeScript (`tsx` execution)
- **Real-Time Gateway:** Socket.io
- **ORM:** Drizzle ORM (Type-safe SQL queries)
- **Database:** PostgreSQL
- **Security:** JWT, BcryptJS, Express Rate Limit
- **Validation:** Zod schemas

---

## 3. Directory Layout

```text
SyncSpacee/
├── client/                      # React Frontend Application
│   ├── src/
│   │   ├── components/          # Reusable Canvas & Kanban modules
│   │   ├── pages/               # Login, Dashboards, Reports, Profile
│   │   │   └── Dashboard/       # Dashboard pages and styles (NeoPopBrutalism.css)
│   │   ├── types/               # Type declarations for canvas, kanban, etc.
│   │   ├── App.tsx              # Routing and state providers
│   │   └── index.css            # Base styles and Tailwind config overrides
│   ├── tailwind.config.js       # Custom Neo-Brutalist shadow/color configurations
│   └── package.json
│
├── server/                      # Express API & WebSockets Gateway
│   ├── src/
│   │   ├── config/              # Environment settings
│   │   ├── db/                  # Drizzle ORM configuration & database schema
│   │   ├── handlers/            # Socket.io event loop (socketHandler.ts)
│   │   ├── middleware/          # JWT authorization guards
│   │   └── server.ts            # REST endpoints, rate limiting, initialization
│   ├── package.json
│   └── tsconfig.json
│
├── project_synopsis.md          # Scientific abstract and project synopsis
├── CHANGELOG.md                 # Project version history
└── transform.ps1 / split.ps1    # Logs data extraction utilities
```

---

## 4. Documentation Map

For specialized topics, refer to the following documents inside the [docs/](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/docs) folder:
- 📖 [DESIGN.md](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/docs/DESIGN.md) — The styling principles of "The Kinetic Editorial" Neo-Pop Brutalism design system, component states, and token definitions.
- 📋 [PENDING_WORKS.md](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/docs/PENDING_WORKS.md) — The inventory of working/production features versus the currently pending/mocked implementations.
- 🛠️ [API_GUIDE.md](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/docs/API_GUIDE.md) — Database design (tables and relationships), list of REST API endpoints, and real-time WebSocket protocol events.

---

## 5. Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL database instance

### Database Setup
1. Create a PostgreSQL database named `syncspace` (or change configuration to point to your DB name).
2. Configure environmental variables on the server.

### Installing Dependencies

#### Server Installation:
```bash
cd server
npm install
```

#### Client Installation:
```bash
cd client
npm install
```

### Running Locally

To run the platform locally in development mode:

1. **Start the Database and Server:**
   Ensure PostgreSQL is running, then inside the `server/` directory:
   ```bash
   npm run dev
   ```
   *This starts the Express server and WebSocket connection on port 3000.*

2. **Start the Frontend App:**
   Inside the `client/` directory:
   ```bash
   npm run dev
   ```
   *This starts the Vite server on port 5173 (usually).*
