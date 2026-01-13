import React from 'react';
import { Plus, Minus } from 'lucide-react';

interface ZoomControlsProps {
  scale: number;
  onScaleChange: (scale: number) => void;
  minScale?: number;
  maxScale?: number;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  scale,
  onScaleChange,
  minScale = 0.1,
  maxScale = 3
}) => {
  const zoomIn = () => {
    const newScale = Math.min(scale * 1.2, maxScale);
    onScaleChange(newScale);
  };

  const zoomOut = () => {
    const newScale = Math.max(scale / 1.2, minScale);
    onScaleChange(newScale);
  };

  const resetZoom = () => {
    onScaleChange(1);
  };

  const percentage = Math.round(scale * 100);

  return (
    <div style={{
      position: 'absolute',
      bottom: 16,
      right: 16,
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      background: 'white',
      padding: '4px',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb',
      zIndex: 10
    }}>
      <button
        onClick={zoomOut}
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          background: 'transparent',
          borderRadius: '6px',
          cursor: 'pointer',
          color: '#6b7280'
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        title="Zoom Out"
      >
        <Minus size={14} />
      </button>

      <button
        onClick={resetZoom}
        style={{
          minWidth: 48,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          background: 'transparent',
          borderRadius: '6px',
          cursor: 'pointer',
          color: '#374151',
          fontSize: '12px',
          fontWeight: 500,
          fontFamily: 'Inter, sans-serif'
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        title="Reset to 100%"
      >
        {percentage}%
      </button>

      <button
        onClick={zoomIn}
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          background: 'transparent',
          borderRadius: '6px',
          cursor: 'pointer',
          color: '#6b7280'
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        title="Zoom In"
      >
        <Plus size={14} />
      </button>
    </div>
  );
};
