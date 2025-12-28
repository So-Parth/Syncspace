// client/src/types/canvas.ts

export type ToolType = 'select' | 'hand' | 'pen' | 'rect' | 'circle' | 'text' | 'image';

export interface BaseShape {
  id: string;
  type: ToolType;
  x: number;
  y: number;
  rotation?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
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

export type CanvasItem = RectangleShape | CircleShape | LineShape;