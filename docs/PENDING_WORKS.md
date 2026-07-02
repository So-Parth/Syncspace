# Feature Inventory & Roadmap (SyncSpacee v2)

This document contains a comprehensive review of the features implemented in **SyncSpacee v2**, identifying fully working systems, pending features (mock states/placeholders), and design gaps to address in future milestones.

---

## 1. Working Features (Production-Ready)

### A. Authentication & User Administration
- **Capabilities:**
  - Standard User Sign-Up and User Sign-In using secure JSON Web Tokens (JWT).
  - Strict client-side and server-side validation (email regex, password requirements, name length).
  - Password encryption on storage using `bcryptjs` with 12 salt rounds.
  - Token-validated middleware guards protect private board resources and workspaces.
- **Reference Files:**
  - Frontend: [LoginPage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/LoginPage.tsx), [ProfilePage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/ProfilePage.tsx)
  - Backend: [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L105-L226) (Auth API routes), [authMiddleware.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/middleware/authMiddleware.ts)

### B. Workspace Management
- **Capabilities:**
  - Automated workspace provisioning on registration or first-login (ensures a user always has at least one personal workspace).
  - Workspace API supports database creation and organization routing.
- **Reference Files:**
  - Backend: [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L452-L494)

### C. Kanban Board (Project Tracker)
- **Capabilities:**
  - Dynamic goal/project creation with priority states (`low`, `medium`, `high`, `urgent`), health indicators (`stable`, `at_risk`, `delayed`), due dates, and progress percentages.
  - Interactive board generation: when a project is created, the system auto-provisions three standard columns: `To Do`, `In Progress`, and `Done` with distinct Neo-Brutalist themes.
  - Task cards support detailed descriptions, checklist tasks, assignee links, story points, and task types.
  - Fluid drag-and-drop operations powered by `@dnd-kit/core` with coordinate offsets, sending move transaction payloads to the backend on release.
- **Reference Files:**
  - Frontend Components: [KanbanBoard.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/components/Kanban/KanbanBoard.tsx), [KanbanColumn.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/components/Kanban/KanbanColumn.tsx), [TaskModal.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/components/Kanban/TaskModal.tsx)
  - Backend: [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L496-L808) (Goals, Columns, Tasks APIs)

### D. Infinite Canvas Whiteboard
- **Capabilities:**
  - High-performance, zoomable infinite canvas using `react-konva` (rendering 1000+ vector instances at 60 FPS).
  - Active Vector Tools: Brush/Pen drawing, Eraser (custom thickness), Rectangle, Circle, Text tool (click-to-write input area), Sticky Notes, and customizable Arrow Connectors (supporting 90° angle anchors).
  - Image imports: drag/upload PNG/JPG images and scale them dynamically on the Stage.
  - Local database save mechanism capturing state as a JSONB coordinate tree.
  - Export capabilities: download stage rasterizations as PNG screenshots.
  - Multiplayer cursor synchronization: displays usernames and colors of other active board editors.
- **Reference Files:**
  - Frontend: [WhiteboardCanvas.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/components/WhiteboardCanvas.tsx), [InfiniteGrid.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/components/InfiniteGrid.tsx)
  - Backend: [socketHandler.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/handlers/socketHandler.ts) (Real-time Drawing & Cursors)

### E. Archive Registry
- **Capabilities:**
  - Dedicated page for archiving inactive goals and projects.
  - Restores (unarchives) items or deletes them permanently from the PostgreSQL database (clears out child tasks/columns to prevent orphan records).
- **Reference Files:**
  - Frontend: [ArchivePage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/ArchivePage.tsx)
  - Backend: [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L521-L532) & [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L601-L623)

### F. Reports & Audit Trail
- **Capabilities:**
  - Analytics panel displaying simulated team indicators (Velocity, Active Tasks counts, Team engagement scores).
  - Activity log listener: updates a workspace events feed (`activities` table) when projects are created, modified, or archived.
- **Reference Files:**
  - Frontend: [ReportsPage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/ReportsPage.tsx)
  - Backend: [server.ts](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/server/src/server.ts#L420-L450)

---

## 2. Pending Works & Placeholder States

The following subsystems are designed but have placeholder layers or incomplete end-to-end flows:

### A. Real-Time AI Copilot Integration
- **Status:** **Design Planned, Code Pending**
  - **The Plan:** Vercel AI SDK (`ai`) paired with OpenAI (`GPT-4o-mini`) function calling will handle:
    - *"Create a board for a product launch"* → AI invokes database column and task insertion routines.
    - *"Draw a flowchart"* → AI inserts Konva vector coordinates directly into the board table.
  - **Current State:** The mock insights are statically displayed on the [ReportsPage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/ReportsPage.tsx#L204-L237) and [BoardGrid.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/BoardGrid.tsx#L4-L11). Actual chat API endpoints (`/api/chat` or `/api/copilot`) and AI streaming modules do not exist on the server.

### B. Sidebar Placeholders
- **Status:** **UI Mocked**
  - Several navigation routes in [App.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/App.tsx#L169-L173) render static placeholder divs:
    - **Drafts:** `/dashboard/drafts`
    - **Shared:** `/dashboard/shared` (Needs logic to query board permissions).
    - **Starred:** `/dashboard/starred` (Needs table updates to flag favorite boards).
    - **Team Settings:** `/dashboard/team` (Needs workspace member overview UI).

### C. Workspace Collaboration Admin (Invites & Permissions)
- **Status:** **Database Schema Complete, Backend API Partial, UI Missing**
  - **Current State:** While database tables for invites and memberships (`workspaceMembers`, `workspaceInvites`, `boardPermissions`) exist and API endpoints for board sharing are implemented (`/api/boards/:id/share`), the client lacks the user interface to manage workspace invites and membership lists.

### D. Settings Dashboard Operations (Dark Mode & Security)
- **Status:** **UI Mocked**
  - The [SettingsPage.tsx](file:///d:/Codes/Winter%20Arc/Project/SyncSpacee/client/src/pages/Dashboard/SettingsPage.tsx) displays toggles for Dark Mode and Two-Factor Authentication. These toggles update the local state but do not persist preferences to the backend database or toggle system-wide CSS classes.

---

## 3. Next Milestone Checklist

To move from the current v2 prototype to a full production release, the following tasks must be scheduled:
- [ ] **AI Endpoint integration:** Install `@ai-sdk/openai` in the server and implement the `/api/chat` endpoint with tool-calling to automate card and drawing vector creations.
- [ ] **Invite management interface:** Replace the mock "Invite Member" button in the dashboard sidebar with a modal dialog that invokes `/api/workspaces/:id/invite` to generate link tokens.
- [ ] **Persisted Account Settings:** Update the `users` table to store theme configurations and connection preferences, replacing the mock state in `SettingsPage.tsx`.
- [ ] **Shared Boards listing:** Bind the `/dashboard/shared` view to call an API querying `board_permissions` where user's email matches the session.
