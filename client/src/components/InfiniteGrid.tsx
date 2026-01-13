import React from 'react';
import { Shape } from 'react-konva';

interface GridProps {
  gridSize?: number;
  dotRadius?: number;
  color?: string;
  scale?: number; // Add scale prop for visual consistency
}

/**
 * High-performance infinite grid using a single Konva Shape.
 * Uses viewport culling to only draw visible dots.
 * Adjusts grid spacing and dot size based on scale to maintain consistent visual appearance.
 */
const InfiniteGrid: React.FC<GridProps> = ({ 
  gridSize = 20, 
  dotRadius = 1, 
  color = '#cbd5e1',
  scale = 1
}) => {
  // Adjust sizes to maintain consistent visual appearance
  // When zoomed out (scale < 1), we want fewer, larger dots in world space
  // so they appear the same size on screen
  const effectiveGridSize = gridSize;
  const effectiveDotRadius = dotRadius / scale; // Dot stays same screen size

  return (
    <Shape
      // Disable hit detection (CRITICAL for performance)
      listening={false} 
      // Disable "perfect draw" (shadow/buffer checks)
      perfectDrawEnabled={false}
      
      sceneFunc={(context, shape) => {
        const stage = shape.getStage();
        if (!stage) return;

        const width = stage.width();
        const height = stage.height();
        
        // Get the current stage transformation
        const transform = stage.getAbsoluteTransform().copy();
        // Invert it to map screen pixels back to world space
        transform.invert();

        // Get the world coordinates of the viewport corners
        const topLeft = transform.point({ x: 0, y: 0 });
        const bottomRight = transform.point({ x: width, y: height });

        // Calculate loop boundaries (Viewport Culling)
        const startX = Math.floor(topLeft.x / effectiveGridSize) * effectiveGridSize;
        const endX = Math.ceil(bottomRight.x / effectiveGridSize) * effectiveGridSize;
        const startY = Math.floor(topLeft.y / effectiveGridSize) * effectiveGridSize;
        const endY = Math.ceil(bottomRight.y / effectiveGridSize) * effectiveGridSize;

        context.beginPath();
        
        // Only loop through the VISIBLE area
        for (let x = startX; x < endX; x += effectiveGridSize) {
          for (let y = startY; y < endY; y += effectiveGridSize) {
            context.moveTo(x + effectiveDotRadius, y);
            context.arc(x, y, effectiveDotRadius, 0, Math.PI * 2);
          }
        }

        context.fillStyle = color;
        context.fill();
        context.fillStrokeShape(shape); 
      }}
    />
  );
};

export default InfiniteGrid;
