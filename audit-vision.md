# Product summary
SyncSpace looks to be a collaborative workspace tool intended for managing projects, tasks, and providing a whiteboard/canvas interface for visual collaboration. It includes authentication, role-based access, and integrations like a dashboard and docs views.

# Core user flows
1. User logs in → dashboard loads → user sees unified workspace view.
2. User creates a project → backend creates project → project appears in grid.
3. User adds a task in Kanban → task saved to project → board reflects new task.
4. User clicks 'Whiteboard Canvas' on a project → loads `CanvasView` → User can add stickies and shapes, draw arrows.

# Feature list
- **Projects**: Create, update, view, archive.
- **Tasks**: Kanban board, drag and drop, assignment.
- **Whiteboard**: Real-time collaborative canvas, shapes, text, arrows, stickies.
- **Navigation**: Dashboard, Starred, Shared, Reports, Settings.
- **Auth**: Login, JWT, User accounts, Workspaces, Invites.

# Intended data model
- User (email, name, password)
- Workspace (name, type, ownerId)
- Project (title, status, priority, workspaceId)
- Task (title, status, projectId)
- Board/Canvas (title, content, workspaceId)
- Entities relation: Users have Workspaces -> Workspaces have Projects/Boards -> Projects have Tasks.

# Button and action map
| Location | Element | Intended action |
|---|---|---|
| Dashboard | "Create Project" button | Opens modal to create a new project |
| Kanban | "Add Task" button | Opens modal to create a new task |
| Whiteboard | Toolbar "Tool" buttons | Switches between drawing/selection tools |
