import { useCallback, useEffect, useRef, useState } from 'react'

const DRAG_THRESHOLD = 10

export type CardDragState = {
  cardId: string
  x: number
  y: number
  width: number
  height: number
  active: boolean
}

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function pointInRect(x: number, y: number, rect: DOMRect, pad = 12) {
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  )
}

export function useCardDrag({
  enabled,
  dropZoneRef,
  onDropPlay,
  onReject,
  onTapPlay,
}: {
  enabled: boolean
  dropZoneRef: React.RefObject<HTMLElement | null>
  onDropPlay: (cardId: string) => void
  onReject: () => void
  onTapPlay: (cardId: string) => void
}) {
  const [drag, setDrag] = useState<CardDragState | null>(null)
  const [overDrop, setOverDrop] = useState(false)
  const session = useRef<{
    cardId: string
    pointerId: number
    startX: number
    startY: number
    offsetX: number
    offsetY: number
    width: number
    height: number
    moved: boolean
    el: HTMLElement
  } | null>(null)

  const clear = useCallback(() => {
    session.current = null
    setDrag(null)
    setOverDrop(false)
  }, [])

  const updateOver = useCallback(
    (clientX: number, clientY: number) => {
      const zone = dropZoneRef.current
      if (!zone) {
        setOverDrop(false)
        return false
      }
      const hit = pointInRect(clientX, clientY, zone.getBoundingClientRect(), 18)
      setOverDrop(hit)
      return hit
    },
    [dropZoneRef],
  )

  const onPointerDown = useCallback(
    (cardId: string, e: React.PointerEvent<HTMLElement>) => {
      if (!enabled) return
      if (e.button !== 0 && e.pointerType === 'mouse') return
      const el = e.currentTarget
      const rect = el.getBoundingClientRect()
      session.current = {
        cardId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
        moved: false,
        el,
      }
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    },
    [enabled],
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const s = session.current
      if (!s || s.pointerId !== e.pointerId) return
      const dx = e.clientX - s.startX
      const dy = e.clientY - s.startY
      if (!s.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      s.moved = true
      const x = e.clientX - s.offsetX
      const y = e.clientY - s.offsetY
      setDrag({
        cardId: s.cardId,
        x,
        y,
        width: s.width,
        height: s.height,
        active: true,
      })
      updateOver(e.clientX, e.clientY)
      e.preventDefault()
    },
    [updateOver],
  )

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const s = session.current
      if (!s || s.pointerId !== e.pointerId) return
      const cardId = s.cardId
      const moved = s.moved
      const hit = moved ? updateOver(e.clientX, e.clientY) : false
      try {
        s.el.releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }

      if (!moved) {
        clear()
        onTapPlay(cardId)
        return
      }

      if (hit) {
        clear()
        onDropPlay(cardId)
        return
      }

      // Reject — brief hold of position then clear (CSS handles snap look)
      if (!prefersReducedMotion()) {
        setDrag((d) => (d ? { ...d, active: false } : null))
        onReject()
        window.setTimeout(clear, 160)
      } else {
        onReject()
        clear()
      }
    },
    [clear, onDropPlay, onReject, onTapPlay, updateOver],
  )

  const onPointerCancel = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const s = session.current
      if (!s || s.pointerId !== e.pointerId) return
      onReject()
      clear()
    },
    [clear, onReject],
  )

  useEffect(() => {
    if (!drag?.active) return
    const prev = document.body.style.userSelect
    const touchPrev = document.body.style.touchAction
    document.body.style.userSelect = 'none'
    document.body.style.touchAction = 'none'
    return () => {
      document.body.style.userSelect = prev
      document.body.style.touchAction = touchPrev
    }
  }, [drag?.active])

  return {
    drag,
    overDrop,
    dragging: Boolean(drag?.active),
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  }
}
