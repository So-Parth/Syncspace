import React, { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode; // This will be your <InfiniteBoard />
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
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f3f4f6' }}>
      
      {/* 1. TOP HEADER */}
      <header style={{ 
        height: '60px', 
        background: 'white', 
        borderBottom: '1px solid #e5e7eb', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 20px', 
        justifyContent: 'space-between',
        zIndex: 20
      }}>
        {/* Left: Logo & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
               Example Logo
               <span style={{ fontSize: '10px', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '10px' }}>● Online</span>
            </div>
            <div style={{ height: '20px', width: '1px', background: '#e5e7eb' }}></div>
            <div style={{ fontSize: '14px', color: '#374151' }}>Project Alpha / Board 1</div>
        </div>

        {/* Right: Avatars & Share */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex' }}>
                {/* Fake Avatars */}
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#3b82f6', border: '2px solid white', marginLeft: -8 }}></div>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#ef4444', border: '2px solid white', marginLeft: -8 }}></div>
            </div>
            <button style={{ background: '#2563eb', color: 'white', padding: '8px 16px', borderRadius: '6px', border: 'none', fontSize: '14px', cursor: 'pointer' }}>Share</button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE (Relative Container) */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        
        {/* --- THE CANVAS ENGINE (Z-Index 0) --- */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
            {children} 
        </div>

        {/* --- UI OVERLAY (Z-Index 10) --- */}
        {/* FLOATING TOOLBAR (Top Center) */}
        <div style={{ 
            position: 'absolute', 
            top: 20, 
            left: '50%', 
            transform: 'translateX(-50%)', 
            background: 'white', 
            padding: '8px', 
            borderRadius: '12px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            gap: '8px',
            zIndex: 10
        }}>
            {['select', 'hand', 'pen', 'rect', 'text', 'image'].map(tool => (
                <button 
                    key={tool}
                    onClick={() => onToolChange(tool)}
                    style={{ 
                        padding: '10px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        background: activeTool === tool ? '#eff6ff' : 'transparent',
                        color: activeTool === tool ? '#2563eb' : '#64748b',
                        cursor: 'pointer'
                    }}
                >
                    {/* Simple text icons for now - replace with SVGs */}
                    {tool.toUpperCase().slice(0, 2)}
                </button>
            ))}
        </div>

        {/* PROPERTIES PANEL (Floating Left) */}
        {activeTool === 'pen' && (
            <div style={{ 
                position: 'absolute', 
                top: 100, 
                left: 20, 
                width: '240px',
                background: 'white', 
                padding: '20px', 
                borderRadius: '12px', 
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                zIndex: 10
            }}>
                <h4 style={{ margin: '0 0 15px 0', fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Properties</h4>
                
                {/* Color Picker */}
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Fill Color</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {['#000000', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].map(c => (
                            <button
                                key={c}
                                onClick={() => onColorChange(c)}
                                style={{
                                    width: 24, height: 24, borderRadius: '50%', background: c,
                                    border: selectedColor === c ? '2px solid black' : '2px solid transparent',
                                    cursor: 'pointer'
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* ZOOM CONTROLS (Bottom Right) */}
        <div style={{ position: 'absolute', bottom: 20, right: 20, background: 'white', padding: '5px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', zIndex: 10, display: 'flex', alignItems: 'center', gap: '10px' }}>
             <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '5px' }}>-</button>
             <span style={{ fontSize: '14px', width: '40px', textAlign: 'center' }}>100%</span>
             <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '5px' }}>+</button>
        </div>

      </div>
    </div>
  );
};