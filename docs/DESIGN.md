# Design System: The Kinetic Editorial (SyncSpacee v2)

## 1. Design Philosophy: "The Structured Playground"
SyncSpacee v2 rejects standard modern SaaS minimalism. Flat interfaces are often visually monotonous and lack a tactile relationship with the user. Our creative north star is **"The Structured Playground"**, a blend of **Neo-Brutalism** and **Pop-Art**.

We achieve this with **Intentional Displacement**:
*   Thick, structural **2px/4px solid black borders** instead of subtle gray lines.
*   **Hard-offset shadows** (100% opacity, no blur) that make cards and buttons appear cut out of paper.
*   **Overlapping geometric elements** that create a sense of mechanical assembly.
*   A balance of authority (rigid typography and grids) and playfulness (neon digital accents and dot textures).

---

## 2. Color System & Surface Architecture

Our palette is a dialogue between warm, heritage backgrounds and digital neon highlights. In the codebase, these are defined as tailwind custom colors (e.g. prefix `ss-`).

| Token Name | Hex Value | Purpose & Usage Guidelines |
|---|---|---|
| **`ss-background` / `ss-surface`** | `#fffbff` | Primary background cream canvas. Prevents digital fatigue and creates a gallery-like backdrop. |
| **`ss-surface-container-low`** | `#fffae1` | Warmer workspace cream, used as sidebar backgrounds and panels. |
| **`ss-surface-container-high`**| `#f6f0bc` | Secondary background card shade to group sub-elements. |
| **`ss-primary`** | `#b42c76` | **Vibrant Pink:** Primary brand identity. Used for high-action CTAs, headers, and selection highlights. |
| **`ss-primary-container`** | `#ff6cb4` | **Light Pink:** Active selection states, tags, and progress bar fills. |
| **`ss-secondary`** | `#006d8f` | **Vibrant Cyan:** Primary cool accent. Used for secondary buttons and indicators. |
| **`ss-secondary-container`** | `#94dbff` | **Light Cyan:** Selection chips, search bar highlights, and tags. |
| **`ss-tertiary`** | `#796200` | **Heritage Olive:** Used for dark highlights and warnings. |
| **`ss-tertiary-container`** | `#f8ce2a` | **Bright Yellow:** Notification badges, alert chips, and priority tags. |
| **`ss-panel`** | `#1a1a1a` | **Tactile Dark:** Used for floating property dashboards and canvas configuration overlays. |

### The "No-Line" Rule for Sections
We enforce a strict rule: **Do not use 1px gray borders to section pages.** Page compartments must be partitioned by:
1.  **Tonal Tints:** Shifting from `ss-surface` (`#fffbff`) to `ss-surface-container-high` (`#f6f0bc`).
2.  **Geometric Canvas Textures:** Applying custom grids or dot patterns (`pattern-dots-subtle`, `canvas-grid`) to isolate the active workspace from navigation borders.

---

## 3. Typography: The Editorial Voice

We pair display headings with readable utility text to project an authoritative editorial style:

- **Display & Headlines (Epilogue):** Set to Extra Bold (`fontWeight: 800` or `900`). Epilogue features geometric quirks that give the interface its Pop-Art character. Tight letter spacing (`tracking-editorial` / `-0.02em`) is used for display elements to look like a locked-in printed magazine.
- **Body, UI labels, and Inputs (Inter):** Clean sans-serif set to regular/medium weights (`fontWeight: 400` or `500`) to anchor the system's legibility.
- **System Labels (Inter):** Small labels always use `fontWeight: 700` or `800` (`font-bold`) to ensure readability against bold components.

---

## 4. Depth & Elevation: Hard Offsets

We discard soft, fuzzy drop shadows. Objects exist in stacked cardstock layers. Depth is configured by:

*   **The Border Rule:** Every functional card, button, and text input has a `2px` or `4px` solid black border (`#000000` or `ss-on-background`).
*   **Shadow Offsets:** Drop shadows are sharp, colored offsets at 100% opacity:
    - Cards/Banners: `shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]` or `shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`
    - Small Tags/Chips: `shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`
*   **Floating Property Panels:** Glassmorphic rendering with `ss-surface-container-highest` (`#f0eab4`) or dark `#1a1a1a` at 90% opacity, layered with a `20px` backdrop blur (`backdrop-filter: blur(20px)`).

---

## 5. Component Style Specifications

### A. Tactile Interactive Buttons (`.neo-btn`)
To create physical engagement, buttons must react dynamically to user input:
- **Idle State:** 2px solid black border, `shadow-neo` (`4px 4px 0px 0px black`), rounded corners.
- **Hover State:** Translate `-2px` on the Y and X axes. The shadow expands to `6px 6px` to simulate lifting off the page.
- **Active (Click) State:** Shift `2px` down and right. The shadow collapses (`0px`), simulating pressing flat into the canvas surface.

### B. Property Panels & Inputs (`.neo-input`)
- **Properties Sidebar:** Dark panel background (`ss-panel` - `#1a1a1a`) to establish focus.
- **Inputs:** Dark grey surface background (`#333333`) with white text. Focused states are signaled using a bright cyan border glow (`ss-secondary` - `#006d8f`) rather than standard white focus outlines.
- **Corner Radius:** Standardized `0.75rem` (12px) for cards, `1.5rem` (24px) for action pills.

### C. The Signature "Action Chip" (`.neo-chip`)
Used as status markers or category options. Built with high-contrast colored backgrounds (`ss-primary-container`, `ss-secondary-container`, `ss-tertiary-container`), framed by a 2px black outline.

---

## 6. Design Best Practices: Do's and Don'ts

### Do:
- **Do** overlap layers. Let progress indicators or avatar nodes overlap borders slightly to emphasize depth.
- **Do** use strict spacing scales (`spacing-neo-2`, `spacing-neo-4`).
- **Do** use high-contrast color pairs (e.g., black text on bright yellow cards).
- **Do** apply a `2% Noise Grain` overlay to primary color blocks to add texture.

### Don't:
- **Don't** use soft blur shadows for primary UI cards. If it doesn't look like cut cardstock, it is too soft.
- **Don't** use standard white background (`#ffffff`). Always use the cream backdrop `ss-background` (`#fffbff`) or container-low (`#fffae1`).
- **Don't** use thin, 1px grey divider lines.
- **Don't** center-align long passages of editorial text. Keep display text left-aligned with generous white space.
