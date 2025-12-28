export type ToolType = 'select' | 'hand' | 'pen' | 'rect' | 'circle' | 'text' | 'image' | 'eraser';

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

export interface EraserShape extends BaseShape {
  type: 'eraser';
  points: number[];
}



// [NEW] Text Shape Definition
export interface TextShape extends BaseShape {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: string;
}

// [NEW] Image Shape Definition
export interface ImageShape extends BaseShape {
  type: 'image';
  width: number;
  height: number;
  dataUrl: string; // Used for saving/loading JSON
  imageElement?: HTMLImageElement; // Used for rendering in Konva (runtime only)
}

// [UPDATED] Union Type includes TextShape and ImageShape
export type CanvasItem = RectangleShape | CircleShape | LineShape | EraserShape | TextShape | ImageShape;