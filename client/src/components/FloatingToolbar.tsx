import React from 'react';
import { 
  MousePointer2, 
  Hand, 
  Square, 
  Circle, 
  Type, 
  Image as ImageIcon, 
  PenLine, 
  ArrowRight,
  StickyNote,
  Eraser
} from 'lucide-react';

interface FloatingToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ activeTool, onToolChange }) => {
  // Define tools with their icons
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'hand', icon: Hand, label: 'Pan' },
    { id: 'pen', icon: PenLine, label: 'Pen' },
    { id: 'rect', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'arrow', icon: ArrowRight, label: 'Connector' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'note', icon: StickyNote, label: 'Sticky Note' },
    { id: 'image', icon: ImageIcon, label: 'Image' },
    { id: 'eraser', icon: Eraser, label: 'Eraser' },
  ];

  return (
    <div style={{ 
        position: 'absolute', 
        top: 16, 
        left: '50%', 
        transform: 'translateX(-50%)', 
        background: 'white', 
        padding: '4px', 
        borderRadius: '10px', 
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: '1px solid #e5e7eb',
        display: 'flex',
        gap: '2px',
        zIndex: 10
    }}>
        {tools.map(t => {
            const Icon = t.icon;
            const isActive = activeTool === t.id;
            return (
              <button 
                  key={t.id}
                  onClick={() => onToolChange(t.id)}
                  title={t.label}
                  style={{ 
                      padding: '8px', 
                      borderRadius: '6px', 
                      border: 'none', 
                      background: isActive ? '#eff6ff' : 'transparent',
                      color: isActive ? '#2563eb' : '#64748b',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s'
                  }}
              >
                  <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
              </button>
            );
        })}
    </div>
  );
};
