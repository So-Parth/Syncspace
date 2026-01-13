import React, { type ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Menu,
  Share2,
  FileText,
  FolderOpen,
  Save,
  Download,
  Home
} from 'lucide-react';
import { PropertiesPanel } from './PropertiesPanel';
import { FloatingToolbar } from './FloatingToolbar';
import { ZoomControls } from './ZoomControls';
import { ShareModal } from './ShareModal';

interface LayoutProps {
  children: ReactNode;
  activeTool: string;
  onToolChange: (tool: string) => void;
  // ... (Style Props remain the same)
  selectedColor: string;
  onColorChange: (color: string) => void;
  fillColor: string;
  onFillColorChange: (color: string) => void;
  customColors: string[];
  onAddCustomColor: (color: string) => void;
  hasSelection: boolean;
  strokeWidth: number;
  onStrokeWidthChange: (w: number) => void;
  opacity: number;
  onOpacityChange: (o: number) => void;
  fontFamily: string;
  onFontFamilyChange: (f: string) => void;
  fontSize: number;
  onFontSizeChange: (s: number) => void;
  textAlign: string;
  onTextAlignChange: (a: string) => void;
  arrowStart: string;
  onArrowStartChange: (s: string) => void;
  arrowEnd: string;
  onArrowEndChange: (e: string) => void;
  // MENU ACTIONS
  onMenuAction: (action: 'new' | 'open' | 'save' | 'export') => void;
  // Board info
  boardTitle?: string;
  onBoardTitleChange?: (title: string) => void;
  boardId?: number | string;
  // Zoom
  scale?: number;
  onScaleChange?: (scale: number) => void;
}

export const SyncSpaceLayout: React.FC<LayoutProps> = ({ 
  children, 
  activeTool, 
  onToolChange,
  // ... props
  selectedColor, onColorChange, fillColor, onFillColorChange, customColors, onAddCustomColor, hasSelection,
  strokeWidth, onStrokeWidthChange, opacity, onOpacityChange, fontFamily, onFontFamilyChange, fontSize, onFontSizeChange,
  textAlign, onTextAlignChange, arrowStart, onArrowStartChange, arrowEnd, onArrowEndChange,
  onMenuAction,
  boardTitle = 'Untitled Board',
  onBoardTitleChange,
  boardId,
  scale = 1,
  onScaleChange
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(boardTitle);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (onBoardTitleChange && titleValue.trim()) {
      onBoardTitleChange(titleValue.trim());
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#ffffff', fontFamily: 'Inter, sans-serif' }}>
      
      {/* 1. TOP HEADER */}
      <header style={{ 
        height: '56px', 
        background: 'white', 
        borderBottom: '1px solid #e5e7eb', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 16px', 
        justifyContent: 'space-between',
        zIndex: 20,
      }}>
        {/* Left: Logo, Menu & Board Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Logo - Links to Dashboard */}
            <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ 
                width: 32, height: 32, borderRadius: '8px', 
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center' 
              }}>
                <Home size={16} color="white" />
              </div>
              <span style={{ fontWeight: 700, fontSize: '16px', color: '#111827', letterSpacing: '-0.3px' }}>SyncSpace</span>
            </Link>
            
            <div style={{ height: '20px', width: '1px', background: '#e5e7eb' }}></div>

            {/* Menu Button (Icon Only) */}
            <div className="relative">
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  style={{ 
                    border: 'none', 
                    background: isMenuOpen ? '#f3f4f6' : 'transparent', 
                    cursor: 'pointer', 
                    padding: '8px', 
                    borderRadius: '6px',
                    display: 'flex', 
                    alignItems: 'center',
                    color: '#6b7280'
                  }}
                  title="Menu"
                >
                  <Menu size={18} />
                </button>
                
                {/* DROPDOWN MENU - Redesigned */}
                {isMenuOpen && (
                  <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                  <div style={{
                    position: 'absolute', top: '44px', left: 0, width: '180px',
                    background: 'white', border: '1px solid #e5e7eb', borderRadius: '10px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.12)', zIndex: 20, padding: '6px', overflow: 'hidden'
                  }}>
                     <button onClick={() => { onMenuAction('new'); setIsMenuOpen(false) }} 
                       style={{ width: '100%', padding: '10px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '6px', fontSize: '13px', color: '#374151', display: 'flex', alignItems: 'center', gap: '10px' }}
                       onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                       onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                       <FileText size={15} /> New Board
                     </button>
                     <button onClick={() => { onMenuAction('open'); setIsMenuOpen(false) }} 
                       style={{ width: '100%', padding: '10px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '6px', fontSize: '13px', color: '#374151', display: 'flex', alignItems: 'center', gap: '10px' }}
                       onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                       onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                       <FolderOpen size={15} /> Open...
                     </button>
                     <div style={{ height: '1px', background: '#f3f4f6', margin: '4px 0' }} />
                     <button onClick={() => { onMenuAction('save'); setIsMenuOpen(false) }} 
                       style={{ width: '100%', padding: '10px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '6px', fontSize: '13px', color: '#374151', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px' }}
                       onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                       onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                       <Save size={15} /> Save
                     </button>
                     <button onClick={() => { onMenuAction('export'); setIsMenuOpen(false) }} 
                       style={{ width: '100%', padding: '10px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '6px', fontSize: '13px', color: '#374151', display: 'flex', alignItems: 'center', gap: '10px' }}
                       onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                       onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                       <Download size={15} /> Export Image
                     </button>
                  </div>
                  </>
                )}
            </div>

            <div style={{ height: '20px', width: '1px', background: '#e5e7eb' }}></div>

            {/* Editable Board Name */}
            {isEditingTitle ? (
              <input
                type="text"
                value={titleValue}
                onChange={e => setTitleValue(e.target.value)}
                onBlur={handleTitleSubmit}
                onKeyDown={e => e.key === 'Enter' && handleTitleSubmit()}
                autoFocus
                style={{
                  fontSize: '14px', color: '#111827', background: '#f9fafb',
                  border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 8px',
                  outline: 'none', width: '180px'
                }}
              />
            ) : (
              <button
                onClick={() => setIsEditingTitle(true)}
                style={{
                  fontSize: '14px', color: '#374151', background: 'transparent',
                  border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {boardTitle}
              </button>
            )}
        </div>

        {/* Right: Avatars & Share */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* User Avatars */}
            <div style={{ display: 'flex' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#3b82f6', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', fontWeight: 600 }}>JD</div>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#ef4444', border: '2px solid white', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', fontWeight: 600 }}>AS</div>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#e5e7eb', border: '2px solid white', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: '10px', fontWeight: 600 }}>+3</div>
            </div>
            
            {/* Blue Share Button */}
            <button 
              onClick={() => setIsShareModalOpen(true)}
              style={{ 
                background: '#3b82f6', 
                color: 'white', 
                padding: '8px 14px', 
                borderRadius: '8px', 
                border: 'none', 
                fontSize: '13px', 
                fontWeight: 600, 
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'background 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
              onMouseLeave={e => e.currentTarget.style.background = '#3b82f6'}>
              <Share2 size={14} /> Share
            </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        {/* CANVAS BACKGROUND - PURE WHITE */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, backgroundColor: '#ffffff' }}>
            {children} 
        </div>

        {/* --- UI OVERLAY --- */}
        
        {/* FLOATING TOOLBAR */}
        <FloatingToolbar 
          activeTool={activeTool} 
          onToolChange={onToolChange} 
        />

        {/* PROPERTIES PANEL */}
        <PropertiesPanel
          activeTool={activeTool}
          hasSelection={hasSelection}
          fillColor={fillColor}
          onFillColorChange={onFillColorChange}
          selectedColor={selectedColor}
          onColorChange={onColorChange}
          customColors={customColors}
          onAddCustomColor={onAddCustomColor}
          strokeWidth={strokeWidth}
          onStrokeWidthChange={onStrokeWidthChange}
          opacity={opacity}
          onOpacityChange={onOpacityChange}
          fontFamily={fontFamily}
          onFontFamilyChange={onFontFamilyChange}
          fontSize={fontSize}
          onFontSizeChange={onFontSizeChange}
          textAlign={textAlign}
          onTextAlignChange={onTextAlignChange}
          arrowStart={arrowStart}
          onArrowStartChange={onArrowStartChange}
          arrowEnd={arrowEnd}
          onArrowEndChange={onArrowEndChange}
        />

        {/* ZOOM CONTROLS */}
        {onScaleChange && (
          <ZoomControls
            scale={scale}
            onScaleChange={onScaleChange}
            minScale={0.1}
            maxScale={3}
          />
        )}
      </div>

      {/* SHARE MODAL */}
      {boardId && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          boardId={boardId}
          boardTitle={boardTitle}
        />
      )}
    </div>
  );
};