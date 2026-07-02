// ─── Unified Data Store (localStorage-backed, offline-first) ───────────────
// This is the source of truth for all UI when the backend is unavailable.

export interface Project {
  id: string;
  title: string;          // canonical — apiService maps 'name' to this
  name?: string;          // alias kept for any legacy references
  description: string;
  status: 'not_started' | 'in_progress' | 'done' | 'on_hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  health: 'stable' | 'at_risk' | 'delayed';
  progress: number;       // 0-100
  color: string;
  icon: string;
  dueDate: string | null;
  isArchived: boolean;
  ownerName: string;
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee: string;
  assigneeId?: number;
  dueDate: string;
  tags: string[];
  position: number;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Doc {
  id: string;
  projectId: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface CanvasNode {
  id: string;
  type: 'sticky' | 'rect' | 'circle' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  text?: string;
}

export interface CanvasEdge {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface CanvasState {
  projectId: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export interface Activity {
  id: string;
  workspaceId: number;
  entityType: string;
  action: string;
  metadata: { title?: string; [key: string]: any };
  user: { name: string; email: string };
  createdAt: string;
}

export interface Workspace {
  id: number;
  name: string;
  type: 'personal' | 'team' | 'organization';
  description?: string | null;
  ownerId: number;
}

const STORE_KEY = 'unified_project_workspace_data';
const SEED_KEY  = 'syncspace_seeded_v3';

export interface StoreData {
  projects: Project[];
  tasks: Task[];
  docs: Doc[];
  canvasStates: Record<string, CanvasState>;
  activities: Activity[];
  workspaces: Workspace[];
}

// ─── Rich Seed Data ─────────────────────────────────────────────────────────
const now = Date.now();

const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-1', title: 'SyncSpace Platform v2', name: 'SyncSpace Platform v2',
    description: 'Full redesign of the real-time collaboration engine with UCP protocol and AI Co-Pilot.',
    status: 'in_progress', priority: 'urgent', health: 'stable', progress: 68,
    color: '#b42c76', icon: 'rocket_launch', dueDate: '2026-08-15',
    isArchived: false, ownerName: 'Parth S.',
    createdAt: now - 30 * 864e5, updatedAt: now - 2 * 864e5,
  },
  {
    id: 'proj-2', title: 'Marketing Campaign Q3', name: 'Marketing Campaign Q3',
    description: 'Multi-channel launch campaign for the SyncSpace public beta across LinkedIn, Product Hunt and Twitter.',
    status: 'in_progress', priority: 'high', health: 'at_risk', progress: 40,
    color: '#f8ce2a', icon: 'campaign', dueDate: '2026-07-31',
    isArchived: false, ownerName: 'Aria Mehta',
    createdAt: now - 20 * 864e5, updatedAt: now - 1 * 864e5,
  },
  {
    id: 'proj-3', title: 'AI Co-Pilot Integration', name: 'AI Co-Pilot Integration',
    description: 'Integrate Vercel AI SDK with GPT-4o-mini for natural language board creation and diagram generation.',
    status: 'not_started', priority: 'high', health: 'stable', progress: 15,
    color: '#00d084', icon: 'auto_awesome', dueDate: '2026-09-01',
    isArchived: false, ownerName: 'Parth S.',
    createdAt: now - 10 * 864e5, updatedAt: now - 3 * 864e5,
  },
  {
    id: 'proj-4', title: 'Mobile App — React Native', name: 'Mobile App — React Native',
    description: 'Port the core whiteboard and kanban modules to a React Native shell for iOS and Android.',
    status: 'on_hold', priority: 'medium', health: 'delayed', progress: 25,
    color: '#3b82f6', icon: 'smartphone', dueDate: '2026-10-15',
    isArchived: false, ownerName: 'Dev Team',
    createdAt: now - 45 * 864e5, updatedAt: now - 5 * 864e5,
  },
  {
    id: 'proj-5', title: 'Design System Audit', name: 'Design System Audit',
    description: 'Audit and document all Neo-Brutalist design tokens, components and spacing system.',
    status: 'done', priority: 'low', health: 'stable', progress: 100,
    color: '#8b5cf6', icon: 'palette', dueDate: '2026-06-30',
    isArchived: false, ownerName: 'Aria Mehta',
    createdAt: now - 60 * 864e5, updatedAt: now - 7 * 864e5,
  },
];

const SEED_TASKS: Task[] = [
  // proj-1 tasks
  { id: 't-1', projectId: 'proj-1', title: 'Implement WebSocket UCP handshake', description: 'Build the Unified Concurrency Protocol message router with SPATIAL_VECTOR, SEQUENTIAL_TEXT and STRUCTURAL_LIST channels.', status: 'completed', priority: 'urgent', assignee: 'Parth S.', dueDate: '2026-07-10', tags: ['backend', 'realtime'], position: 0, order: 0, createdAt: now - 25 * 864e5, updatedAt: now - 3 * 864e5 },
  { id: 't-2', projectId: 'proj-1', title: 'Konva canvas rendering engine', description: 'Set up React-Konva with 60 FPS rendering, zoom/pan, and optimistic updates for vector shapes.', status: 'in_progress', priority: 'high', assignee: 'Parth S.', dueDate: '2026-07-20', tags: ['frontend', 'canvas'], position: 0, order: 0, createdAt: now - 20 * 864e5, updatedAt: now - 1 * 864e5 },
  { id: 't-3', projectId: 'proj-1', title: 'Smart connector auto-anchoring', description: 'Arrows that re-route when shapes move — implement bezier path recalculation.', status: 'in_progress', priority: 'high', assignee: 'Dev Team', dueDate: '2026-07-25', tags: ['canvas'], position: 1, order: 1, createdAt: now - 15 * 864e5, updatedAt: now - 2 * 864e5 },
  { id: 't-4', projectId: 'proj-1', title: 'JWT auth middleware + role guards', description: 'Implement RS256 JWT verification, workspace role checks (admin / member / viewer).', status: 'todo', priority: 'high', assignee: 'Parth S.', dueDate: '2026-08-01', tags: ['auth', 'backend'], position: 0, order: 0, createdAt: now - 10 * 864e5, updatedAt: now - 1 * 864e5 },
  { id: 't-5', projectId: 'proj-1', title: 'Export whiteboard as PNG/SVG', description: 'Use Konva stage export API to generate rasterized and vector exports.', status: 'todo', priority: 'medium', assignee: 'Dev Team', dueDate: '2026-08-10', tags: ['canvas', 'feature'], position: 1, order: 1, createdAt: now - 8 * 864e5, updatedAt: now - 1 * 864e5 },
  // proj-2 tasks
  { id: 't-6', projectId: 'proj-2', title: 'Write Product Hunt launch copy', description: 'Tagline, description, gallery images and maker comment for PH launch day.', status: 'in_progress', priority: 'urgent', assignee: 'Aria Mehta', dueDate: '2026-07-15', tags: ['marketing', 'copy'], position: 0, order: 0, createdAt: now - 18 * 864e5, updatedAt: now - 1 * 864e5 },
  { id: 't-7', projectId: 'proj-2', title: 'Design social media assets', description: 'Twitter/X banner, LinkedIn post graphics, and OG image for the landing page.', status: 'todo', priority: 'high', assignee: 'Aria Mehta', dueDate: '2026-07-20', tags: ['design', 'marketing'], position: 0, order: 0, createdAt: now - 12 * 864e5, updatedAt: now - 2 * 864e5 },
  { id: 't-8', projectId: 'proj-2', title: 'Email drip sequence setup', description: 'Configure Resend drip sequence: welcome → feature highlight → call to action.', status: 'completed', priority: 'medium', assignee: 'Dev Team', dueDate: '2026-07-08', tags: ['email', 'automation'], position: 0, order: 0, createdAt: now - 22 * 864e5, updatedAt: now - 5 * 864e5 },
  // proj-3 tasks
  { id: 't-9', projectId: 'proj-3', title: 'Integrate Vercel AI SDK', description: 'Set up streaming responses and function calling with @ai-sdk/react useChat hook.', status: 'todo', priority: 'high', assignee: 'Parth S.', dueDate: '2026-08-05', tags: ['ai', 'backend'], position: 0, order: 0, createdAt: now - 9 * 864e5, updatedAt: now - 1 * 864e5 },
  { id: 't-10', projectId: 'proj-3', title: 'Natural language board creation', description: '"Create a board for a Marketing Campaign" → AI generates columns and sample tasks via function calling.', status: 'todo', priority: 'high', assignee: 'Parth S.', dueDate: '2026-08-15', tags: ['ai', 'feature'], position: 1, order: 1, createdAt: now - 8 * 864e5, updatedAt: now - 1 * 864e5 },
];

const SEED_DOCS: Doc[] = [
  {
    id: 'doc-1', projectId: 'proj-1',
    title: 'Technical Architecture — UCP Protocol',
    content: `# Unified Concurrency Protocol\n\nThe UCP routes messages based on structural requirements:\n\n## Message Types\n\n- **SPATIAL_VECTOR** — Low-latency, lossy transmission for cursor movements\n- **SEQUENTIAL_TEXT** — Ordered delivery for text with sequence integrity  \n- **STRUCTURAL_LIST** — Transactional updates for Kanban tasks\n\n## Implementation Notes\n\nThe WebSocket connection is established via Socket.io with custom namespaces per workspace. Each message carries a \`type\` discriminator that routes it to the appropriate handler.\n\n\`\`\`typescript\ninterface UCPMessage {\n  type: 'SPATIAL_VECTOR' | 'SEQUENTIAL_TEXT' | 'STRUCTURAL_LIST';\n  payload: any;\n  timestamp: number;\n  userId: string;\n}\n\`\`\``,
    createdAt: now - 20 * 864e5, updatedAt: now - 2 * 864e5,
  },
  {
    id: 'doc-2', projectId: 'proj-2',
    title: 'Launch Campaign Brief',
    content: `# Q3 Launch Campaign Brief\n\n## Goal\nAchieve 500 beta signups within 2 weeks of Product Hunt launch.\n\n## Channels\n\n1. **Product Hunt** — Primary launch day announcement\n2. **Twitter/X** — Teaser threads + GIF demos\n3. **LinkedIn** — Long-form technical deep-dive post\n4. **Email** — Drip sequence to waitlist\n\n## Key Messages\n\n- **For developers**: "Stop context-switching. Build, plan and draw in one place."\n- **For designers**: "Whiteboard that syncs with your team's tasks in real-time."\n- **For PMs**: "AI that builds your Kanban board from a single sentence."`,
    createdAt: now - 15 * 864e5, updatedAt: now - 1 * 864e5,
  },
];

const SEED_CANVAS: Record<string, CanvasState> = {
  'proj-1': {
    projectId: 'proj-1',
    nodes: [
      { id: 'n-1', type: 'sticky', x: 80, y: 80, width: 200, height: 160, color: '#fef08a', text: '🚀 Goal\n\nShip UCP v1 before August sprint ends' },
      { id: 'n-2', type: 'sticky', x: 320, y: 80, width: 200, height: 160, color: '#fbcfe8', text: '⚡ Blocker\n\nNeed to finalize CRDT conflict resolution strategy' },
      { id: 'n-3', type: 'rect', x: 80, y: 300, width: 180, height: 80, color: '#bfdbfe', text: 'WebSocket Layer' },
      { id: 'n-4', type: 'rect', x: 320, y: 300, width: 180, height: 80, color: '#bbf7d0', text: 'Message Router' },
      { id: 'n-5', type: 'rect', x: 560, y: 300, width: 180, height: 80, color: '#fef08a', text: 'Client Sync' },
      { id: 'n-6', type: 'text', x: 180, y: 460, width: 300, height: 40, color: 'transparent', text: 'CI/CD Pipeline Flow' },
    ],
    edges: [
      { id: 'e-1', sourceId: 'n-3', targetId: 'n-4' },
      { id: 'e-2', sourceId: 'n-4', targetId: 'n-5' },
    ],
  },
  'proj-2': {
    projectId: 'proj-2',
    nodes: [
      { id: 'n-a', type: 'sticky', x: 60, y: 60, width: 200, height: 160, color: '#fef08a', text: '💡 Key Insight\n\nDevelopers love tools that reduce context switching' },
      { id: 'n-b', type: 'sticky', x: 300, y: 60, width: 200, height: 160, color: '#bbf7d0', text: '🎯 Target\n\n500 beta signups in 2 weeks post-launch' },
      { id: 'n-c', type: 'rect', x: 60, y: 280, width: 150, height: 70, color: '#fbcfe8', text: 'Product Hunt' },
      { id: 'n-d', type: 'rect', x: 240, y: 280, width: 150, height: 70, color: '#bfdbfe', text: 'Twitter/X' },
      { id: 'n-e', type: 'rect', x: 420, y: 280, width: 150, height: 70, color: '#fef08a', text: 'Email Drip' },
    ],
    edges: [
      { id: 'ea-1', sourceId: 'n-a', targetId: 'n-c' },
      { id: 'ea-2', sourceId: 'n-b', targetId: 'n-d' },
    ],
  },
};

const SEED_ACTIVITIES: Activity[] = [
  { id: 'act-1', workspaceId: 1, entityType: 'task', action: 'moved', metadata: { title: 'Konva canvas rendering engine' }, user: { name: 'Parth S.', email: 'parth@syncspace.io' }, createdAt: new Date(now - 1 * 3600e3).toISOString() },
  { id: 'act-2', workspaceId: 1, entityType: 'project', action: 'created', metadata: { title: 'AI Co-Pilot Integration' }, user: { name: 'Parth S.', email: 'parth@syncspace.io' }, createdAt: new Date(now - 3 * 3600e3).toISOString() },
  { id: 'act-3', workspaceId: 1, entityType: 'task', action: 'completed', metadata: { title: 'JWT auth middleware + role guards' }, user: { name: 'Aria Mehta', email: 'aria@syncspace.io' }, createdAt: new Date(now - 5 * 3600e3).toISOString() },
  { id: 'act-4', workspaceId: 1, entityType: 'doc', action: 'edited', metadata: { title: 'Technical Architecture — UCP Protocol' }, user: { name: 'Dev Team', email: 'dev@syncspace.io' }, createdAt: new Date(now - 8 * 3600e3).toISOString() },
  { id: 'act-5', workspaceId: 1, entityType: 'task', action: 'assigned', metadata: { title: 'Write Product Hunt launch copy' }, user: { name: 'Aria Mehta', email: 'aria@syncspace.io' }, createdAt: new Date(now - 12 * 3600e3).toISOString() },
  { id: 'act-6', workspaceId: 1, entityType: 'project', action: 'updated', metadata: { title: 'SyncSpace Platform v2' }, user: { name: 'Parth S.', email: 'parth@syncspace.io' }, createdAt: new Date(now - 24 * 3600e3).toISOString() },
  { id: 'act-7', workspaceId: 1, entityType: 'task', action: 'created', metadata: { title: 'Smart connector auto-anchoring' }, user: { name: 'Dev Team', email: 'dev@syncspace.io' }, createdAt: new Date(now - 28 * 3600e3).toISOString() },
];

const SEED_WORKSPACES: Workspace[] = [
  { id: 1, name: 'SyncSpace HQ', type: 'team', description: 'Main team workspace', ownerId: 1 },
];

// ─── Store Helpers ───────────────────────────────────────────────────────────
const defaultData: StoreData = {
  projects: [], tasks: [], docs: [], canvasStates: {}, activities: [], workspaces: [],
};

export const getStoreData = (): StoreData => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultData;
    return JSON.parse(raw) as StoreData;
  } catch (e) {
    console.error('Failed to load store data:', e);
    return defaultData;
  }
};

export const saveStoreData = (data: StoreData) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save store data:', e);
  }
};

/** Seeds the store once if it hasn't been seeded yet */
export const seedIfEmpty = () => {
  if (localStorage.getItem(SEED_KEY)) return;
  const data = getStoreData();
  if (data.projects.length === 0) {
    data.projects  = SEED_PROJECTS;
    data.tasks     = SEED_TASKS;
    data.docs      = SEED_DOCS;
    data.canvasStates = SEED_CANVAS;
    data.activities = SEED_ACTIVITIES;
    data.workspaces = SEED_WORKSPACES;
    saveStoreData(data);
    localStorage.setItem(SEED_KEY, '1');
  }
};

// ─── Project APIs ────────────────────────────────────────────────────────────
export const getProjects = () => getStoreData().projects;
export const getProject  = (id: string) => getProjects().find(p => p.id === id);
export const saveProject = (project: Project) => {
  const data = getStoreData();
  const index = data.projects.findIndex(p => p.id === project.id);
  if (index >= 0) { data.projects[index] = project; } else { data.projects.push(project); }
  saveStoreData(data);
};
export const deleteProject = (id: string) => {
  const data = getStoreData();
  data.projects    = data.projects.filter(p => p.id !== id);
  data.tasks       = data.tasks.filter(t => t.projectId !== id);
  data.docs        = data.docs.filter(d => d.projectId !== id);
  delete data.canvasStates[id];
  saveStoreData(data);
};

// ─── Task APIs ───────────────────────────────────────────────────────────────
export const getTasks = (projectId: string) =>
  getStoreData().tasks.filter(t => t.projectId === projectId).sort((a, b) => a.order - b.order);
export const saveTask = (task: Task) => {
  const data = getStoreData();
  const index = data.tasks.findIndex(t => t.id === task.id);
  if (index >= 0) { data.tasks[index] = task; } else { data.tasks.push(task); }
  saveStoreData(data);
};
export const saveTasks = (tasks: Task[]) => {
  const data = getStoreData();
  for (const task of tasks) {
    const index = data.tasks.findIndex(t => t.id === task.id);
    if (index >= 0) { data.tasks[index] = task; } else { data.tasks.push(task); }
  }
  saveStoreData(data);
};
export const deleteTask = (id: string) => {
  const data = getStoreData();
  data.tasks = data.tasks.filter(t => t.id !== id);
  saveStoreData(data);
};

// ─── Doc APIs ────────────────────────────────────────────────────────────────
export const getDocs  = (projectId: string) => getStoreData().docs.filter(d => d.projectId === projectId);
export const getDoc   = (id: string) => getStoreData().docs.find(d => d.id === id);
export const saveDoc  = (doc: Doc) => {
  const data = getStoreData();
  const index = data.docs.findIndex(d => d.id === doc.id);
  if (index >= 0) { data.docs[index] = doc; } else { data.docs.push(doc); }
  saveStoreData(data);
};
export const deleteDoc = (id: string) => {
  const data = getStoreData();
  data.docs = data.docs.filter(d => d.id !== id);
  saveStoreData(data);
};

// ─── Canvas APIs ─────────────────────────────────────────────────────────────
export const getCanvasState = (projectId: string): CanvasState => {
  const data = getStoreData();
  return data.canvasStates[projectId] || { projectId, nodes: [], edges: [] };
};
export const saveCanvasState = (state: CanvasState) => {
  const data = getStoreData();
  data.canvasStates[state.projectId] = state;
  saveStoreData(data);
};

// ─── Activity & Workspace APIs ───────────────────────────────────────────────
export const getActivitiesFromStore = (): Activity[] => getStoreData().activities;
export const getWorkspacesFromStore  = (): Workspace[] => getStoreData().workspaces;
