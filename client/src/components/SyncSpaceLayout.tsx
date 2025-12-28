import React, { type ReactNode } from 'react';
import { 
  MousePointer2, 
  Hand, 
  Square, 
  Circle, 
  Type, 
  Image as ImageIcon, 
  PenLine, 
  Minus, 
  Plus, 
  Share2, 
  Menu,
  MoreVertical,
  Eraser
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode; // This is where <Whiteboard /> goes
  activeTool: string;
  onToolChange: (tool: string) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
}

export const SyncSpaceLayout: React.FC<LayoutProps> = ({ 
  children, 
  activeTool, 
  onToolChange,
  selectedColor,
  onColorChange
}) => {
  
  // Define tools with their icons
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'hand', icon: Hand, label: 'Pan' },
    { id: 'pen', icon: PenLine, label: 'Pen' },
    { id: 'rect', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'image', icon: ImageIcon, label: 'Image' },
    { id: 'eraser', icon: Eraser, label: 'Eraser' },
  ];

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f8f9fa', fontFamily: 'sans-serif' }}>
      
      {/* 1. TOP HEADER */}
      <header style={{ 
        height: '60px', 
        background: 'white', 
        borderBottom: '1px solid #e5e7eb', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 20px', 
        justifyContent: 'space-between',
        zIndex: 20,
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
      }}>
        {/* Left: Logo & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '8px', borderRadius: '4px' }}>
              <Menu size={20} color="#374151" />
            </button>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   SyncSpace
                   <span style={{ fontSize: '10px', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>ONLINE</span>
                </div>
            </div>
            <div style={{ height: '24px', width: '1px', background: '#e5e7eb', margin: '0 5px' }}></div>
            <div style={{ fontSize: '14px', color: '#4b5563', background: '#f3f4f6', padding: '4px 12px', borderRadius: '6px' }}>
              Project Alpha / Board 1
            </div>
        </div>

        {/* Right: Avatars & Share */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Fake Avatars */}
            <div style={{ display: 'flex', marginRight: '8px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#3b82f6', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', fontWeight: 'bold' }}>JD</div>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#ef4444', border: '2px solid white', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', fontWeight: 'bold' }}>AS</div>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e5e7eb', border: '2px solid white', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: '10px', fontWeight: 'bold' }}>+3</div>
            </div>
            
            <button style={{ 
              background: '#2563eb', 
              color: 'white', 
              padding: '8px 16px', 
              borderRadius: '6px', 
              border: 'none', 
              fontSize: '14px', 
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.2s'
            }}>
              <Share2 size={16} /> Share
            </button>
            
            <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px' }}>
               <MoreVertical size={20} color="#6b7280" />
            </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        
        {/* --- THE CANVAS ENGINE --- */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
            {children} 
        </div>

        {/* --- UI OVERLAY --- */}
        
        {/* FLOATING TOOLBAR */}
        <div style={{ 
            position: 'absolute', 
            top: 20, 
            left: '50%', 
            transform: 'translateX(-50%)', 
            background: 'white', 
            padding: '6px', 
            borderRadius: '12px', 
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb',
            display: 'flex',
            gap: '4px',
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
                          padding: '10px', 
                          borderRadius: '8px', 
                          border: 'none', 
                          background: isActive ? '#eff6ff' : 'transparent',
                          color: isActive ? '#2563eb' : '#64748b',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s'
                      }}
                  >
                      <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  </button>
                );
            })}
        </div>

        {/* PROPERTIES PANEL (Only visible for tools that need color) */}
        {(activeTool === 'pen' || activeTool === 'rect' || activeTool === 'circle' || activeTool === 'text') && (
            <div style={{ 
                position: 'absolute', 
                top: 100, 
                left: 20, 
                background: 'white', 
                padding: '16px', 
                borderRadius: '12px', 
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e5e7eb',
                width: '200px',
                zIndex: 10
            }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '11px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.05em' }}>APPEARANCE</h4>
                
                <div style={{ marginBottom: '0' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {['#000000', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6'].map(c => (
                            <button
                                key={c}
                                onClick={() => onColorChange(c)}
                                style={{
                                    width: 24, 
                                    height: 24, 
                                    borderRadius: '50%', 
                                    background: c,
                                    border: selectedColor === c ? '2px solid #111827' : '1px solid #e5e7eb',
                                    cursor: 'pointer',
                                    padding: 0,
                                    boxShadow: selectedColor === c ? '0 0 0 2px white inset' : 'none'
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* ZOOM CONTROLS */}
        <div style={{ 
          position: 'absolute', 
          bottom: 20, 
          right: 20, 
          background: 'white', 
          padding: '4px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)', 
          border: '1px solid #e5e7eb',
          zIndex: 10, 
          display: 'flex', 
          alignItems: 'center', 
          gap: '4px' 
        }}>
             <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', borderRadius: '4px', display: 'flex', color: '#4b5563' }}><Minus size={16} /></button>
             <span style={{ fontSize: '13px', width: '36px', textAlign: 'center', color: '#374151', fontWeight: 500 }}>100%</span>
             <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', borderRadius: '4px', display: 'flex', color: '#4b5563' }}><Plus size={16} /></button>
        </div>

      </div>
    </div>
  );
};