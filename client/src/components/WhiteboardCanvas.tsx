import { useRef, useState, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react'
import { Stage, Layer, Line, Rect, Circle, Text, Image as KonvaImage, Transformer, Group, Arrow } from 'react-konva'

import InfiniteGrid from './InfiniteGrid'

import Konva from 'konva'
import { v4 as uuidv4 } from 'uuid'

import type {
  CanvasItem,
  RectangleShape,
  CircleShape,
  LineShape,
  TextShape,
  ImageShape,
  EraserShape,
  StickyNoteShape,
  ConnectorShape
} from '../types/canvas'

const INITIAL_WIDTH = typeof window !== 'undefined' ? window.innerWidth : 1000
const INITIAL_HEIGHT = typeof window !== 'undefined' ? window.innerHeight : 800

export interface WhiteboardRef {
  getData: () => CanvasItem[];
  setData: (data: CanvasItem[]) => void;
  exportImage: () => void;
}

interface WhiteboardProps {
  tool: string
  color: string
  fillColor: string
  socket: any
  strokeWidth: number
  opacity: number
  fontFamily: string
  fontSize: number
  textAlign: string
  arrowStart: string
  arrowEnd: string
  onSelectionChange?: (id: string | null) => void
  // External scale control
  scale?: number
  onScaleChange?: (scale: number) => void
}

export const WhiteboardCanvas = forwardRef<WhiteboardRef, WhiteboardProps>(({
  tool,
  color,
  fillColor,
  socket,
  strokeWidth,
  opacity,
  fontFamily,
  fontSize,
  textAlign: _textAlign,
  arrowStart,
  arrowEnd,
  onSelectionChange,
  scale: externalScale,
  onScaleChange: _externalOnScaleChange
}, ref) => {
  const stageRef = useRef<Konva.Stage>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textAreaRef = useRef<HTMLTextAreaElement>(null)
  
  // ... state ...
  const [items, setItems] = useState<CanvasItem[]>([])
  // ...

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getData: () => items,
    setData: (data: CanvasItem[]) => {
      if (Array.isArray(data)) {
        setItems(data);
        // Also update history so undo/redo works with loaded data
        setHistory([data]);
        setHistoryStep(0);
        console.log('[Whiteboard] Loaded', data.length, 'items');
      }
    },
    exportImage: () => {
       const uri = stageRef.current?.toDataURL();
       if(uri) {
           const link = document.createElement('a');
           link.download = 'whiteboard-export.png';
           link.href = uri;
           document.body.appendChild(link);
           link.click();
           document.body.removeChild(link);
       }
    }
  }));


  const isDrawing = useRef(false)

  // ---------- STATE ----------
  // items state is defined at top level for imperative handle access
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [newShape, setNewShape] = useState<CanvasItem | null>(null)
  const [cursors, setCursors] = useState<Record<string, { x: number, y: number, color: string, name: string }>>({})
  
  // Arrow drawing mode (click-based, not drag-based)
  const [isDrawingArrow, setIsDrawingArrow] = useState(false)

  // Notify parent of selection changes
  useEffect(() => {
    onSelectionChange?.(selectedId)
  }, [selectedId, onSelectionChange])

  // ---------- SOCKET LISTENERS ----------
  useEffect(() => {
    if (!socket) return

    const handleMessage = (data: any) => {
      // We only care about drawing actions for now
      if (data.dataType === 'SPATIAL_VECTOR' && data.payload) {
        console.log('[Whiteboard] Received shape:', data.payload)
        setItems((prev) => [...prev, data.payload])
      }
    }

    const handleCursorUpdate = (data: any) => {
        setCursors(prev => ({ ...prev, [data.userId]: { x: data.x, y: data.y, color: data.color || '#ff0000', name: data.userName } }));
    };

    socket.on('message', handleMessage);
    socket.on('cursor-update', handleCursorUpdate);

    return () => {
      socket.off('message', handleMessage);
      socket.off('cursor-update', handleCursorUpdate);
    }
  }, [socket])

  // ---------- HISTORY ----------
  const [history, setHistory] = useState<CanvasItem[][]>([[]])
  const [historyStep, setHistoryStep] = useState(0)

  const addToHistory = useCallback(
    (next: CanvasItem[]) => {
      const sliced = history.slice(0, historyStep + 1)
      const updated = [...sliced, next]
      setHistory(updated)
      setHistoryStep(updated.length - 1)
    },
    [history, historyStep]
  )

  const undo = () => {
    if (historyStep === 0) return
    setHistoryStep((s) => s - 1)
    setItems(history[historyStep - 1])
  }

  const redo = () => {
    if (historyStep === history.length - 1) return
    setHistoryStep((s) => s + 1)
    setItems(history[historyStep + 1])
  }

  // ---------- VIEWPORT ----------
  const [dimensions, setDimensions] = useState({
    width: INITIAL_WIDTH,
    height: INITIAL_HEIGHT,
  })
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 })
  const [stageScale, setStageScale] = useState(externalScale ?? 1)

  // Sync external scale with internal state
  useEffect(() => {
    if (externalScale !== undefined && externalScale !== stageScale) {
      setStageScale(externalScale);
    }
  }, [externalScale]);

  // Notify parent when scale changes internally (wheel zoom)
  // Currently unused - keeping for future reference
  // const handleScaleChange = useCallback((newScale: number) => {
  //   const clampedScale = Math.max(0.1, Math.min(3, newScale));
  //   setStageScale(clampedScale);
  //   externalOnScaleChange?.(clampedScale);
  // }, [externalOnScaleChange]);

  useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver(([entry]) => {
      setDimensions({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      })
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  // set cursor for active tool
  useEffect(() => {
    if (!containerRef.current) return
    const el = containerRef.current
    if (tool === 'hand') el.style.cursor = 'grab'
    else if (tool === 'text') el.style.cursor = 'text'
    else if (tool === 'select') el.style.cursor = 'default'
    else el.style.cursor = 'crosshair'
  }, [tool])

  // ---------- TEXT TOOL STATE ----------
  const [textDraft, setTextDraft] = useState<{
    screenX: number
    screenY: number
    canvasX: number
    canvasY: number
    width: number
    height: number
    isDragging: boolean
  } | null>(null)

  const [textValue, setTextValue] = useState('')

  // ---------- SELECTION ----------
  useEffect(() => {
    if (!selectedId || !transformerRef.current || !stageRef.current) {
      transformerRef.current?.nodes([])
      return
    }
    const node = stageRef.current.findOne(`#${selectedId}`)
    if (node) {
      transformerRef.current.nodes([node])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [selectedId, items])

  // ---------- UPDATE SELECTED SHAPE PROPERTIES ----------
  useEffect(() => {
    if (!selectedId) return
    
    setItems(prev => prev.map(item => {
      if (item.id !== selectedId) return item
      
      // Update properties based on shape type
      const updated = { ...item }
      
      // Update stroke color for shapes that have it
      if ('stroke' in updated) {
        updated.stroke = color
      }
      
      // Update fill color for shapes that have it
      if ('fill' in updated && updated.type !== 'note') {
        updated.fill = fillColor
      }
      
      // Update stroke width
      if ('strokeWidth' in updated) {
        updated.strokeWidth = strokeWidth
      }
      
      // Update opacity
      if ('opacity' in updated) {
        updated.opacity = opacity
      }
      
      return updated
    }))
  }, [selectedId, color, fillColor, strokeWidth, opacity])

  // ---------- KEYBOARD ----------
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'TEXTAREA') return
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.shiftKey ? redo() : undo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') redo()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [historyStep, history])

  // ---------- IMAGE UPLOAD ----------
  const processFile = (file: File, x?: number, y?: number) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new window.Image()
      img.src = reader.result as string
      img.onload = () => {
        const newImg: ImageShape = {
          id: uuidv4(),
          type: 'image',
          x: x ? (x - stagePos.x) / stageScale : 100,
          y: y ? (y - stagePos.y) / stageScale : 100,
          width: img.width / 2,
          height: img.height / 2,
          dataUrl: img.src,
          imageElement: img,
        }
        const next = [...items, newImg]
        setItems(next)
        addToHistory(next)
      }
    }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    if (tool === 'image') fileInputRef.current?.click()
  }, [tool])



  // ---------- MOUSE DOWN ----------
  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (textDraft) return

    const stage = e.target.getStage()
    if (!stage) return

    const pointer = stage.getPointerPosition()
    const relative = stage.getRelativePointerPosition()
    if (!pointer || !relative) return

    // Snap starting point
    // const snX = snapToGrid(relative.x)
    // const snY = snapToGrid(relative.y)

    if (tool === 'select') {
      const id = e.target.id()
      setSelectedId(id || null)
      return
    }

    if (tool === 'text') {
      const container = containerRef.current
      if (!container) {
        console.error('[TextTool] No container ref')
        return
      }

      const rect = container.getBoundingClientRect()
      const domEvt = e.evt as MouseEvent
      domEvt.preventDefault()

      // Start dragging to define text box size
      isDrawing.current = true
      setTextDraft({
        screenX: domEvt.clientX - rect.left,
        screenY: domEvt.clientY - rect.top,
        canvasX: relative.x,
        canvasY: relative.y,
        width: 150, // minimum width
        height: 40, // minimum height
        isDragging: true,
      })

      setTextValue('')
      return
    }


    if (tool === 'hand') return

    isDrawing.current = true
    const id = uuidv4()

    if (tool === 'rect') {
      setNewShape({
        id,
        type: 'rect',
        x: relative.x,
        y: relative.y,
        width: 0,
        height: 0,
        fill: fillColor,
        stroke: color,
        strokeWidth: strokeWidth,
        opacity: opacity,
      } as RectangleShape)
    }

    if (tool === 'note') {
      // Sticky notes have default size for valid click-to-place feel
      // But allow drag to resize if user drags
      setNewShape({
         id,
         type: 'note',
         x: relative.x,
         y: relative.y,
         width: 0, 
         height: 0,
         fill: '#fef3c7', // Default yellow
         stroke: 'transparent',
         text: 'Double click to edit',
         fontFamily: fontFamily,
         fontSize: 24,
      } as StickyNoteShape)
    }

    if (tool === 'circle') {
      setNewShape({
        id,
        type: 'circle',
        x: relative.x,
        y: relative.y,
        radius: 0,
        fill: fillColor,
        stroke: color,
        strokeWidth: strokeWidth,
        opacity: opacity,
      } as CircleShape)
    }

    if (tool === 'pen' || tool === 'eraser') {
      // For pen, we might NOT want to snap every point? 
      // User requested "snap to grid", usually implies geometric shapes.
      // For freehand pen, rigid snapping feels laggy. 
      // Let's snap proper start, but maybe keep freehand fluid?
      // Actually, standard "Snap to grid" often applies to everything. 
      // Let's TRY snapping everything for 'pen' too, or just the start?
      // Reference request: "snap to grid". 
      // Decision: Snap the START point, but let freehand flow? 
      // Or snap EVERY point? 
      // Let's snap EVERY point for 'pen' to see if it gives that pixel-art/technical feel. 
      // If it's too jagged, we revert.
      
      setNewShape({
        id,
        type: tool === 'eraser' ? 'eraser' : 'pen',
        x: 0,
        y: 0,
        points: [relative.x, relative.y],
        stroke: tool === 'eraser' ? '#000000' : color,
        strokeWidth: tool === 'eraser' ? 20 : strokeWidth,
        opacity: tool === 'eraser' ? 1 : opacity,
      } as LineShape | EraserShape)
    }

    // Arrow/Connector tool - Click-based drawing
    if (tool === 'arrow') {
      if (!isDrawingArrow) {
        // First click - start the arrow
        setIsDrawingArrow(true)
        setNewShape({
          id,
          type: 'arrow',
          x: 0,
          y: 0,
          points: [relative.x, relative.y, relative.x, relative.y],
          stroke: color,
          strokeWidth: strokeWidth,
          opacity: opacity,
          startHead: arrowStart as ConnectorShape['startHead'],
          endHead: arrowEnd as ConnectorShape['endHead'],
          showMiddleArrow: arrowStart === 'none' && arrowEnd === 'none',
        } as ConnectorShape)
      } else if (newShape && newShape.type === 'arrow') {
        // Subsequent click - add a corner point (for 90° turns)
        const pts = [...newShape.points]
        // Add the current end point as a fixed corner, then add new end point
        setNewShape({
          ...newShape,
          points: [...pts, relative.x, relative.y],
        })
      }
      return // Don't set isDrawing.current for arrows
    }
  }

  // ---------- DOUBLE CLICK (Finish Arrow) ----------
  const handleDoubleClick = () => {
    if (tool === 'arrow' && isDrawingArrow && newShape && newShape.type === 'arrow') {
      // Finish the arrow
      const updatedItems = [...items, newShape]
      setItems(updatedItems)
      addToHistory(updatedItems)
      
      // Broadcast to other clients
      if (socket) {
        socket.emit('message', {
          protocol: 'v1',
          timestamp: Date.now(),
          sessionId: 'room-1',
          clientId: socket.id,
          dataType: 'SPATIAL_VECTOR',
          action: 'DRAW_STROKE',
          payload: newShape,
        })
      }
      
      setNewShape(null)
      setIsDrawingArrow(false)
    }
  }

  // ---------- MOUSE MOVE ----------
  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const pos = e.target.getStage()?.getRelativePointerPosition()
    if (!pos) return
    
    // Broadcast Cursor
    if (socket) {
        // Debounce/Throttle could be added here for performance
        socket.emit('cursor-move', { 
            x: pos.x, 
            y: pos.y, 
            boardId: 'demo', // Hardcoded for MVP, should be prop
            userId: socket.id, 
            userName: 'User ' + socket.id?.substr(0,4),
            color: '#ff0000' 
        });
    }
    
    // Handle text box resize (drag-to-create)
    if (textDraft && textDraft.isDragging && isDrawing.current) {
      const container = containerRef.current
      if (container) {
        const rect = container.getBoundingClientRect()
        const domEvt = e.evt as MouseEvent
        const newWidth = Math.max(100, (domEvt.clientX - rect.left) - textDraft.screenX)
        const newHeight = Math.max(30, (domEvt.clientY - rect.top) - textDraft.screenY)
        setTextDraft({
          ...textDraft,
          width: newWidth,
          height: newHeight,
        })
      }
      return
    }
    
    // Handle arrow preview (click-based mode)
    if (isDrawingArrow && newShape && newShape.type === 'arrow') {
      const pts = [...newShape.points]
      // Update the last point (current mouse position)
      pts[pts.length - 2] = pos.x
      pts[pts.length - 1] = pos.y
      setNewShape({ ...newShape, points: pts })
      return
    }
    
    // Handle other tools (drag-based)
    if (!isDrawing.current || !newShape) return

    setNewShape((prev) => {
      if (!prev) return null
      if (prev.type === 'rect' || prev.type === 'note')
        return { ...prev, width: pos.x - prev.x, height: pos.y - prev.y }
      if (prev.type === 'circle') {
        const dx = pos.x - prev.x
        const dy = pos.y - prev.y
        return { ...prev, radius: Math.sqrt(dx * dx + dy * dy) }
      }
      if (prev.type === 'pen' || prev.type === 'eraser')
        return { ...prev, points: [...prev.points, pos.x, pos.y] }
      return prev
    })
  }

  // ---------- MOUSE UP ----------
  const handleMouseUp = () => {
    // Handle text tool - finish dragging and show input
    if (tool === 'text' && textDraft && textDraft.isDragging) {
      isDrawing.current = false
      setTextDraft({
        ...textDraft,
        isDragging: false,
      })
      return
    }
    
    // Skip for arrows - they use click-based mode with double-click to finish
    if (tool === 'arrow') return
    
    if (!newShape) return
    isDrawing.current = false
    const next = [...items, newShape]
    setItems(next)
    addToHistory(next)
    
    // Broadcast the new shape
    if (socket) {
      const message = {
        protocol: 'v1',
        timestamp: Date.now(),
        sessionId: 'room-1', // Hardcoded for MVP
        clientId: socket.id || 'unknown',
        dataType: 'SPATIAL_VECTOR',
        action: 'DRAW_STROKE',
        payload: newShape
      }
      socket.emit('message', message)
    }

    setNewShape(null)
  }

  // ---------- TEXT COMMIT ----------
  const commitText = () => {
    const current = textAreaRef.current?.value ?? textValue
    if (!textDraft || !current.trim()) {
      setTextDraft(null)
      setTextValue('')
      return
    }

    // Use black if the current color might be invisible on white background
    const textColor = color === '#ffffff' || color === 'white' || color === 'transparent' ? '#000000' : color

    const newText: TextShape = {
      id: uuidv4(),
      type: 'text',
      x: textDraft.canvasX,
      y: textDraft.canvasY,
      text: current,
      fontSize: fontSize || 16,
      fontFamily: fontFamily || 'Inter',
      fill: textColor,
    }

    const next = [...items, newText]
    setItems(next)
    addToHistory(next)

    // Broadcast text
    if (socket) {
      const message = {
        protocol: 'v1',
        timestamp: Date.now(),
        sessionId: 'room-1',
        clientId: socket.id || 'unknown',
        dataType: 'SPATIAL_VECTOR',
        action: 'DRAW_STROKE',
        payload: newText
      }
      socket.emit('message', message)
    }

    setTextDraft(null)
    setTextValue('')
  }




  // ---------- ZOOM ----------
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault()
    const stage = stageRef.current
    if (!stage) return

    const oldScale = stage.scaleX()
    const pointer = stage.getPointerPosition()
    if (!pointer) return

    const scaleBy = 1.1
    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    }

    setStageScale(newScale)
    setStagePos({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    })
  }

  // ---------- RENDER ----------
  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => e.target.files && processFile(e.target.files[0])}
      />

      {textDraft && !textDraft.isDragging && (
        <textarea
          ref={(el) => {
             textAreaRef.current = el
             // Force focus on next tick to prevent immediate blur
             if (el) setTimeout(() => el.focus(), 0)
          }}
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              commitText()
            }
            if (e.key === 'Escape') {
              setTextDraft(null)
              setTextValue('')
            }
          }}
          placeholder="Type here..."
          style={{
            position: 'absolute',
            top: textDraft.screenY,
            left: textDraft.screenX,
            width: textDraft.width,
            height: textDraft.height,
            minWidth: 100,
            minHeight: 30,
            fontSize: `${fontSize || 16}px`,
            fontFamily: fontFamily || 'Inter',
            color: '#000000',
            border: '2px dashed #3b82f6',
            borderRadius: '4px',
            padding: '8px',
            background: 'rgba(59, 130, 246, 0.1)',
            resize: 'both',
            overflow: 'auto',
            zIndex: 2147483647,
            outline: 'none',
          }}
        />
      )}

      {/* Text box preview while dragging */}
      {textDraft && textDraft.isDragging && (
        <div
          style={{
            position: 'absolute',
            top: textDraft.screenY,
            left: textDraft.screenX,
            width: textDraft.width,
            height: textDraft.height,
            border: '2px dashed #3b82f6',
            borderRadius: '4px',
            background: 'rgba(59, 130, 246, 0.1)',
            pointerEvents: 'none',
            zIndex: 2147483647,
          }}
        />
      )}

      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDblClick={handleDoubleClick}
        onWheel={handleWheel}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        draggable={tool === 'hand'}
      >
        {/* OPTIMIZED DYNAMIC GRID LAYER */}
        <Layer>
          {/* Background fill */}
          <Rect
            x={-stagePos.x / stageScale - 5000}
            y={-stagePos.y / stageScale - 5000}
            width={10000}
            height={10000}
            fill="#f8fafc"
            listening={false}
          />
          {/* High-performance grid using single Shape */}
          <InfiniteGrid scale={stageScale} />
        </Layer>
        
        {/* MAIN CONTENT LAYER */}
        <Layer>
          {items.map((s) => {
            const isSelected = selectedId === s.id
            const canSelect = tool === 'select'
            
            if (s.type === 'rect') return (
              <Rect 
                key={s.id} 
                {...s}
                id={s.id} 
                opacity={s.opacity ?? 1} 
                onClick={() => canSelect && setSelectedId(s.id)}
                draggable={canSelect}
                stroke={isSelected ? '#3b82f6' : s.stroke}
              />
            )
            if (s.type === 'circle') return (
              <Circle 
                key={s.id}
                {...s}
                id={s.id} 
                opacity={s.opacity ?? 1}
                onClick={() => canSelect && setSelectedId(s.id)}
                draggable={canSelect}
                stroke={isSelected ? '#3b82f6' : s.stroke}
              />
            )
            if (s.type === 'pen') return (
              <Line 
                key={s.id}
                {...s}
                id={s.id} 
                opacity={s.opacity ?? 1} 
                tension={0.5} 
                lineCap="round" 
                lineJoin="round"
                onClick={() => canSelect && setSelectedId(s.id)}
                draggable={canSelect}
                stroke={isSelected ? '#3b82f6' : s.stroke}
              />
            )
            if (s.type === 'eraser') return <Line key={s.id} {...s} globalCompositeOperation="destination-out" lineCap="round" lineJoin="round" />
            if (s.type === 'text') return (
              <Text 
                key={s.id}
                {...s}
                id={s.id} 
                opacity={s.opacity ?? 1} 
                fontFamily={s.fontFamily}
                onClick={() => canSelect && setSelectedId(s.id)}
                draggable={canSelect}
                onDblClick={() => {
                  // Enable text editing on double-click
                  const container = containerRef.current
                  if (!container) return
                  const stage = stageRef.current
                  if (!stage) return
                  
                  // Calculate screen position from canvas position
                  const screenX = (s.x * stageScale) + stagePos.x
                  const screenY = (s.y * stageScale) + stagePos.y
                  
                  setTextDraft({
                    screenX,
                    screenY,
                    canvasX: s.x,
                    canvasY: s.y,
                    width: 200,
                    height: 60,
                    isDragging: false,
                  })
                  setTextValue(s.text)
                  
                  // Remove the old text since we're editing it
                  setItems(prev => prev.filter(item => item.id !== s.id))
                }}
              />
            )
            if (s.type === 'note') {
                return (
                  <Group key={s.id} x={s.x} y={s.y} width={s.width} height={s.height} onClick={() => setSelectedId(s.id)} draggable={tool === 'select' || tool === 'hand'}>
                     {/* Shadow/Paper Effect */}
                     <Rect 
                        width={s.width} 
                        height={s.height} 
                        fill="#fef3c7" 
                        shadowColor="black" 
                        shadowBlur={10} 
                        shadowOpacity={0.1}
                        shadowOffsetX={5}
                        shadowOffsetY={5}
                        cornerRadius={2}
                     />
                     {/* Text Content */}
                     <Text
                        x={10}
                        y={10}
                        width={s.width - 20}
                        height={s.height - 20}
                        text={s.text}
                        fontFamily={s.fontFamily}
                        fontSize={20}
                        fill="#4b5563"
                     />
                  </Group>
                )
            }
            if (s.type === 'image' && s.imageElement)
              return <KonvaImage key={s.id} {...s} image={s.imageElement} opacity={s.opacity ?? 1} />
            if (s.type === 'arrow') {
              // Calculate pointer sizes based on head type
              const pointerLength = s.endHead === 'none' ? 0 : (s.endHead === 'circle' ? 0 : 10);
              const pointerWidth = s.endHead === 'none' ? 0 : (s.endHead === 'circle' ? 0 : 8);
              const isFilled = s.endHead === 'arrow-filled';
              
              return (
                <Group key={s.id}>
                  {/* Main line */}
                  <Arrow
                    points={s.points}
                    stroke={s.stroke}
                    strokeWidth={s.strokeWidth ?? 2}
                    opacity={s.opacity ?? 1}
                    pointerLength={pointerLength}
                    pointerWidth={pointerWidth}
                    fill={isFilled ? s.stroke : 'transparent'}
                    lineCap="round"
                    lineJoin="round"
                  />
                  {/* Start circle head */}
                  {s.startHead === 'circle' && (
                    <Circle
                      x={s.points[0]}
                      y={s.points[1]}
                      radius={6}
                      stroke={s.stroke}
                      strokeWidth={s.strokeWidth ?? 2}
                      fill="white"
                    />
                  )}
                  {/* End circle head */}
                  {s.endHead === 'circle' && (
                    <Circle
                      x={s.points[s.points.length - 2]}
                      y={s.points[s.points.length - 1]}
                      radius={6}
                      stroke={s.stroke}
                      strokeWidth={s.strokeWidth ?? 2}
                      fill="white"
                    />
                  )}
                </Group>
              )
            }
            return null
          })}
          {newShape && newShape.type === 'rect' && <Rect {...newShape} opacity={newShape.opacity ?? 1} />}
          {newShape && newShape.type === 'note' && (
              <Group x={newShape.x} y={newShape.y}>
                 <Rect width={newShape.width} height={newShape.height} fill="#fef3c7" shadowColor="black" shadowBlur={10} shadowOpacity={0.1} cornerRadius={2} />
              </Group>
          )} 
          {newShape && newShape.type === 'circle' && <Circle {...newShape} opacity={newShape.opacity ?? 1} />}
          {newShape && newShape.type === 'pen' && <Line {...newShape} opacity={newShape.opacity ?? 1} tension={0.5} lineCap="round" lineJoin="round" />}
          {newShape && newShape.type === 'eraser' && <Line {...newShape} globalCompositeOperation="destination-out" lineCap="round" lineJoin="round" />}
          {newShape && newShape.type === 'arrow' && (
            <Arrow
              points={newShape.points}
              stroke={newShape.stroke}
              strokeWidth={newShape.strokeWidth ?? 2}
              opacity={newShape.opacity ?? 1}
              pointerLength={newShape.endHead === 'none' ? 0 : 10}
              pointerWidth={newShape.endHead === 'none' ? 0 : 8}
              fill={newShape.endHead === 'arrow-filled' ? newShape.stroke : 'transparent'}
              lineCap="round"
              lineJoin="round"
            />
          )}

          {/* RENDER REMOTE CURSORS */}
          {Object.entries(cursors).map(([id, cursor]) => (
            <Group key={id} x={cursor.x} y={cursor.y}>
               <Arrow 
                  points={[0, 0, 10, 10]} 
                  pointerLength={8} 
                  pointerWidth={8} 
                  stroke={cursor.color} 
                  fill={cursor.color} 
                  rotation={-15}
               />
               <Text 
                  text={cursor.name} 
                  y={15} 
                  fontSize={12} 
                  fill="white" 
                  padding={4}
                  listening={false}
               />
            </Group>
          ))}

          <Transformer ref={transformerRef} />
        </Layer>
      </Stage>
    </div>
  )
})
WhiteboardCanvas.displayName = 'WhiteboardCanvas';
