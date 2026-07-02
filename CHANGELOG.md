# Changelog

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-03-29

### Added
- **Goals Tracker** — Full goal CRUD with progress tracking (`GoalsPage.tsx`, `GoalDetailPage.tsx`)
- **Kanban Board** — Workspace-based Kanban board component with drag-and-drop support (`components/Kanban/`)
- **Auth Middleware Hardening** — Added token undefined guards in `authMiddleware.ts` for `jwt.verify`
- **`@types/pg`** — Added PostgreSQL type declarations for strict TypeScript compilation

### Changed
- **Dashboard Layout** — Updated sidebar navigation with Goals link and profile menu improvements
- **Whiteboard Canvas** — Updated canvas component with enhanced features
- **Properties Panel** — Updated properties panel with additional options
- **SyncSpace Layout** — Refined layout component
- **Memphis CSS** — Moved `@import` to top of file (PostCSS compliance), added font-inter utility
- **Database Schema** — Updated schema with new tables/columns for goals and workspaces
- **Server** — Updated server routes and configuration
- **Client Dependencies** — Updated `package.json` with new dependencies

### Fixed
- **TypeScript Build Errors** — Fixed implicit `any` types in `db/index.ts` pool callbacks
- **Auth Middleware** — Fixed `jwt.verify` overload mismatch by adding token undefined guards
- **CSS Import Order** — Fixed `@import must precede all other statements` PostCSS error

## [0.1.0] - 2026-01-13

### Added
- Initial project setup with React + Vite client and Express + TypeScript server
- User authentication (sign up / sign in) with JWT
- Whiteboard canvas with infinite grid
- Dashboard with board management
- PostgreSQL database with Drizzle ORM
