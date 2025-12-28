import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Stage, Layer, Line, Rect, Circle, Text, Image as KonvaImage, Transformer } from 'react-konva'

import Konva from 'konva'
import { v4 as uuidv4 } from 'uuid'
import { Socket } from 'socket.io-client'

import type {
  CanvasItem,
  RectangleShape,
  CircleShape,
  LineShape,
  TextShape,
  ImageShape,
  EraserShape
} from '../types/canvas'

const INITIAL_WIDTH = typeof window !== 'undefined' ? window.innerWidth : 1000
const INITIAL_HEIGHT = typeof window !== 'undefined' ? window.innerHeight : 800

interface WhiteboardProps {
  tool: string
  color: string
  socket: Socket
}

export const Whiteboard: React.FC<WhiteboardProps> = ({ tool, color, socket }) => {
  const stageRef = useRef<Konva.Stage>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const isDrawing = useRef(false)

  // ---------- STATE ----------
  const [items, setItems] = useState<CanvasItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [newShape, setNewShape] = useState<CanvasItem | null>(null)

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

    socket.on('message', handleMessage)

    return () => {
      socket.off('message', handleMessage)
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
  const [stageScale, setStageScale] = useState(1)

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
      domEvt.preventDefault() // Prevent canvas from stealing focus immediately

      setTextDraft({
        screenX: domEvt.clientX - rect.left,
        screenY: domEvt.clientY - rect.top,
        canvasX: relative.x,
        canvasY: relative.y,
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
        fill: 'transparent',
        stroke: color,
        strokeWidth: 2,
      } as RectangleShape)
    }

    if (tool === 'circle') {
      setNewShape({
        id,
        type: 'circle',
        x: relative.x,
        y: relative.y,
        radius: 0,
        fill: 'transparent',
        stroke: color,
        strokeWidth: 2,
      } as CircleShape)
    }

    if (tool === 'pen' || tool === 'eraser') {
      setNewShape({
        id,
        type: tool === 'eraser' ? 'eraser' : 'pen',
        x: 0,
        y: 0,
        points: [relative.x, relative.y],
        stroke: tool === 'eraser' ? '#000000' : color,
        strokeWidth: tool === 'eraser' ? 20 : 3,
      } as LineShape | EraserShape)
    }
  }

  // ---------- MOUSE MOVE ----------
  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing.current || !newShape) return
    const pos = e.target.getStage()?.getRelativePointerPosition()
    if (!pos) return

    setNewShape((prev) => {
      if (!prev) return null
      if (prev.type === 'rect')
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

    const newText: TextShape = {
      id: uuidv4(),
      type: 'text',
      x: textDraft.canvasX,
      y: textDraft.canvasY,
      text: current,
      fontSize: 24,
      fontFamily: 'Arial',
      fill: color,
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

      {textDraft && (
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
            if (e.key === 'Enter') {
              e.preventDefault()
              commitText()
            }
            if (e.key === 'Escape') {
              setTextDraft(null)
              setTextValue('')
            }
          }}
          style={{
            position: 'absolute',
            top: textDraft.screenY,
            left: textDraft.screenX,
            fontSize: '24px',
            border: '2px solid #3b82f6',
            padding: '8px',
            background: 'white',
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
        onWheel={handleWheel}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        draggable={tool === 'hand'}
      >
        <Layer>
          {items.map((s) => {
            if (s.type === 'rect') return <Rect key={s.id} {...s} />
            if (s.type === 'circle') return <Circle key={s.id} {...s} />
            if (s.type === 'pen') return <Line key={s.id} {...s} />
            if (s.type === 'eraser') return <Line key={s.id} {...s} globalCompositeOperation="destination-out" lineCap="round" lineJoin="round" />
            if (s.type === 'text') return <Text key={s.id} {...s} />
            if (s.type === 'image' && s.imageElement)
              return <KonvaImage key={s.id} {...s} image={s.imageElement} />
            return null
          })}
          {newShape && newShape.type === 'rect' && <Rect {...newShape} />}
          {newShape && newShape.type === 'circle' && <Circle {...newShape} />}
          {newShape && newShape.type === 'pen' && <Line {...newShape} />}
          {newShape && newShape.type === 'eraser' && <Line {...newShape} globalCompositeOperation="destination-out" lineCap="round" lineJoin="round" />}
          <Transformer ref={transformerRef} />
        </Layer>
      </Stage>
    </div>
  )
}
