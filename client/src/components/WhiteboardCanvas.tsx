import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line, Rect, Circle, Transformer } from 'react-konva';
import Konva from 'konva';
import { v4 as uuidv4 } from 'uuid';

// Ensure this path matches where you created the file.
// If your file structure is different, adjust the '../' accordingly.
import type { CanvasItem, RectangleShape, CircleShape, LineShape } from '../types/canvas';

const STAGE_WIDTH = window.innerWidth;
const STAGE_HEIGHT = window.innerHeight;

interface WhiteboardProps {
  tool: string;
  color: string;
}

export const Whiteboard: React.FC<WhiteboardProps> = ({ tool, color }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const isDrawing = useRef(false);
  
  // --- STATE ---
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newShape, setNewShape] = useState<CanvasItem | null>(null); 
  
  // Viewport State
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [stageScale, setStageScale] = useState(1);

  // --- 1. SELECTION LOGIC (Transformer) ---
  useEffect(() => {
    if (selectedId && transformerRef.current && stageRef.current) {
      // Find the specific node in Konva's system
      const node = stageRef.current.findOne(`#${selectedId}`);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else {
      transformerRef.current?.nodes([]); // Clear selection
    }
  }, [selectedId, items]);

  // --- 2. MOUSE DOWN (Start) ---
  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // A. SELECT TOOL
    if (tool === 'select') {
      const clickedOnStage = e.target === e.target.getStage();
      if (clickedOnStage) {
        setSelectedId(null);
        return;
      }
      const id = e.target.id();
      if (id) setSelectedId(id);
      return;
    }

    // B. HAND TOOL (Pan)
    if (tool === 'hand') return;

    // C. DRAWING TOOLS
    const stage = e.target.getStage();
    const pos = stage?.getRelativePointerPosition();
    if (!pos) return;

    isDrawing.current = true;
    const id = uuidv4();

    // Initialize "Ghost" shape based on tool
    if (tool === 'rect') {
      const shape: RectangleShape = {
        id, type: 'rect', x: pos.x, y: pos.y, width: 0, height: 0,
        fill: 'transparent', stroke: color, strokeWidth: 2
      };
      setNewShape(shape);
    } else if (tool === 'circle') {
      const shape: CircleShape = {
        id, type: 'circle', x: pos.x, y: pos.y, radius: 0,
        fill: 'transparent', stroke: color, strokeWidth: 2
      };
      setNewShape(shape);
    } else if (tool === 'pen') {
      const shape: LineShape = {
        id, type: 'pen', x: 0, y: 0, points: [pos.x, pos.y],
        stroke: color, strokeWidth: 3
      };
      setNewShape(shape);
    }
  };

  // --- 3. MOUSE MOVE (Drag) ---
  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Stop if we aren't actively drawing
    if (!isDrawing.current || !newShape) return;
    
    const stage = e.target.getStage();
    const pos = stage?.getRelativePointerPosition();
    if (!pos) return;

    // Update state based on the type of shape we are currently creating
    setNewShape((prev) => {
      if (!prev) return null;

      if (prev.type === 'rect') {
        return {
          ...prev,
          width: pos.x - prev.x,
          height: pos.y - prev.y
        };
      }
      
      if (prev.type === 'circle') {
        const dx = pos.x - prev.x;
        const dy = pos.y - prev.y;
        return {
          ...prev,
          radius: Math.sqrt(dx * dx + dy * dy)
        };
      }
      
      if (prev.type === 'pen') {
        return {
          ...prev,
          points: [...prev.points, pos.x, pos.y]
        };
      }

      return prev;
    });
  };

  // --- 4. MOUSE UP (Finish) ---
  const handleMouseUp = () => {
    isDrawing.current = false;
    if (newShape) {
      setItems(prev => [...prev, newShape]); // Commit ghost shape to real list
      setNewShape(null);
    }
  };

  // --- 5. ZOOM LOGIC ---
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.1;
    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    
    // Zoom relative to mouse pointer
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    setStageScale(newScale);
    setStagePos(newPos);
  };

  return (
    <div style={{ background: '#f8f9fa', overflow: 'hidden' }}>
      <Stage
        width={STAGE_WIDTH}
        height={STAGE_HEIGHT}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        draggable={tool === 'hand'}
        ref={stageRef}
      >
        <Layer>
          {items.map((shape) => {
            // NOTE: We pass 'key' for React.
            // We do NOT pass 'id={shape.id}' manually because {...shape} already contains it.
            
            if (shape.type === 'rect') {
              return (
                <Rect
                  key={shape.id}
                  {...shape}
                  draggable={tool === 'select'}
                />
              );
            }
            if (shape.type === 'circle') {
              return (
                <Circle
                  key={shape.id}
                  {...shape}
                  draggable={tool === 'select'}
                />
              );
            }
            if (shape.type === 'pen') {
              return (
                <Line
                  key={shape.id}
                  {...shape}
                  tension={0.5}
                  lineCap="round"
                  draggable={tool === 'select'}
                />
              );
            }
            return null;
          })}
          
          {/* Render the Ghost Shape (Currently being drawn) */}
          {newShape && newShape.type === 'rect' && <Rect {...newShape} />}
          {newShape && newShape.type === 'circle' && <Circle {...newShape} />}
          {newShape && newShape.type === 'pen' && <Line {...newShape} tension={0.5} lineCap="round" />}

          {/* Render the Selection Transformer */}
          <Transformer ref={transformerRef} />
        </Layer>
      </Stage>
    </div>
  );
};