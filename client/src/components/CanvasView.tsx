// TODO: Restore original Konva implementation, reconnect full event handlers (socket.io), and re-introduce 'pen', 'eraser', 'image' tools.
import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as apiService from '../services/apiService';
import type { CanvasState, CanvasNode, CanvasEdge } from '../services/store';
import { MousePointer2, Square, Circle, ArrowRight, Type, StickyNote, Trash2, Hand, Pen, Eraser, Image as ImageIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

type Tool = 'select' | 'hand' | 'pen' | 'rect' | 'circle' | 'text' | 'image' | 'eraser' | 'sticky' | 'arrow';

interface CanvasViewProps {
  projectId: string;
}

export const CanvasView: React.FC<CanvasViewProps> = ({ projectId }) => {
  const [state, setState] = useState<CanvasState>({ projectId, nodes: [], edges: [] });
  const [tool, setTool] = useState<Tool>('select');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [drawingEdge, setDrawingEdge] = useState<{ sourceId: string; x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Load state
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${apiService.getAPIUrl()}/api/boards/${projectId}`, { 
          headers: apiService.getAuthHeaders() 
        });
        if (res.ok) {
          const board = await res.json();
          if (board.content && typeof board.content === 'object' && !Array.isArray(board.content)) {
            setState({ projectId, nodes: board.content.nodes || [], edges: board.content.edges || [] });
          } else {
            // handle legacy array format if exists
            setState({ projectId, nodes: Array.isArray(board.content) ? board.content : [], edges: [] });
          }
        }
      } catch (e) {
        console.error('Failed to load canvas state:', e);
      }
    })();
  }, [projectId]);

  // Debounced Save
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetch(`${apiService.getAPIUrl()}/api/boards/${projectId}`, {
        method: 'PUT',
        headers: apiService.getAuthHeaders(),
        body: JSON.stringify({ content: { nodes: state.nodes, edges: state.edges } })
      }).catch(console.error);
    }, 800);
    return () => clearTimeout(timeout);
  }, [state, projectId]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      const newZoom = Math.min(Math.max(0.1, zoom * (1 + delta)), 5);
      setZoom(newZoom);
    } else {
      setPan({ x: pan.x - e.deltaX, y: pan.y - e.deltaY });
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 1 || (e.button === 0 && tool === 'select' && e.target === containerRef.current)) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    } else if (e.button === 0 && tool !== 'select' && tool !== 'arrow' && e.target === containerRef.current) {
      // Create new node
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      const newNode: CanvasNode = {
        id: uuidv4(),
        type: tool as 'sticky' | 'rect' | 'circle' | 'text',
        x,
        y,
        width: tool === 'sticky' ? 200 : tool === 'text' ? 100 : 120,
        height: tool === 'sticky' ? 200 : tool === 'text' ? 40 : 120,
        color: '#fef08a',
        text: tool === 'text' || tool === 'sticky' ? 'New text' : '',
      };
      setState(s => ({ ...s, nodes: [...s.nodes, newNode] }));
      setTool('select');
      setSelectedIds(new Set([newNode.id]));
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    } else if (drawingEdge) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;
      setDrawingEdge({ ...drawingEdge, x, y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsPanning(false);
    if (drawingEdge) {
      setDrawingEdge(null);
    }
  };

  const handleNodePointerDown = (e: React.PointerEvent, id: string) => {
    if (tool === 'arrow') {
      e.stopPropagation();
      const node = state.nodes.find(n => n.id === id);
      if (node) {
        setDrawingEdge({ sourceId: id, x: node.x + node.width / 2, y: node.y + node.height / 2 });
      }
    } else if (tool === 'select') {
      e.stopPropagation();
      if (!e.shiftKey) {
        setSelectedIds(new Set([id]));
      } else {
        const newSel = new Set(selectedIds);
        if (newSel.has(id)) newSel.delete(id);
        else newSel.add(id);
        setSelectedIds(newSel);
      }
      
      const el = e.currentTarget;
      el.setPointerCapture(e.pointerId);
      const startX = e.clientX;
      const startY = e.clientY;
      const originalNodes = state.nodes.filter(n => selectedIds.has(n.id) || n.id === id);

      const onMove = (moveEvent: PointerEvent) => {
        const dx = (moveEvent.clientX - startX) / zoom;
        const dy = (moveEvent.clientY - startY) / zoom;
        setState(s => ({
          ...s,
          nodes: s.nodes.map(n => {
            const orig = originalNodes.find(o => o.id === n.id);
            if (orig) {
              return { ...n, x: orig.x + dx, y: orig.y + dy };
            }
            return n;
          })
        }));
      };

      const onUp = (upEvent: PointerEvent) => {
        el.releasePointerCapture(e.pointerId);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
    }
  };

  const handleNodePointerUp = (e: React.PointerEvent, id: string) => {
    if (tool === 'arrow' && drawingEdge && drawingEdge.sourceId !== id) {
      e.stopPropagation();
      const newEdge: CanvasEdge = {
        id: uuidv4(),
        sourceId: drawingEdge.sourceId,
        targetId: id,
      };
      setState(s => ({ ...s, edges: [...s.edges, newEdge] }));
      setDrawingEdge(null);
      setTool('select');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace' || e.key === 'Delete') {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea' || document.activeElement?.getAttribute('contenteditable') === 'true') {
          return;
        }
        setState(s => ({
          ...s,
          nodes: s.nodes.filter(n => !selectedIds.has(n.id)),
          edges: s.edges.filter(edge => !selectedIds.has(edge.sourceId) && !selectedIds.has(edge.targetId))
        }));
        setSelectedIds(new Set());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds]);

  const updateNodeText = (id: string, text: string) => {
    setState(s => ({
      ...s,
      nodes: s.nodes.map(n => n.id === id ? { ...n, text } : n)
    }));
  };

  const updateNodeColor = (id: string, color: string) => {
    setState(s => ({
      ...s,
      nodes: s.nodes.map(n => n.id === id ? { ...n, color } : n)
    }));
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#fffbff] canvas-grid flex flex-col outline-none">
      {/* Toolbar */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white rounded-neo shadow-[6px_6px_0px_rgba(0,0,0,1)] border-2 border-black p-1.5 flex gap-1.5 z-10 transition-all">
        <ToolButton icon={<MousePointer2 size={18} />} active={tool === 'select'} onClick={() => setTool('select')} label="Select" />
        <ToolButton icon={<Hand size={18} />} active={tool === 'hand'} onClick={() => setTool('hand')} label="Hand (Pan)" />
        <ToolButton icon={<Pen size={18} />} active={tool === 'pen'} onClick={() => setTool('pen')} label="Pen" />
        <ToolButton icon={<Eraser size={18} />} active={tool === 'eraser'} onClick={() => setTool('eraser')} label="Eraser" />
        <div className="w-[2px] h-8 bg-black/20 mx-1 self-center rounded-full"></div>
        <ToolButton icon={<StickyNote size={18} />} active={tool === 'sticky'} onClick={() => setTool('sticky')} label="Sticky Note" />
        <ToolButton icon={<Square size={18} />} active={tool === 'rect'} onClick={() => setTool('rect')} label="Rectangle" />
        <ToolButton icon={<Circle size={18} />} active={tool === 'circle'} onClick={() => setTool('circle')} label="Circle" />
        <ToolButton icon={<Type size={18} />} active={tool === 'text'} onClick={() => setTool('text')} label="Text" />
        <ToolButton icon={<ImageIcon size={18} />} active={tool === 'image'} onClick={() => setTool('image')} label="Image" />
        <ToolButton icon={<ArrowRight size={18} />} active={tool === 'arrow'} onClick={() => setTool('arrow')} label="Arrow" />
      </div>

      {/* Selected Tools */}
      {selectedIds.size === 1 && tool === 'select' && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] border-2 border-black p-2 flex gap-2 z-10">
          {['#f6f0bc', '#fbcfe8', '#bfdbfe', '#bbf7d0', '#e5e7eb', '#ffffff'].map(c => (
            <button
              key={c}
              className="w-6 h-6 rounded-full border-2 border-black shadow-[1px_1px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0 shadow-sm transition-transform"
              style={{ backgroundColor: c }}
              onClick={() => updateNodeColor(Array.from(selectedIds)[0], c)}
            />
          ))}
          <div className="w-[2px] h-6 bg-black/20 mx-1 rounded-full"></div>
          <button 
                onClick={() => {
                   const id = Array.from(selectedIds)[0];
                   setState(s => ({
                      ...s,
                      nodes: s.nodes.filter(n => n.id !== id),
                      edges: s.edges.filter(edge => edge.sourceId !== id && edge.targetId !== id)
                   }));
                   setSelectedIds(new Set());
                }}
                className="text-black/50 hover:text-red-500 hover:bg-red-50 p-1 rounded-md transition-colors border border-transparent hover:border-red-500"
          >
              <Trash2 size={16} />
          </button>
        </div>
      )}

      {/* Canvas */}
      <div 
        ref={containerRef}
        className="flex-1 w-full h-full relative cursor-crosshair outline-none"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div 
          className="absolute top-0 left-0 origin-top-left pointer-events-none"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          {/* Edges */}
          <svg className="absolute top-0 left-0 overflow-visible">
            {state.edges.map(edge => {
              const source = state.nodes.find(n => n.id === edge.sourceId);
              const target = state.nodes.find(n => n.id === edge.targetId);
              if (!source || !target) return null;
              
              const sx = source.x + source.width / 2;
              const sy = source.y + source.height / 2;
              const tx = target.x + target.width / 2;
              const ty = target.y + target.height / 2;
              
              return (
                <line 
                  key={edge.id}
                  x1={sx} y1={sy} x2={tx} y2={ty}
                  stroke="#000000"
                  strokeWidth={3}
                  markerEnd="url(#arrowhead-black)"
                />
              );
            })}
            {drawingEdge && (() => {
              const source = state.nodes.find(n => n.id === drawingEdge.sourceId);
              if (!source) return null;
              const sx = source.x + source.width / 2;
              const sy = source.y + source.height / 2;
              return (
                 <line 
                    x1={sx} y1={sy} x2={drawingEdge.x} y2={drawingEdge.y}
                    stroke="#b42c76"
                    strokeWidth={3}
                    strokeDasharray="5,5"
                    markerEnd="url(#arrowhead-pink)"
                 />
              );
            })()}
            <defs>
              <marker id="arrowhead-black" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#000000" />
              </marker>
              <marker id="arrowhead-pink" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#b42c76" />
              </marker>
            </defs>
          </svg>

          {/* Nodes */}
          {state.nodes.map(node => (
            <div
              key={node.id}
              className={`absolute border-2 pointer-events-auto ${selectedIds.has(node.id) ? 'border-[#b42c76] shadow-[6px_6px_0px_rgba(180,44,118,1)] z-10' : 'border-black shadow-[4px_4px_0px_rgba(0,0,0,1)]'} ${node.type === 'circle' ? 'rounded-full' : node.type === 'sticky' ? 'rounded-neo handwritten' : 'rounded-neo'}`}
              style={{
                left: node.x,
                top: node.y,
                width: node.width,
                height: node.height,
                backgroundColor: node.type !== 'text' ? node.color : 'transparent',
                cursor: tool === 'select' ? 'grab' : tool === 'arrow' ? 'crosshair' : 'default',
                ...(node.type === 'text' && { border: 'none', boxShadow: 'none' })
              }}
              onPointerDown={(e) => handleNodePointerDown(e, node.id)}
              onPointerUp={(e) => handleNodePointerUp(e, node.id)}
            >
              {node.type === 'sticky' || node.type === 'text' ? (
                <textarea
                  className={`w-full h-full bg-transparent resize-none outline-none ${node.type === 'text' ? 'text-xl font-black font-headline text-black drop-shadow-md' : 'text-sm p-4 font-bold tracking-tight'} overflow-hidden focus:ring-0 placeholder-black/40 text-black`}
                  value={node.text || ''}
                  onChange={e => updateNodeText(node.id, e.target.value)}
                  placeholder={node.type === 'sticky' ? 'Type something...' : 'Text'}
                  onPointerDown={e => { if(tool === 'select') e.stopPropagation(); }}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ToolButton = ({ icon, active, onClick, label }: any) => (
  <button
    className={`p-2 rounded-lg flex items-center justify-center transition-all ${active ? 'bg-[#b42c76] text-white border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,1)] -translate-y-0.5' : 'text-black/60 hover:bg-slate-100 hover:text-black border-2 border-transparent hover:border-black'}`}
    onClick={onClick}
    title={label}
  >
    {icon}
  </button>
);
