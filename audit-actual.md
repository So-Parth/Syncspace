# What works
- The backend server is serving API requests.
- Front-end routing works (can see Dashboard, Login, pages).
- Basic database schema exists and models are well-defined.
- The project grid and kanban board renders (albeit using local storage mock data/services currently).

# Whiteboard — current state
- The `CanvasView.tsx` component exists but was drastically simplified to use native HTML DIVs and SVGs instead of Konva.
- Primitives like "Rect", "Circle", "StickyNote", "Text", "Arrow" exist as internal types inside `CanvasView`, but tools like "Pen", "Eraser", and "Image" that existed in `types/canvas.ts` are completely missing.
- Rendering works via React state, but does not rely on `react-konva`.
- Event handlers are basic (drag, pan, zoom, draw edge), but disconnected from full collaboration (unlike what `socket.io` imports might suggest).
- It's a completely reduced/stubbed tool compared to what was likely originally an interactive Konva board.

# Projects and tasks — actual connection
- In the actual code, tasks and projects are connected via a `projectId` field on the task.
- Currently, `client/src/services/store.ts` handles tasks and projects together in memory/localStorage (using `data.projects` and `data.tasks`), rather than pulling from the `server/src/db/schema.ts` tables.
- The `CanvasView` is tied to projects via a `projectId` prop (in `ProjectDetailPage.tsx` and `CanvasView.tsx`) instead of using the native database `boards` table!

# Button and action map — actual
| Location | Element | Actual behaviour |
|---|---|---|
| Project View | Whiteboard tab | Triggers local CanvasView rendering which saves to local storage |
| CanvasView | Toolbar icons | Allows selecting tool (Rect, Circle, Arrow, Sticky) and creating nodes |
| CanvasView | Node selection | Allows deleting with Trash icon and dragging around |

# Bug list
- CRITICAL | server/src/db/schema.ts | 93 | `taskId` is integer, but references `tasks.id` which is `uuid`. | Schema migration mismatch/typo
- HIGH | client/src/components/CanvasView.tsx | N/A | Whiteboard is completely missing Konva implementation, drawing tools like Pen and Eraser are gone, relying on simple divs. | Over-simplified by AI previously
- HIGH | server/src/db/index.ts | 337 | Use of `require('crypto')` inside standard ESM or compiled TS file locally. It was fixed to use `await import('crypto')` recently. | Invalid ESM import pattern
