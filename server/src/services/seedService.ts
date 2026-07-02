import { db } from '../db';
import { projects, tasks, boards, activities } from '../db/schema';

export async function seedWorkspaceData(userId: number, workspaceId: number): Promise<void> {
  try {
    const now = new Date();

    // 1. Seed Projects
    const [project1] = await db.insert(projects).values({
      workspaceId,
      title: 'SyncSpace Platform v2',
      description: 'Full redesign of the real-time collaboration engine with UCP protocol and AI Co-Pilot.',
      status: 'in_progress',
      priority: 'urgent',
      health: 'stable',
      progress: 68,
      icon: 'rocket_launch',
      dueDate: new Date(now.getTime() + 45 * 864e5), // 45 days in future
      ownerId: userId,
      createdAt: new Date(now.getTime() - 30 * 864e5),
      updatedAt: now,
    }).returning();

    const [project2] = await db.insert(projects).values({
      workspaceId,
      title: 'Marketing Campaign Q3',
      description: 'Multi-channel launch campaign for the SyncSpace public beta across LinkedIn, Product Hunt and Twitter.',
      status: 'in_progress',
      priority: 'high',
      health: 'at_risk',
      progress: 40,
      icon: 'campaign',
      dueDate: new Date(now.getTime() + 30 * 864e5),
      ownerId: userId,
      createdAt: new Date(now.getTime() - 20 * 864e5),
      updatedAt: now,
    }).returning();

    const [project3] = await db.insert(projects).values({
      workspaceId,
      title: 'AI Co-Pilot Integration',
      description: 'Integrate Vercel AI SDK with GPT-4o-mini for natural language board creation and diagram generation.',
      status: 'not_started',
      priority: 'high',
      health: 'stable',
      progress: 15,
      icon: 'auto_awesome',
      dueDate: new Date(now.getTime() + 60 * 864e5),
      ownerId: userId,
      createdAt: new Date(now.getTime() - 10 * 864e5),
      updatedAt: now,
    }).returning();

    const [project4] = await db.insert(projects).values({
      workspaceId,
      title: 'Mobile App — React Native',
      description: 'Port the core whiteboard and kanban modules to a React Native shell for iOS and Android.',
      status: 'on_hold',
      priority: 'medium',
      health: 'delayed',
      progress: 25,
      icon: 'smartphone',
      dueDate: new Date(now.getTime() + 90 * 864e5),
      ownerId: userId,
      createdAt: new Date(now.getTime() - 45 * 864e5),
      updatedAt: now,
    }).returning();

    const [project5] = await db.insert(projects).values({
      workspaceId,
      title: 'Design System Audit',
      description: 'Audit and document all Neo-Brutalist design tokens, components and spacing system.',
      status: 'done',
      priority: 'low',
      health: 'stable',
      progress: 100,
      icon: 'palette',
      dueDate: new Date(now.getTime() - 2 * 864e5), // finished 2 days ago
      ownerId: userId,
      createdAt: new Date(now.getTime() - 60 * 864e5),
      updatedAt: now,
    }).returning();

    // Log Activity for project creation
    if (project1) {
      await db.insert(activities).values({
        workspaceId,
        userId,
        action: 'created',
        entityType: 'project',
        entityId: Number(project1.id) || 1, // fallback for mock JSON DB auto-increment representation
        metadata: { title: project1.title }
      }).catch(() => {});
    }

    // 2. Seed Tasks for Project 1
    if (project1) {
      await db.insert(tasks).values([
        {
          projectId: project1.id,
          title: 'Implement WebSocket UCP handshake',
          description: 'Build the Unified Concurrency Protocol message router with SPATIAL_VECTOR, SEQUENTIAL_TEXT and STRUCTURAL_LIST channels.',
          status: 'completed',
          priority: 'urgent',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 5 * 864e5),
          position: 0,
        },
        {
          projectId: project1.id,
          title: 'Konva canvas rendering engine',
          description: 'Set up React-Konva with 60 FPS rendering, zoom/pan, and optimistic updates for vector shapes.',
          status: 'in_progress',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 10 * 864e5),
          position: 1,
        },
        {
          projectId: project1.id,
          title: 'Smart connector auto-anchoring',
          description: 'Arrows that re-route when shapes move — implement bezier path recalculation.',
          status: 'in_progress',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 15 * 864e5),
          position: 2,
        },
        {
          projectId: project1.id,
          title: 'JWT auth middleware + role guards',
          description: 'Implement RS256 JWT verification, workspace role guards (admin / member / viewer).',
          status: 'todo',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 20 * 864e5),
          position: 3,
        },
        {
          projectId: project1.id,
          title: 'Export whiteboard as PNG/SVG',
          description: 'Use Konva stage export API to generate rasterized and vector exports.',
          status: 'todo',
          priority: 'medium',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 25 * 864e5),
          position: 4,
        }
      ]).catch(() => {});

      // Seed board canvas content for Project 1
      await db.insert(boards).values({
        id: project1.id, // Project UUID matches Board ID in StandaloneWhiteboardPage
        title: `${project1.title} Board`,
        workspaceId,
        ownerId: userId,
        isPublic: true,
        content: {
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
          ]
        }
      }).catch(() => {});
    }

    // 3. Seed Tasks for Project 2
    if (project2) {
      await db.insert(tasks).values([
        {
          projectId: project2.id,
          title: 'Write Product Hunt launch copy',
          description: 'Tagline, description, gallery images and maker comment for PH launch day.',
          status: 'in_progress',
          priority: 'urgent',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 3 * 864e5),
          position: 0,
        },
        {
          projectId: project2.id,
          title: 'Design social media assets',
          description: 'Twitter/X banner, LinkedIn post graphics, and OG image for the landing page.',
          status: 'todo',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 7 * 864e5),
          position: 1,
        },
        {
          projectId: project2.id,
          title: 'Email drip sequence setup',
          description: 'Configure Resend drip sequence: welcome → feature highlight → call to action.',
          status: 'completed',
          priority: 'medium',
          assigneeId: userId,
          dueDate: new Date(now.getTime() - 2 * 864e5),
          position: 2,
        }
      ]).catch(() => {});

      // Seed board canvas content for Project 2
      await db.insert(boards).values({
        id: project2.id,
        title: `${project2.title} Board`,
        workspaceId,
        ownerId: userId,
        isPublic: true,
        content: {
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
          ]
        }
      }).catch(() => {});
    }

    // 4. Seed Tasks for Project 3
    if (project3) {
      await db.insert(tasks).values([
        {
          projectId: project3.id,
          title: 'Integrate Vercel AI SDK',
          description: 'Set up streaming responses and function calling with @ai-sdk/react useChat hook.',
          status: 'todo',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 15 * 864e5),
          position: 0,
        },
        {
          projectId: project3.id,
          title: 'Natural language board creation',
          description: '"Create a board for a Marketing Campaign" → AI generates columns and sample tasks via function calling.',
          status: 'todo',
          priority: 'high',
          assigneeId: userId,
          dueDate: new Date(now.getTime() + 25 * 864e5),
          position: 1,
        }
      ]).catch(() => {});
    }

    console.log(`[SeedService] Workspace ${workspaceId} seeded successfully for user ${userId}`);
  } catch (err) {
    console.error('[SeedService] Failed to seed workspace data:', err);
  }
}
