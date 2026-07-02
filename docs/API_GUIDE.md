# Database Schema & API Documentation (SyncSpacee v2)

This document contains detailed descriptions of the database architecture, RESTful API endpoints, and real-time Socket communication models implemented in **SyncSpacee v2**.

---

## 1. Database Schema (PostgreSQL via Drizzle ORM)

All database definitions are written in [schema.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/db/schema.ts).

```mermaid
erDiagram
    users ||--o{ workspaces : owner
    users ||--o{ workspace_members : member
    workspaces ||--o{ workspace_members : has
    workspaces ||--o{ goals : contains
    workspaces ||--o{ boards : has
    goals ||--o{ kanban_columns : has
    goals ||--o{ tasks : contains
    kanban_columns ||--o{ tasks : groups
    tasks ||--o{ task_comments : has
    workspaces ||--o{ workspace_invites : generates
    workspaces ||--o{ activities : registers
```

### Table Definitions

#### 1. `users`
Stores user authentication details and profile metadata.
*   `id` (serial, Primary Key)
*   `email` (text, Unique, Not Null)
*   `passwordHash` (text, Not Null)
*   `name` (text, Not Null)
*   `avatarUrl` (text)
*   `createdAt` (timestamp, default now)

#### 2. `workspaces`
High-level structural boundary for team collaboration.
*   `id` (serial, Primary Key)
*   `name` (varchar 100, Not Null)
*   `type` (varchar 20, default `'personal'`) — Options: `'personal'`, `'team'`, `'organization'`
*   `description` (text)
*   `ownerId` (integer, foreign key referencing `users.id`)
*   `createdAt` (timestamp)

#### 3. `workspace_members`
Links users to workspaces with granular roles.
*   `id` (serial, Primary Key)
*   `workspaceId` (integer, foreign key referencing `workspaces.id`)
*   `userId` (integer, foreign key referencing `users.id`)
*   `role` (varchar 20, default `'member'`) — Options: `'owner'`, `'admin'`, `'editor'`, `'viewer'`
*   `joinedAt` (timestamp)

#### 4. `goals` (Projects)
Individual planning boards representing specific project goals.
*   `id` (serial, Primary Key)
*   `workspaceId` (integer, foreign key referencing `workspaces.id`)
*   `title` (varchar 255, Not Null)
*   `description` (text)
*   `status` (varchar 30, default `'not_started'`) — Options: `'not_started'`, `'in_progress'`, `'done'`, `'on_hold'`
*   `priority` (varchar 20, default `'medium'`) — Options: `'low'`, `'medium'`, `'high'`, `'urgent'`
*   `health` (varchar 20, default `'stable'`) — Options: `'stable'`, `'at_risk'`, `'delayed'`
*   `dueDate` (timestamp)
*   `progress` (integer, default `0`) — Progress 0-100 percentage
*   `isArchived` (boolean, default `false`)
*   `createdAt` / `updatedAt` (timestamp)

#### 5. `kanban_columns`
Dynamic swimlanes inside a goal's board.
*   `id` (serial, Primary Key)
*   `goalId` (integer, foreign key referencing `goals.id`)
*   `title` (varchar 100, Not Null)
*   `color` (varchar 7, default `'#94a3b8'`)
*   `position` (integer, default `0`) — Ordering index

#### 6. `tasks` (Kanban Cards)
Actionable task cards distributed under columns.
*   `id` (serial, Primary Key)
*   `goalId` (integer, foreign key referencing `goals.id`)
*   `columnId` (integer, foreign key referencing `kanban_columns.id`)
*   `title` (varchar 255, Not Null)
*   `description` (text)
*   `status` (varchar 20, default `'todo'`)
*   `priority` (varchar 20)
*   `taskType` (varchar 20, default `'feature'`)
*   `storyPoints` (integer, default `0`)
*   `assigneeId` (integer, foreign key referencing `users.id`)
*   `dueDate` (timestamp)
*   `position` (integer, default `0`) — Drag-and-drop order weight
*   `labels` (jsonb array, default `[]`) — Custom tag list
*   `checklist` (jsonb object, default `[]`) — checklist subtasks
*   `isArchived` (boolean, default `false`)

#### 7. `boards` (Whiteboard Stage)
Multiplayer infinite canvas stage vector blobs.
*   `id` (serial, Primary Key)
*   `title` (text, default `'Untitled Board'`)
*   `workspaceId` (integer, foreign key referencing `workspaces.id`)
*   `ownerId` (integer, foreign key referencing `users.id`)
*   `content` (jsonb, default `[]`) — Vector data structure
*   `thumbnail` (text) — Base64 representation of canvas preview
*   `isPublic` (boolean, default `false`)
*   `isArchived` (boolean, default `false`)
*   `lastEdited` (timestamp)

---

## 2. REST API Routes (HTTP JSON Endpoints)

All REST routes are configured in [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts).

### A. Authentication
- **`POST /api/auth/register`**
  - Payload: `{ email, password, name }`
  - Returns: `{ token, user: { id, email, name } }`
- **`POST /api/auth/login`**
  - Payload: `{ email, password }`
  - Returns: `{ token, user: { id, email, name } }`

### B. Board Stages (Whiteboard)
- **`GET /api/boards`** (Optional Auth)
  - Returns: List of owned/shared boards (if logged in) or public boards (if anonymous).
- **`POST /api/boards`** (Auth Required)
  - Payload: `{ title }`
  - Returns: New board record.
- **`GET /api/boards/:id`** (Optional Auth)
  - Returns: Full board content. Verifies public flag or owner/share credentials.
- **`PUT /api/boards/:id`** (Auth Required)
  - Payload: `{ content, title, thumbnail }`
  - Returns: `{ success: true }`

### C. Collaborator Permissions
- **`POST /api/boards/:id/share`**
  - Payload: `{ email, permission: 'view' | 'edit' }`
- **`GET /api/boards/:id/permissions`**
  - Returns: List of emails allowed access to the private board.
- **`DELETE /api/boards/:id/share/:email`**
  - Revokes board permission for the specified email.

### D. Workspaces & Logs
- **`GET /api/workspaces`** (Auth Required)
  - Returns: List of workspaces owned or co-managed by the user.
- **`POST /api/workspaces`** (Auth Required)
  - Payload: `{ name, type, description }`
- **`GET /api/workspaces/:workspaceId/activities`** (Auth Required)
  - Returns: Feed of recent activity events in the workspace.

### E. Goals & Projects
- **`GET /api/workspaces/:workspaceId/goals`** (Auth Required)
  - Parameter: `?archived=true`
  - Returns: Active or archived projects list.
- **`POST /api/workspaces/:workspaceId/goals`** (Auth Required)
  - Payload: `{ title, description, priority, dueDate }`
- **`PUT /api/goals/:id`** (Auth Required)
  - Payload: `{ title, description, status, priority, progress }`
- **`PUT /api/goals/:id/archive`** (Auth Required)
  - Payload: `{ archived: boolean }`
- **`DELETE /api/goals/:id`** (Auth Required)
  - Clears all columns/tasks and deletes project goal.

### F. Columns & Tasks
- **`GET /api/goals/:goalId/columns`**
  - Returns: List of Swimlane columns sorted by order weight.
- **`POST /api/goals/:goalId/columns`**
  - Payload: `{ title, color, position }`
- **`PUT /api/columns/:id`**
  - Payload: `{ title, color, position }`
- **`DELETE /api/columns/:id`**
  - Deletes column and cascades tasks deletion.
- **`POST /api/columns/:columnId/tasks`**
  - Payload: `{ title, description, priority, dueDate, labels, goalId }`
- **`PUT /api/tasks/:id`**
  - Payload: `{ title, description, status, priority, labels, assigneeId }`
- **`PUT /api/tasks/:id/move`**
  - Payload: `{ columnId, position }` — Triggers drag-and-drop persist event.

---

## 3. Real-Time WebSockets (Socket.io Schema)

The WebSocket architecture facilitates multiplayer interactions. Logic is housed in [socketHandler.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/handlers/socketHandler.ts).

### Connections
- **Event:** `join-board`
  - Parameter: `boardId: string`
  - Action: Joins socket channel `board:${boardId}`.

### Cursor Synchronization
- **Event:** `cursor-move`
  - Payload:
    ```json
    {
      "x": 420.5,
      "y": 180.2,
      "boardId": "demo",
      "userId": "socket_conn_id",
      "userName": "User A",
      "color": "#ff0000"
    }
    ```
  - Action: Broadcasts cursor coordinates to `board:${boardId}` using event `cursor-update`.

### Unified Concurrency Protocol (UCP)
Vector strokes transmit shape blueprints using standard serialization rules.

- **Event:** `message`
  - Payload:
    ```json
    {
      "protocol": "v1",
      "timestamp": 1782928392182,
      "sessionId": "room-1",
      "clientId": "socket_conn_id",
      "dataType": "SPATIAL_VECTOR",
      "action": "DRAW_STROKE",
      "payload": {
        "id": "uuid-v4-string",
        "type": "rect",
        "x": 200,
        "y": 150,
        "width": 100,
        "height": 80,
        "fill": "transparent",
        "stroke": "#b42c76",
        "strokeWidth": 2,
        "opacity": 1
      }
    }
    ```
  - Action: Performs server-side runtime validation via Zod schemas, then broadcasts the vector payload to all other participants in the board socket room.
