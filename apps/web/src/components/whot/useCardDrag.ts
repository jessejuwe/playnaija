import { useCallback, useEffect, useRef, useState } from 'react'

const DRAG_THRESHOLD = 8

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
  const overRef = useRef(false)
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
    zoneRect: DOMRect | null
    raf: number
    nextX: number
    nextY: number
  } | null>(null)

  const clear = useCallback(() => {
    const s = session.current
    if (s?.raf) cancelAnimationFrame(s.raf)
    session.current = null
    overRef.current = false
    setDrag(null)
    setOverDrop(false)
  }, [])

  const hitTest = useCallback(
    (clientX: number, clientY: number) => {
      const s = session.current
      const zone = dropZoneRef.current
      if (!zone) return false
      const rect = s?.zoneRect ?? zone.getBoundingClientRect()
      return pointInRect(clientX, clientY, rect, 18)
    },
    [dropZoneRef],
  )

  const flushMove = useCallback(() => {
    const s = session.current
    if (!s) return
    s.raf = 0
    setDrag({
      cardId: s.cardId,
      x: s.nextX,
      y: s.nextY,
      width: s.width,
      height: s.height,
      active: true,
    })
    const hit = hitTest(s.nextX + s.offsetX, s.nextY + s.offsetY)
    if (hit !== overRef.current) {
      overRef.current = hit
      setOverDrop(hit)
    }
  }, [hitTest])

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
        zoneRect: dropZoneRef.current?.getBoundingClientRect() ?? null,
        raf: 0,
        nextX: rect.left,
        nextY: rect.top,
      }
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    },
    [dropZoneRef, enabled],
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const s = session.current
      if (!s || s.pointerId !== e.pointerId) return
      const dx = e.clientX - s.startX
      const dy = e.clientY - s.startY
      if (!s.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      s.moved = true
      s.nextX = e.clientX - s.offsetX
      s.nextY = e.clientY - s.offsetY
      if (!s.raf) s.raf = requestAnimationFrame(flushMove)
      e.preventDefault()
    },
    [flushMove],
  )

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const s = session.current
      if (!s || s.pointerId !== e.pointerId) return
      if (s.raf) {
        cancelAnimationFrame(s.raf)
        s.raf = 0
      }
      const cardId = s.cardId
      const moved = s.moved
      const hit = moved ? hitTest(e.clientX, e.clientY) : false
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

      if (!prefersReducedMotion()) {
        setDrag({
          cardId,
          x: s.nextX,
          y: s.nextY,
          width: s.width,
          height: s.height,
          active: false,
        })
        onReject()
        window.setTimeout(clear, 90)
      } else {
        onReject()
        clear()
      }
    },
    [clear, hitTest, onDropPlay, onReject, onTapPlay],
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
    // Scope drag lock to the felt — never touch-action:none on body (breaks PTR).
    const felt = document.querySelector('.pn-felt')
    const prev = document.body.style.userSelect
    document.body.style.userSelect = 'none'
    felt?.classList.add('is-pointer-drag')
    return () => {
      document.body.style.userSelect = prev
      felt?.classList.remove('is-pointer-drag')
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
