# SyncSpacee - Project Synopsis

## Project Title
**SyncSpacee: AI-Powered Real-Time Collaborative Workspace with Unified Concurrency Protocol**

---

## 1. Abstract
SyncSpacee is a real-time collaborative workspace that unifies project management (Kanban), technical diagramming (Whiteboard), and intelligent automation (AI Assistant) into a single synchronized platform. The system addresses the fragmentation problem in modern team workflows by providing a unified environment where heterogeneous data types—vector graphics, structured tasks, and text—coexist with sub-100ms synchronization latency.

The platform is built on a novel **Unified Concurrency Protocol (UCP)** that routes messages based on their structural requirements, optimizing for both latency and consistency. An embedded **AI Agent** powered by Large Language Models (LLMs) assists users by automating board creation, generating diagrams from natural language, and providing context-aware workflow suggestions.

---

## 2. Objectives

### Primary Objectives
1. **Design and implement a Unified Concurrency Protocol** for real-time synchronization of heterogeneous data types (spatial vectors, sequential text, structural lists) across distributed clients.

2. **Develop an infinite canvas whiteboard** with vector graphics support (shapes, connectors, sticky notes) capable of rendering thousands of objects at 60 FPS.

3. **Build an integrated Kanban board system** with drag-and-drop task management, deadlines, and multi-user real-time updates.

4. **Integrate an AI Assistant** using LLM function calling to automate:
   - Natural language board and task creation
   - Flowchart and pipeline diagram generation on the whiteboard
   - Context-aware workflow suggestions

### Secondary Objectives
5. Implement secure user authentication using JWT tokens and role-based access control.

6. Design a scalable architecture using WebSocket-based communication (Socket.io) for low-latency updates.

7. Ensure data persistence using PostgreSQL with JSONB storage for efficient vector data retrieval.

---

## 3. System Architecture

### 3.1. Unified Concurrency Protocol (UCP)
The backbone of SyncSpacee is a custom WebSocket protocol designed to handle polymorphic data streams. Unlike traditional CRDTs that treat all data uniformly, UCP routes messages based on their structural requirements:

- **SPATIAL_VECTOR**: Low-latency, lossy transmission for cursor movements and drawing paths
- **SEQUENTIAL_TEXT**: Ordered delivery for text editing with sequence integrity
- **STRUCTURAL_LIST**: Transactional updates for Kanban tasks ensuring strict consistency

### 3.2. Database & Data Model
PostgreSQL with Drizzle ORM for type-safe queries. Whiteboard vector data stored as optimized JSONB blobs.

### 3.3. Frontend Engineering
React-Konva rendering engine supporting thousands of vector shapes at 60 FPS with optimistic UI updates.

---

## 4. Core Features

### 4.1. Infinite Canvas Whiteboard
- Vector tools: Brush, Eraser, Rectangles, Circles, Arrows with auto-anchoring
- Smart connectors that update dynamically as objects move
- Export engine for PNG/JPG rasterization

### 4.2. Project Management (Kanban)
- Drag-and-drop task lifecycles (Todo → In Progress → Done)
- Real-time multi-user updates
- Deadline tracking and priority assignment

### 4.3. AI Assistant (Co-Pilot)
- **Natural Language Board Creation**: "Create a board for a Marketing Campaign" → AI generates columns and sample tasks
- **Diagram Generation**: "Draw a CI/CD pipeline" → AI injects vector nodes directly onto canvas
- **Workflow Automation**: Auto-assigns tasks based on team velocity and deadline proximity
- **Context-Aware Suggestions**: Reads board state and suggests next steps

---

## 5. Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 19, TypeScript, Vite | Component-based UI |
| **Graphics** | Konva / React-Konva | High-performance 2D canvas |
| **Styling** | TailwindCSS | Utility-first CSS |
| **Backend** | Node.js, Express.js | REST API & business logic |
| **WebSockets** | Socket.io | Real-time bidirectional sync |
| **Database** | PostgreSQL | Persistent storage |
| **ORM** | Drizzle ORM | Type-safe database queries |
| **Validation** | Zod | Runtime schema validation |
| **AI Provider** | OpenAI (GPT-4o-mini) | Natural language understanding |
| **AI SDK** | Vercel AI SDK (`ai`) | Streaming responses, function calling |
| **Client AI** | `@ai-sdk/react` | `useChat` hook for streaming UI |

---

## 6. References

1. **Almeida, P. S., Shoker, A., & Baquero, C. (2023).** "Approaches to Conflict-free Replicated Data Types." *arXiv preprint arXiv:2310.18220*. [https://arxiv.org/abs/2310.18220](https://arxiv.org/abs/2310.18220)
   - *Relevance: Foundational research on CRDTs for real-time collaborative editing, informing our Unified Concurrency Protocol design.*

2. **Kleppmann, M., & Beresford, A. R. (2017).** "A Conflict-Free Replicated JSON Datatype." *IEEE Transactions on Parallel and Distributed Systems, 28(10), 2733-2746*.
   - *Relevance: Informs JSONB-based storage design for whiteboard vector data with conflict resolution.*

3. **Wei, J. et al. (2022).** "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." *Advances in Neural Information Processing Systems (NeurIPS 2022)*.
   - *Relevance: Theoretical basis for AI Agent prompt engineering and structured task generation.*

4. **Schick, T. et al. (2023).** "Toolformer: Language Models Can Teach Themselves to Use Tools." *arXiv preprint arXiv:2302.04761*.
   - *Relevance: Foundation for LLM function calling architecture used in AI Assistant for board/diagram generation.*

5. **Sun, C., & Ellis, C. (1998).** "Operational Transformation in Real-Time Group Editors: Issues, Algorithms, and Achievements." *Proceedings of the ACM Conference on Computer Supported Cooperative Work (CSCW)*.
   - *Relevance: Classic reference for real-time collaboration algorithms, contrasted with our CRDT-inspired approach.*

---

## 7. Expected Outcomes
1. A fully functional real-time collaborative workspace with <100ms sync latency
2. AI-powered automation reducing project setup time by 70%
3. Unified platform eliminating context-switching between multiple tools
4. Scalable architecture supporting 50+ concurrent users per board

---

## 8. Conclusion
SyncSpacee addresses the critical need for unified collaboration tools in modern distributed teams. By combining real-time synchronization, visual ideation, and AI-powered automation, the platform transforms how teams plan, execute, and track projects. The novel Unified Concurrency Protocol ensures optimal performance for diverse data types, while the AI Assistant reduces cognitive load by handling repetitive setup and organizational tasks.

---

**Submitted by:** [Student Name(s)]  
**Date:** January 20, 2026  
**Guide:** [Faculty Name]
