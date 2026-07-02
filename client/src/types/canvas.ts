export type ToolType = 'select' | 'hand' | 'pen' | 'rect' | 'circle' | 'text' | 'image' | 'eraser' | 'note' | 'arrow';

export interface BaseShape {
  id: string;
  type: ToolType;
  x: number;
  y: number;
  rotation?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

export interface RectangleShape extends BaseShape {
  type: 'rect';
  width: number;
  height: number;
}

export interface CircleShape extends BaseShape {
  type: 'circle';
  radius: number;
}

export interface LineShape extends BaseShape {
  type: 'pen';
  points: number[];
}

export interface EraserShape extends BaseShape {
  type: 'eraser';
  points: number[];
}

export interface TextShape extends BaseShape {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: string;
}

export interface ImageShape extends BaseShape {
  type: 'image';
  width: number;
  height: number;
  dataUrl: string; // Used for saving/loading JSON
  imageElement?: HTMLImageElement; // Used for rendering in Konva (runtime only)
}

export interface StickyNoteShape extends BaseShape {
  type: 'note';
  text: string;
  width: number;
  height: number;
  fontFamily: string;
  fontSize: number;
}

export interface ConnectorShape extends BaseShape {
  type: 'arrow';
  points: number[]; // [x1, y1, x2, y2, ...] for orthogonal path
  startHead: 'none' | 'arrow' | 'arrow-filled' | 'circle';
  endHead: 'none' | 'arrow' | 'arrow-filled' | 'circle';
  showMiddleArrow?: boolean; // Show direction arrow in middle when ends are 'none'
}

// [UPDATED] Union Type includes all shapes
export type CanvasItem = RectangleShape | CircleShape | LineShape | EraserShape | TextShape | ImageShape | StickyNoteShape | ConnectorShape;