import React, { useState, useEffect } from 'react';

interface PropertiesPanelProps {
  activeTool: string;
  hasSelection: boolean;
  
  // Fill
  fillColor: string;
  onFillColorChange: (color: string) => void;
  
  // Stroke/Color
  selectedColor: string;
  onColorChange: (color: string) => void;
  
  // Custom Colors
  customColors: string[];
  onAddCustomColor: (color: string) => void;
  
  // Style Props
  strokeWidth: number;
  onStrokeWidthChange: (w: number) => void;
  opacity: number;
  onOpacityChange: (o: number) => void;
  
  // Text Props
  fontFamily: string;
  onFontFamilyChange: (f: string) => void;
  fontSize: number;
  onFontSizeChange: (s: number) => void;
  textAlign: string;
  onTextAlignChange: (a: string) => void;
  
  // Connector Props (Future use)
  arrowStart: string;
  onArrowStartChange: (s: string) => void;
  arrowEnd: string;
  onArrowEndChange: (e: string) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  activeTool,
  hasSelection,
  fillColor,
  onFillColorChange,
  selectedColor,
  onColorChange,
  customColors,
  onAddCustomColor,
  strokeWidth,
  onStrokeWidthChange,
  opacity,
  onOpacityChange,
  fontFamily,
  onFontFamilyChange,
  fontSize,
  onFontSizeChange,
  textAlign,
  onTextAlignChange,
  arrowStart: _arrowStart,
  onArrowStartChange: _onArrowStartChange,
  arrowEnd: _arrowEnd,
  onArrowEndChange: _onArrowEndChange
}) => {
  // Local state for dragging
  const [panelPosition, setPanelPosition] = useState({ x: 20, y: 100 });
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Local state for custom color input
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customHex, setCustomHex] = useState('#3b82f6');

  // Drag logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingPanel) {
        setPanelPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        });
      }
    };

    const handleMouseUp = () => {
      setIsDraggingPanel(false);
    };

    if (isDraggingPanel) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingPanel, dragOffset]);

  // Logic to determine which panel to show
  // If text tool is active, show Text Panel
  // Else if selection or drawing tools, show Design Panel
  // Else hide
  
  // Note: Original code showed Design panel for (hasSelection || !['hand', 'arrow'].includes(activeTool))
  // And Text panel for (activeTool === 'text')
  // We'll prioritize Text panel if activeTool === 'text'.
  
  const showTextPanel = activeTool === 'text';
  const showDesignPanel = !showTextPanel && (hasSelection || (!['hand', 'arrow'].includes(activeTool)));

  if (!showTextPanel && !showDesignPanel) return null;

  // Render helpers
  const DragHandle = () => (
    <span 
      onMouseDown={(e) => {
         setIsDraggingPanel(true); 
         setDragOffset({ x: e.clientX - panelPosition.x, y: e.clientY - panelPosition.y });
         e.stopPropagation();
      }}
      style={{ color: '#9ca3af', fontSize: '18px', cursor: 'grab', display: 'flex', alignItems: 'center' }}
    >⋮⋮</span>
  );

  const PanelContainer = ({ children }: { children: React.ReactNode }) => (
    <div style={{ 
      position: 'absolute', 
      top: panelPosition.y, 
      left: panelPosition.x, 
      background: 'white', 
      borderRadius: '10px', 
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      width: '300px',
      zIndex: 10,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      fontSize: '13px'
    }}>
      {children}
    </div>
  );

  if (showTextPanel) {
    return (
      <PanelContainer>
        {/* Header */}
        <div style={{ 
          padding: '12px 16px', 
          borderBottom: '1px solid #f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DragHandle />
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#111418' }}>Text Styles</span>
          </div>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* FONT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Font</label>
            <div style={{ position: 'relative' }}>
              <select 
                value={fontFamily}
                onChange={(e) => onFontFamilyChange(e.target.value)}
                style={{ 
                  width: '100%', height: 40, padding: '0 36px 0 12px',
                  borderRadius: '8px', border: '1px solid #e5e7eb',
                  background: 'white', fontSize: '14px', color: '#111418',
                  appearance: 'none', outline: 'none', cursor: 'pointer'
                }}
              >
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
                <option value="Georgia">Georgia</option>
                <option value="monospace">Space Mono</option>
              </select>
              <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }}>▾</div>
            </div>
          </div>

          {/* SIZE & LINE HEIGHT */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Size</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="number"
                  value={fontSize}
                  onChange={(e) => onFontSizeChange(Number(e.target.value))}
                  style={{ 
                    width: '100%', height: 40, padding: '0 32px 0 12px',
                    borderRadius: '8px', border: '1px solid #e5e7eb',
                    fontSize: '14px', color: '#111418', outline: 'none',
                    background: 'white'
                  }}
                />
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '10px', color: '#9ca3af', fontWeight: 500 }}>PX</span>
              </div>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Line Height</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text"
                  defaultValue="1.5"
                  style={{ 
                    width: '100%', height: 40, padding: '0 40px 0 12px',
                    borderRadius: '8px', border: '1px solid #e5e7eb',
                    fontSize: '14px', color: '#111418', outline: 'none',
                    background: 'white'
                  }}
                />
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '10px', color: '#9ca3af', fontWeight: 500, textTransform: 'uppercase' }}>Auto</span>
              </div>
            </div>
          </div>

          {/* EMPHASIS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Emphasis</label>
            <div style={{ display: 'flex', height: 40, background: '#f3f4f6', borderRadius: '8px', padding: '4px' }}>
              {[
                { icon: 'B', style: 'bold' },
                { icon: 'I', style: 'italic' },
                { icon: 'U', style: 'underline' },
                { icon: 'S', style: 'strikethrough' }
              ].map((item, i) => (
                <button 
                  key={item.style}
                  style={{ 
                    flex: 1, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderRadius: '6px',
                    border: 'none',
                    background: i === 0 ? 'white' : 'transparent',
                    boxShadow: i === 0 ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    color: i === 0 ? '#2b8cee' : '#6b7280',
                    cursor: 'pointer',
                    fontWeight: item.style === 'bold' ? 700 : 400,
                    fontStyle: item.style === 'italic' ? 'italic' : 'normal',
                    textDecoration: item.style === 'underline' ? 'underline' : item.style === 'strikethrough' ? 'line-through' : 'none',
                    fontSize: '14px'
                  }}
                >
                  {item.icon}
                </button>
              ))}
            </div>
          </div>

          {/* ALIGNMENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Alignment</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
              {['left', 'center', 'right', 'justify'].map((align) => (
                <button 
                  key={align}
                  onClick={() => onTextAlignChange(align)}
                  style={{ 
                    padding: '8px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderRadius: '8px',
                    border: textAlign === align ? '1px solid #3b82f6' : 'none',
                    background: textAlign === align ? '#eff6ff' : 'transparent',
                    color: textAlign === align ? '#3b82f6' : '#6b7280',
                    cursor: 'pointer',
                    fontSize: '16px'
                  }}
                >
                  {align === 'left' && '☰'}
                  {align === 'center' && '☰'}
                  {align === 'right' && '☰'}
                  {align === 'justify' && '☰'}
                </button>
              ))}
            </div>
          </div>

          {/* COLOR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#111418' }}>Color</label>
              <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#9ca3af' }}>{selectedColor.toUpperCase()}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['#ffffff', '#ef4444', '#eab308', '#22c55e', '#3b82f6', ...customColors].map(c => (
                <button
                  key={c}
                  onClick={() => onColorChange(c)}
                  style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: c,
                    border: '1px solid #e5e7eb',
                    boxShadow: selectedColor === c ? '0 0 0 2px white, 0 0 0 4px #3b82f6' : 'none',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'transform 0.1s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                />
              ))}
            </div>

            {/* ADD CUSTOM COLOR UI */}
            {!showColorPicker ? (
              <button 
                onClick={() => setShowColorPicker(true)}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '8px',
                  border: '2px dashed #e5e7eb',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#6b7280',
                  marginTop: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
              >
                <span>+</span> Add Custom Color
              </button>
            ) : (
              <div style={{ 
                marginTop: '8px',
                padding: '12px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                display: 'flex',
                gap: '8px',
                alignItems: 'center'
              }}>
                 <input 
                    type="color" 
                    value={customHex} 
                    onChange={(e) => setCustomHex(e.target.value)}
                    style={{ width: 32, height: 32, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                  />
                  <input 
                    type="text" 
                    value={customHex} 
                    onChange={(e) => setCustomHex(e.target.value)}
                    placeholder="#hex"
                    style={{ 
                      flex: 1, 
                      padding: '6px', 
                      borderRadius: '4px', 
                      border: '1px solid #d1d5db',
                      fontSize: '12px', 
                      fontFamily: 'monospace',
                      outline: 'none'
                    }}
                  />
                  <button 
                    onClick={() => {
                      onAddCustomColor(customHex);
                      setShowColorPicker(false);
                    }}
                    style={{ 
                      padding: '6px 12px', 
                      background: '#1a73e8', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px', 
                      cursor: 'pointer', 
                      fontSize: '12px',
                      fontWeight: 500
                    }}
                  >
                    Add
                  </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ 
          padding: '12px 16px', 
          background: 'white', 
          borderTop: '1px solid #f3f4f6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: '0 0 12px 12px'
        }}>
          <button style={{ 
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'transparent', border: 'none',
            fontSize: '12px', fontWeight: 500, color: '#6b7280',
            cursor: 'pointer'
          }}>
            ↺ Reset
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '16px', color: '#a78bfa', cursor: 'pointer', transform: 'rotate(-45deg)', display: 'block' }}>🔗</span>
            <button style={{ 
              width: 32, height: 32, 
              borderRadius: '8px', 
              background: 'white', 
              border: '1px solid #1f2937', 
              color: '#1f2937', 
              cursor: 'pointer', 
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>⋯</button>
          </div>
        </div>
      </PanelContainer>
    );
  }

  // Fallback to DESIGN Panel
  return (
    <PanelContainer>
      {/* Header */}
      <div style={{ 
        padding: '12px 16px', 
        borderBottom: '1px solid #f3f4f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DragHandle />
          <h2 style={{ 
            margin: 0, 
            fontSize: '11px', 
            fontWeight: 700, 
            textTransform: 'uppercase', 
            letterSpacing: '0.1em', 
            color: '#9ca3af' 
          }}>Design</h2>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* FILL SECTION */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#1f2937' }}>Fill</h3>
          
          {/* Color input row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: 36, height: 36, borderRadius: '30%', 
              border: '1px solid #e5e7eb',
              background: fillColor === 'transparent' 
                ? 'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)'
                : fillColor,
              backgroundSize: '8px 8px',
              backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {fillColor === 'transparent' && (
                <div style={{ 
                  position: 'absolute', 
                  top: '50%', left: '-10%', 
                  width: '120%', height: '2px', 
                  background: '#ef4444', 
                  transform: 'rotate(-45deg)' 
                }} />
              )}
            </div>
            <div style={{ 
              flex: 1, 
              background: '#f3f4f6', 
              borderRadius: '8px', 
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <input 
                type="text"
                value={fillColor === 'transparent' ? 'NONE' : fillColor.replace('#', '').toUpperCase()}
                onChange={(e) => {
                  const val = e.target.value.toLowerCase();
                  if (val === 'none' || val === '') onFillColorChange('transparent');
                  else onFillColorChange('#' + e.target.value.replace('#', ''));
                }}
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '12px', 
                  fontFamily: 'monospace',
                  fontWeight: 500,
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Quick colors */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['#ffffff', '#ef4444', '#eab308', '#22c55e', '#3b82f6', ...customColors].map(c => (
              <button
                key={`fill-${c}`}
                onClick={() => onFillColorChange(c)}
                style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: c,
                  border: '1px solid #e5e7eb',
                  boxShadow: fillColor === c ? '0 0 0 2px white, 0 0 0 4px #3b82f6' : 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'transform 0.1s',
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              />
            ))}
          </div>
        </section>

        {/* STROKE SECTION */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#1f2937' }}>Stroke</h3>
          
          {/* Color + Opacity row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center',
              background: '#f3f4f6', 
              borderRadius: '8px', 
              padding: '6px 10px',
              gap: '8px'
            }}>
              <div style={{ 
                width: 20, height: 20, borderRadius: '50%', 
                background: selectedColor,
                border: '1px solid #d1d5db'
              }} />
              <input 
                type="text"
                value={selectedColor.replace('#', '').toUpperCase()}
                onChange={(e) => onColorChange('#' + e.target.value.replace('#', ''))}
                style={{ 
                  flex: 1,
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '12px', 
                  fontFamily: 'monospace',
                  fontWeight: 500,
                  color: '#374151',
                  textTransform: 'uppercase',
                  outline: 'none'
                }}
              />
            </div>
            <div style={{ 
              width: 64, 
              display: 'flex', 
              alignItems: 'center',
              background: '#f3f4f6', 
              borderRadius: '8px', 
              padding: '6px 10px'
            }}>
              <input 
                type="text"
                value={Math.round(opacity * 100)}
                onChange={(e) => onOpacityChange(Math.min(100, Math.max(0, Number(e.target.value))) / 100)}
                style={{ 
                  width: '100%',
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '12px', 
                  fontWeight: 500,
                  color: '#374151',
                  textAlign: 'right',
                  outline: 'none'
                }}
              />
              <span style={{ fontSize: '10px', color: '#9ca3af', marginLeft: '2px' }}>%</span>
            </div>
          </div>

          {/* Stroke Width Row */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ fontSize: '14px', fontWeight: 600, color: '#111418' }}>Stroke</span>
               <span style={{ 
                 background: '#f3f4f6', 
                 padding: '2px 8px', 
                 borderRadius: '12px', 
                 fontSize: '12px', 
                 color: '#4b5563',
                 fontWeight: 500
               }}>
                 {strokeWidth}px
               </span>
            </div>
            <div style={{ 
              background: '#f3f4f6', 
              borderRadius: '20px', 
              padding: '4px',
              display: 'flex',
              alignItems: 'center'
            }}>
              <input 
                type="range" 
                min="1" max="50" 
                value={strokeWidth} 
                onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
                style={{ 
                  width: '100%', 
                  accentColor: '#3b82f6',
                  height: '6px',
                  cursor: 'pointer'
                }}
              />
            </div>
          </div>

          {/* Quick colors */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['#ffffff', '#ef4444', '#eab308', '#22c55e', '#3b82f6', ...customColors].map(c => (
              <button
                key={`stroke-${c}`}
                onClick={() => onColorChange(c)}
                style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: c,
                  border: '1px solid #e5e7eb',
                  boxShadow: selectedColor === c ? '0 0 0 2px white, 0 0 0 4px #3b82f6' : 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'transform 0.1s',
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              />
            ))}
          </div>
        </section>

        {/* ADD CUSTOM COLOR - DESIGN PANEL */}
        {!showColorPicker ? (
          <button 
            onClick={() => setShowColorPicker(true)}
            style={{
              width: '100%',
              padding: '10px 16px',
              borderRadius: '8px',
              border: '2px dashed #e5e7eb',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              color: '#6b7280',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = '#e5e7eb';
            }}
          >
            <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span>
            Add Custom Color
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input 
              type="color" 
              value={customHex} 
              onChange={(e) => setCustomHex(e.target.value)}
              style={{ width: 40, height: 40, border: 'none', cursor: 'pointer', borderRadius: '8px' }}
            />
            <input 
              type="text" 
              value={customHex} 
              onChange={(e) => setCustomHex(e.target.value)}
              placeholder="#hex"
              style={{ 
                flex: 1, 
                padding: '10px 12px', 
                borderRadius: '8px', 
                border: '1px solid #e5e7eb',
                background: '#f3f4f6', 
                fontSize: '12px', 
                fontFamily: 'monospace',
                outline: 'none'
              }}
            />
            <button 
              onClick={() => {
                onAddCustomColor(customHex);
                setShowColorPicker(false);
              }}
              style={{ 
                padding: '10px 16px', 
                background: '#1a73e8', 
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                fontSize: '13px',
                fontWeight: 500
              }}
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* Bottom handle */}
      <div style={{ padding: '4px 0', display: 'flex', justifyContent: 'center', opacity: 0.3 }}>
        <div style={{ width: 32, height: 4, background: '#d1d5db', borderRadius: '2px' }} />
      </div>
    </PanelContainer>
  );
};
