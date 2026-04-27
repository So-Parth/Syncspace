# Design System Document: The Kinetic Editorial

## 1. Overview & Creative North Star
**Creative North Star: "The Structured Playground"**

This design system rejects the sterile, "safe" minimalism of modern SaaS in favor of an assertive, high-energy aesthetic where Neo-Brutalism meets Pop-Art. It is designed to feel like a high-end creative magazine—deliberate, bold, and tactile. 

We break the "standard template" look through **Intentional Displacement**. By using heavy offsets, thick 2px strokes, and overlapping geometric layers, we move away from flat digital interfaces toward a world that feels physically constructed. The system balances "Professionalism" through rigid typography and "Playfulness" through a high-contrast, "ink-on-paper" vibration.

---

## 2. Colors & Surface Architecture

The palette is a high-contrast dialogue between warm heritage tones and neon digital accents.

### Color Tokens
- **Background (`#fffbff`) / Surface-Container-Low (`#fffae1`):** Use these warm, cream-based tones as the primary canvas. They prevent the "stark white" digital fatigue and provide a sophisticated, gallery-like backdrop.
- **Primary (`#b42c76`) & Primary-Container (`#ff6cb4`):** Our "Vibrant Pink." Use for high-action focal points and dominant brand moments.
- **Secondary (`#006d8f`) & Secondary-Fixed (`#94dbff`):** Our "Bright Cyan." Use for secondary actions, interactive states, and to cool down the warmth of the cream.
- **Tertiary (`#796200`) & Tertiary-Container (`#f8ce2a`):** Our "Bright Yellow." Reserved for highlights, badges, and alerts.

### The "No-Line" Rule for Sections
Despite the Neo-Brutalist borders on components, **do not use 1px lines to section the page.** Structure must be defined by:
1.  **Tonal Shifts:** Placing a `surface-container-high` (`#f6f0bc`) block against the `surface` background.
2.  **Geometric Patterns:** Using a dot-grid or mesh pattern in the background to define a workspace area versus a navigation area.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked cardstock. 
- **Base Layer:** `surface`
- **Mid Layer:** `surface-container` (for main content areas)
- **Top Layer:** `surface-container-highest` (for floating property panels or cards)

### Signature Textures
To elevate the "Pop-Art" feel beyond flat hex codes, apply a **2% Noise Grain** over primary color blocks or use a gradient transition from `primary` to `primary_container` on large CTA buttons to add "soul" and depth.

---

## 3. Typography: The Editorial Voice

We utilize a pairing of **Epilogue** (Display/Headline) and **Inter** (Body/UI) to create an authoritative yet modern hierarchy.

- **Display & Headlines (Epilogue):** Set these with `fontWeight: 800` (Extra Bold). Epilogue’s geometric quirks provide the "Pop-Art" character. Use tight letter-spacing (-0.02em) for large headers to create a "locked-in" editorial feel.
- **Body & Titles (Inter):** Set for maximum legibility. Inter provides the "Professional" anchor to the system. 
- **Label & Small (Inter):** Always use `fontWeight: 600` for labels to ensure they stand out against the bold 2px borders of the components.

---

## 4. Elevation & Depth: The Neo-Brutalist Stroke

We ignore traditional Z-index shadows in favor of **Hard Offsets** and **Intentional Strokes.**

- **The Border Rule:** Every functional container (Cards, Buttons, Inputs) must have a **2px solid black border** (`on_primary_fixed` or `#000000`).
- **Heavy Drop Shadows:** Use "Hard" shadows rather than soft blurs. Offset the shadow by `4px 4px` or `8px 8px` with 100% opacity. This creates a 3D "sticker" effect. 
- **The "Ghost Border" Fallback:** In complex data views where 2px black is too heavy, use the `outline-variant` (`#bfba94`) at 40% opacity.
- **Glassmorphism:** For "Floating" property panels, use `surface_container_highest` at 90% opacity with a `20px` backdrop blur. This allows the vibrant background patterns to peak through, maintaining the "high-energy" vibe.

---

## 5. Components

### Buttons (The "Tactile" State)
- **Primary:** `primary` background, 2px black border, `xl` (1.5rem) roundedness. 
- **Interaction:** On hover, the button should shift `2px` up and left, with its hard shadow expanding. On click, it "flattens" (moves `2px` down and right, shadow disappears).
- **Tertiary:** No background, 2px black border, but use a `tertiary-container` hard shadow.

### Property Panels & Inputs
- **Panel Background:** Use `on_background` (`#333333`) for property panels to create a "Dark Mode" focus area within the "Light Mode" app.
- **Input Fields:** Dark gray background with `on_primary` (White) text. Borders remain 2px black, but use a `secondary` (Cyan) glow or stroke on focus to signal activity.
- **Roundedness:** All inputs and panels must use the `xl` (1.5rem/16px) corner radius.

### Cards & Lists
- **Forbid Dividers:** Do not use horizontal lines to separate list items. Use vertical white space (`spacing-4` / 1.4rem) or alternating background tints (`surface-container-low` vs `surface-container-highest`).
- **Nesting:** A card (`surface-container-lowest`) sitting on a section (`surface-container-low`) creates depth without clutter.

### Signature Component: The "Action Chip"
High-contrast selection chips using `secondary-container` for unselected and `primary` for selected. These should always have the 2px black border.

---

## 6. Do’s and Don’ts

### Do:
- **Do** overlap elements. Let a card "peak" over a section header.
- **Do** use the Spacing Scale strictly. Asymmetry only works if the gaps are intentional (`spacing-8` or `spacing-12`).
- **Do** use the `tertiary` (Yellow) for micro-interactions like notification dots or hover highlights.

### Don't:
- **Don't** use 1px gray borders. It kills the Neo-Brutalist energy.
- **Don't** use soft, blurry shadows for primary UI elements. If it doesn't look like it was cut out of paper, it's too soft.
- **Don't** center-align everything. Use the "Editorial" approach: heavy left-aligned headlines with generous right-side negative space.
- **Don't** use pure white (`#ffffff`) for backgrounds. Stick to the `surface` cream (`#fffbff`) to maintain the "Warm Professional" vibe.

---

## 7. Accessibility
- **Contrast:** Ensure all text on `primary` (Pink) and `secondary` (Cyan) backgrounds meets WCAG AA standards. If the Pink is too vibrant for small text, use `on_primary_container` (#4a002c).
- **Focus States:** Because our buttons already have borders, focus states must be indicated by a **double border** or a high-contrast color shift to `secondary_fixed_dim`.