import React, { useEffect, useId, useMemo, useRef, useState } from 'react'

// --- Mathematical and SVG Geometry Helpers ---
const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)
export const H_HEIGHT = 100
const F = 19
const sl = 17
export const fNum = (n) => String(Math.round(n * 100) / 100)

const rect = (x, y, w, h) => `M${fNum(x)} ${fNum(y)}H${fNum(x + w)}V${fNum(y + h)}H${fNum(x)}Z`
const slant = (x1, y1, x2, y2, w) => `M${fNum(x1)} ${fNum(y1)}H${fNum(x1 + w)}L${fNum(x2 + w)} ${fNum(y2)}H${fNum(x2)}Z`
const at = (cx, cy, rx, ry, deg) => {
  const rad = (deg * Math.PI) / 180
  return `${fNum(cx + rx * Math.cos(rad))} ${fNum(cy + ry * Math.sin(rad))}`
}
const band = (cx, cy, rx, ry, w, h, startDeg, endDeg) => {
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  const sweep = endDeg > startDeg ? 1 : 0
  const inRx = rx - w
  const inRy = ry - h
  return `M${at(cx, cy, rx, ry, startDeg)}A${fNum(rx)} ${fNum(ry)} 0 ${largeArc} ${sweep} ${at(cx, cy, rx, ry, endDeg)}L${at(cx, cy, inRx, inRy, endDeg)}A${fNum(inRx)} ${fNum(inRy)} 0 ${largeArc} ${1 - sweep} ${at(cx, cy, inRx, inRy, startDeg)}Z`
}
const ring = (cx, cy, rx, ry, w, h) => {
  const e = (rX, rY) =>
    `M${fNum(cx - rX)} ${fNum(cy)}A${fNum(rX)} ${fNum(rY)} 0 1 1 ${fNum(cx + rX)} ${fNum(cy)}A${fNum(rX)} ${fNum(rY)} 0 1 1 ${fNum(cx - rX)} ${fNum(cy)}Z`
  return e(rx, ry) + e(rx - w, ry - h)
}
const bowl = (x, y, w, h, strokeW, strokeH) => {
  const rH = h / 2
  const rW = Math.min(w - strokeW, rH * 0.95)
  const arcX = x + w - rW
  return `M${fNum(x)} ${fNum(y)}H${fNum(arcX)}A${fNum(rW)} ${fNum(rH)} 0 0 1 ${fNum(arcX)} ${fNum(y + h)}H${fNum(x)}ZM${fNum(x + strokeW)} ${fNum(y + strokeH)}H${fNum(arcX)}A${fNum(rW - strokeW)} ${fNum(rH - strokeH)} 0 0 1 ${fNum(arcX)} ${fNum(y + h - strokeH)}H${fNum(x + strokeW)}Z`
}

// Full Geometric SVG Alphabet
const GLYPHS = {
  A: { w: 96, d: [slant(37, 0, 0, 100, 23), slant(37, 0, 73, 100, 23), rect(18, 60, 60, 16)] },
  B: { w: 84, d: [rect(0, 0, F, 100), bowl(0, 0, 78, 52, F, sl), bowl(0, 52 - sl, 84, 48 + sl, F, sl)] },
  C: { w: 90, d: [band(45, 50, 45, 50, F + 2, sl, -40, -320)] },
  D: { w: 90, d: [rect(0, 0, F + 1, 100), bowl(0, 0, 90, 100, F + 2, sl)] },
  E: { w: 72, d: [rect(0, 0, F, 100), rect(0, 0, 72, sl), rect(0, 41.5, 64, sl), rect(0, 100 - sl, 72, sl)] },
  F: { w: 70, d: [rect(0, 0, F, 100), rect(0, 0, 70, sl), rect(0, 43, 62, sl)] },
  G: { w: 94, d: [band(47, 50, 47, 50, F + 2, sl, -38, -360), rect(48, 46, 46, sl)] },
  H: { w: 86, d: [rect(0, 0, F, 100), rect(86 - F, 0, F, 100), rect(0, 42, 86, sl)] },
  I: { w: F + 2, d: [rect(0, 0, F + 2, 100)] },
  J: { w: 72, d: [rect(72 - F, 0, F, 64), band(36, 62, 36, 38, F, sl, 0, 180)] },
  K: { w: 86, d: [rect(0, 0, F, 100), slant(62, 0, 10, 62, 24), slant(30, 42, 62, 100, 24)] },
  L: { w: 68, d: [rect(0, 0, F, 100), rect(0, 100 - sl, 68, sl)] },
  M: { w: 112, d: [rect(0, 0, F + 3, 100), slant(0, 0, 46, 100, 9), slant(68, 0, 40, 100, 22), rect(112 - F - 3, 0, F + 3, 100)] },
  N: { w: 88, d: [rect(0, 0, F, 100), rect(88 - F, 0, F, 100), slant(0, 0, 63, 100, 25)] },
  O: { w: 100, d: [ring(50, 50, 50, 50, F + 2, sl)] },
  P: { w: 80, d: [rect(0, 0, F, 100), bowl(0, 0, 80, 60, F, sl)] },
  Q: { w: 100, d: [ring(50, 50, 50, 50, F + 2, sl), slant(50, 62, 78, 100, 22)] },
  R: { w: 84, d: [rect(0, 0, F, 100), bowl(0, 0, 82, 58, F, sl), slant(34, 50, 62, 100, 22)] },
  S: { w: 80, d: [band(40, 29.25, 40, 29.25, F, sl, -22, -273), band(40, 70.75, 40, 29.25, F, sl, -93, 158)] },
  T: { w: 82, d: [rect(0, 0, 82, sl), rect(41 - F / 2 - 1, 0, F + 2, 100)] },
  U: { w: 86, d: [rect(0, 0, F, 60), rect(86 - F, 0, F, 60), band(43, 58, 43, 42, F, sl, 0, 180)] },
  V: { w: 94, d: [slant(0, 0, 36, 100, 22), slant(72, 0, 36, 100, 22)] },
  W: { w: 132, d: [slant(0, 0, 26, 100, 20), slant(56, 0, 26, 100, 20), slant(56, 0, 86, 100, 20), slant(112, 0, 86, 100, 20)] },
  X: { w: 92, d: [slant(0, 0, 68, 100, 24), slant(68, 0, 0, 100, 24)] },
  Y: { w: 92, d: [slant(0, 0, 35, 56, 22), slant(70, 0, 35, 56, 22), rect(35, 50, 22, 50)] },
  Z: { w: 80, d: [rect(0, 0, 80, sl), rect(0, 100 - sl, 80, sl), slant(56, sl - 1, 0, 100 - sl + 1, 24)] },
}

export const glyphOf = (ch) => GLYPHS[ch.toUpperCase()] ?? { w: 42, d: [] }

// --- Camera Shutter Aperture Kinematics ---
const SHUTTER_W = 100
const UF = 21
const HR = 77

const turn = (x, y, quad) => {
  const d = ((quad % 4) + 4) % 4
  let curX = x
  let curY = y
  for (let i = 0; i < d; i++) {
    const nextX = curX
    curX = SHUTTER_W - curY
    curY = nextX
  }
  return [curX, curY]
}

const restPivot = (quad) => turn(HR, HR, quad)

const calcBlades = (pX, pY, quad) => {
  const [bx, by] = turn(clamp(pX, 8, 92), clamp(pY, 8, 92), -quad)
  const rawBlades = [
    [0, 0, UF, 0, bx, by, 0, UF],
    [bx, 0, SHUTTER_W, 0, SHUTTER_W, UF, bx, by],
    [0, by, bx, by, UF, SHUTTER_W, 0, SHUTTER_W],
  ]
  return rawBlades.map((poly) => {
    const transformed = []
    for (let i = 0; i < poly.length; i += 2) {
      transformed.push(...turn(poly[i], poly[i + 1], quad))
    }
    return transformed
  })
}

export const layoutWordmark = (text, shutterIndex, spacing = 12) => {
  const items = []
  let x = 0
  Array.from(text).forEach((ch, idx) => {
    const isShutter = idx === shutterIndex && ch.trim() !== ''
    const width = isShutter ? SHUTTER_W : glyphOf(ch).w
    items.push({ ch, x, w: width, shutter: isShutter })
    x += width + spacing
  })
  return { items, width: Math.max(1, x - (items.length ? spacing : 0)) }
}

const approach = (current, target, rate, dt) =>
  target + (current - target) * Math.pow(1 - clamp(rate, 0, 1), clamp(dt, 0, 0.1) * 60)

/**
 * Interactive geometric SVG wordmark with split-flap letter flip and
 * pointer-tracking camera-shutter glyph.
 */
export default function GeometricWordmark({
  brand = 'DEVANG',
  shutterAt = 2,
  animated = true,
  bgVariant = 'moody',
  as: HeadingTag = 'p',
  inView: inViewProp,
  pointerTargetRef,
  className = '',
  style,
}) {
  const isAutumn = bgVariant === 'autumn'
  const markInk = isAutumn ? '#ffeed6' : '#dce6ed'
  const markShadow = isAutumn
    ? 'drop-shadow(0 4px 24px rgba(42, 7, 20, 0.24))'
    : 'drop-shadow(0 4px 24px rgba(2, 6, 12, 0.35))'

  const { items, width } = useMemo(() => layoutWordmark(brand, shutterAt), [brand, shutterAt])
  const shutterItem = items.find((it) => it.shutter)

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const clipUpId = `geo-up-${rawId}`
  const clipDnId = `geo-dn-${rawId}`

  const markRef = useRef(null)
  const svgRef = useRef(null)
  const bladeRefs = useRef([])
  const pointerRef = useRef({ x: 0, y: 0, inside: false })
  const startLoopRef = useRef(null)
  const [orientation, setOrientation] = useState(0)
  const currentPivotRef = useRef(restPivot(0))
  const [reducedMotion, setReducedMotion] = useState(false)
  const [internalInView, setInternalInView] = useState(false)
  const [intersecting, setIntersecting] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = () => setReducedMotion(mq.matches)
    onMq()
    mq.addEventListener('change', onMq)
    return () => mq.removeEventListener('change', onMq)
  }, [])

  const still = reducedMotion || !animated
  const inView = !animated ? true : inViewProp !== undefined ? inViewProp : internalInView

  // Track visibility for entrance transition and active shutter animation loop
  useEffect(() => {
    if (!animated) return
    const el = pointerTargetRef?.current || markRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIntersecting(entry.isIntersecting)
        if (entry.isIntersecting) setInternalInView(true)
      },
      { threshold: 0.01, rootMargin: '50px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [animated, pointerTargetRef])

  // Attach pointer listeners to the enclosing section or wordmark wrapper (desktop fine-pointer only)
  useEffect(() => {
    const targetEl = pointerTargetRef?.current || markRef.current
    if (!animated || !targetEl || !shutterItem) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const onPointer = (e) => {
      const svgEl = svgRef.current
      const ptr = pointerRef.current
      ptr.inside = e.type !== 'pointerleave'
      if (svgEl) {
        const rectBounds = svgEl.getBoundingClientRect()
        const scale = rectBounds.width / width || 1
        ptr.x = (e.clientX - rectBounds.left) / scale - shutterItem.x
        ptr.y = (e.clientY - rectBounds.top) / scale
      }
      startLoopRef.current?.()
    }

    targetEl.addEventListener('pointermove', onPointer, { passive: true })
    targetEl.addEventListener('pointerenter', onPointer, { passive: true })
    targetEl.addEventListener('pointerleave', onPointer, { passive: true })
    return () => {
      targetEl.removeEventListener('pointermove', onPointer)
      targetEl.removeEventListener('pointerenter', onPointer)
      targetEl.removeEventListener('pointerleave', onPointer)
    }
  }, [animated, pointerTargetRef, shutterItem, width])

  // Camera Shutter Aperture Animation Loop (stops automatically when settled at rest)
  useEffect(() => {
    if (!shutterItem) return

    const paint = (pX, pY) => {
      calcBlades(pX, pY, orientation).forEach((poly, idx) => {
        const blade = bladeRefs.current[idx]
        if (blade) blade.setAttribute('points', poly.map(fNum).join(' '))
      })
    }

    const rest = restPivot(orientation)
    if (still || !intersecting) {
      currentPivotRef.current = rest
      paint(rest[0], rest[1])
      startLoopRef.current = null
      return
    }

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now) => {
      rafId = 0
      const dt = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now

      const ptr = pointerRef.current
      const targetX = ptr.inside ? clamp(ptr.x, 8, 92) : rest[0]
      const targetY = ptr.inside ? clamp(ptr.y, 8, 92) : rest[1]

      const [curX, curY] = currentPivotRef.current
      const nextX = approach(curX, targetX, 0.12, dt)
      const nextY = approach(curY, targetY, 0.12, dt)
      currentPivotRef.current = [nextX, nextY]

      paint(nextX, nextY)

      const settled = Math.abs(nextX - targetX) < 0.05 && Math.abs(nextY - targetY) < 0.05
      if (ptr.inside || !settled) {
        rafId = requestAnimationFrame(tick)
      } else {
        currentPivotRef.current = [targetX, targetY]
        paint(targetX, targetY)
      }
    }

    const startLoop = () => {
      if (!rafId) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }

    startLoopRef.current = startLoop
    startLoop()

    return () => {
      startLoopRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [shutterItem, still, intersecting, orientation])

  const handleFlip = (e) => {
    if (still) return
    const target = e.currentTarget
    target.classList.remove('is-flip')
    void target.getBoundingClientRect()
    target.classList.add('is-flip')
  }

  return (
    <div
      ref={markRef}
      className={`geo-mark select-none ${className}`.trim()}
      data-in={inView || still ? 'true' : 'false'}
      style={{
        '--geo-mark-ink': markInk,
        '--geo-mark-shadow': markShadow,
        ...style,
      }}
    >
      <HeadingTag className="sr-only">{brand}</HeadingTag>
      <svg
        ref={svgRef}
        className="geo-svg"
        viewBox={`0 0 ${fNum(width)} ${H_HEIGHT}`}
        style={{ aspectRatio: `${width} / ${H_HEIGHT}` }}
        aria-hidden="true"
        focusable="false"
      >
        {animated && (
          <defs>
            <clipPath id={clipUpId} clipPathUnits="userSpaceOnUse">
              <rect x={-40} y={-200} width={400} height={252.6} />
            </clipPath>
            <clipPath id={clipDnId} clipPathUnits="userSpaceOnUse">
              <rect x={-40} y={51.4} width={400} height={250} />
            </clipPath>
          </defs>
        )}

        {items.map((item, idx) => {
          if (item.ch.trim() === '') return null
          const delayStyle = { '--geo-d': `${200 + idx * 90}ms` }

          // Camera-Shutter Interactive Glyph
          if (item.shutter) {
            const rest = restPivot(orientation)
            const shutterPolys = calcBlades(rest[0], rest[1], orientation).map((poly, bIdx) => (
              <polygon
                key={bIdx}
                ref={(el) => {
                  bladeRefs.current[bIdx] = el
                }}
                points={poly.map(fNum).join(' ')}
              />
            ))

            if (!animated) {
              return (
                <g key={idx} transform={`translate(${fNum(item.x)} 0)`}>
                  {shutterPolys}
                </g>
              )
            }

            return (
              <g key={idx} transform={`translate(${fNum(item.x)} 0)`}>
                <g className="geo-rise" style={delayStyle}>
                  <g
                    className="geo-g geo-sh"
                    onClick={() => setOrientation((prev) => prev + 1)}
                    title="Click to rotate shutter aperture"
                  >
                    <rect width={SHUTTER_W} height={H_HEIGHT} fill="transparent" />
                    {shutterPolys}
                  </g>
                </g>
              </g>
            )
          }

          // Standard Geometric Alphabet Glyphs
          const glyph = glyphOf(item.ch)
          const paths = glyph.d.map((dStr, pIdx) => <path key={pIdx} d={dStr} fillRule="evenodd" />)

          if (!animated) {
            return (
              <g key={idx} transform={`translate(${fNum(item.x)} 0)`}>
                {paths}
              </g>
            )
          }

          return (
            <g key={idx} transform={`translate(${fNum(item.x)} 0)`}>
              <g className="geo-rise" style={delayStyle}>
                <g
                  className="geo-g geo-flip"
                  onClick={handleFlip}
                  onAnimationEnd={(e) => e.currentTarget.classList.remove('is-flip')}
                  title="Click to flip letter"
                >
                  <rect width={glyph.w} height={H_HEIGHT} fill="transparent" />
                  <g clipPath={`url(#${clipUpId})`}>
                    <g className="geo-half geo-up">{paths}</g>
                  </g>
                  <g clipPath={`url(#${clipDnId})`}>
                    <g className="geo-half geo-dn">{paths}</g>
                  </g>
                </g>
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
