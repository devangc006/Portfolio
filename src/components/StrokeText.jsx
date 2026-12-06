import React, { useCallback, useEffect, useId, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { fNum, glyphOf, H_HEIGHT, layoutWordmark } from './GeometricWordmark'

const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Seamless single-contour SVG paths (outer silhouette + counter holes) matching
 * the exact geometry of GeometricWordmark so stroke-dashoffset drawing has no
 * overlapping internal seams.
 */
const CONTOUR_GLYPHS = {
  D: ['M0 0H42.5A47.5 50 0 0 1 42.5 100H0ZM21 17H42.5A26.5 33 0 0 1 42.5 83H21Z'],
  E: ['M0 0H72V17H19V41.5H64V58.5H19V83H72V100H0Z'],
  V: ['M0 0H22L47 69.44L72 0H94L58 100H36Z'],
  A: ['M37 0H60L96 100H73L64.36 76H31.88L23 100H0ZM48.34 31.51L37.8 60H58.6Z'],
  N: ['M0 0H25L69 69.84V0H88V100H63L19 30.16V100H0Z'],
  G: ['M84.04 19.22A47 50 0 1 0 92.38 63H94V46H48V63H70.9A26 33 0 1 1 67.49 29.68Z'],
}

const getContourPaths = (ch) => {
  const key = ch.toUpperCase()
  return CONTOUR_GLYPHS[key] ?? glyphOf(key).d
}

/**
 * React Bits–style StrokeText component rendered with the portfolio's geometric
 * SVG wordmark glyphs. Draws each character's outline via GSAP stroke-dashoffset
 * (`getTotalLength()`), then floods the letterforms from bottom to top with a
 * rising wavy liquid clip-path.
 */
export default function StrokeText({
  text = 'DEVANG',
  as: HeadingTag = 'h1',
  spacing = 12,
  strokeWidth = 1.6,
  strokeColor = '#dce6ed',
  fillColor = '#dce6ed',
  strokeStyle = 'solid',
  dashLength = 6,
  marching = false,
  reverse = false,
  hoverRedraw = false,
  shadow = false,
  shadowColor,
  dropShadow,
  strokeDuration = 1.25,
  fillDuration = 0.75,
  fillOverlap = 0.45,
  stagger = 0.08,
  className = '',
  style = {},
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { items, width } = useMemo(
    () => layoutWordmark(text, -1, spacing),
    [text, spacing]
  )

  const strokeGroupRefs = useRef([])
  const clipLiquidRefs = useRef([])
  const shadowGroupRefs = useRef([])
  const timelineRef = useRef(null)
  const marchingTweensRef = useRef([])
  const isAnimatingRef = useRef(false)

  const getOrderIndices = useCallback(() => {
    const indices = items
      .map((it, i) => (it.ch.trim() !== '' ? i : -1))
      .filter((i) => i !== -1)
    return reverse ? [...indices].reverse() : indices
  }, [items, reverse])

  const killAnimations = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill()
      timelineRef.current = null
    }
    marchingTweensRef.current.forEach((tw) => tw.kill())
    marchingTweensRef.current = []
  }, [])

  const startMarching = useCallback(() => {
    if (!marching || strokeStyle === 'solid') return

    const gap = Math.max(2, Math.round(dashLength * 0.75))
    const dashPattern =
      strokeStyle === 'dotted' ? `0.5 ${dashLength}` : `${dashLength} ${gap}`
    const cycle = strokeStyle === 'dotted' ? 0.5 + dashLength : dashLength + gap

    items.forEach((item, i) => {
      if (item.ch.trim() === '') return
      const group = strokeGroupRefs.current[i]
      if (!group) return
      const paths = group.querySelectorAll('path')
      paths.forEach((p) => {
        gsap.set(p, { strokeDasharray: dashPattern, strokeDashoffset: 0 })
        const tw = gsap.to(p, {
          strokeDashoffset: -cycle,
          duration: 0.9,
          ease: 'none',
          repeat: -1,
        })
        marchingTweensRef.current.push(tw)
      })
    })
  }, [dashLength, items, marching, strokeStyle])

  const runDrawAnimation = useCallback(() => {
    killAnimations()

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const activeIndices = getOrderIndices()
    if (!activeIndices.length) return

    const gap = Math.max(2, Math.round(dashLength * 0.75))
    const dashPattern =
      strokeStyle === 'dotted'
        ? `0.5 ${dashLength}`
        : strokeStyle === 'dashed'
          ? `${dashLength} ${gap}`
          : null

    const liquidStartY = H_HEIGHT + 16
    const liquidEndY = -12

    if (prefersReducedMotion) {
      activeIndices.forEach((i) => {
        const group = strokeGroupRefs.current[i]
        const liquidEl = clipLiquidRefs.current[i]
        const shadowEl = shadowGroupRefs.current[i]

        if (group) {
          group.querySelectorAll('path').forEach((p) => {
            gsap.set(p, {
              strokeDasharray: dashPattern || 'none',
              strokeDashoffset: 0,
              opacity: 1,
            })
          })
        }
        if (liquidEl) {
          liquidEl.setAttribute('transform', `translate(0, ${liquidEndY})`)
        }
        if (shadowEl) {
          gsap.set(shadowEl, { opacity: 1, y: 0 })
        }
      })
      isAnimatingRef.current = false
      return
    }

    isAnimatingRef.current = true
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false
        if (dashPattern) {
          activeIndices.forEach((i) => {
            const group = strokeGroupRefs.current[i]
            if (!group) return
            group.querySelectorAll('path').forEach((p) => {
              gsap.set(p, { strokeDasharray: dashPattern, strokeDashoffset: 0 })
            })
          })
          startMarching()
        }
      },
    })
    timelineRef.current = tl

    activeIndices.forEach((charIdx, orderIdx) => {
      const group = strokeGroupRefs.current[charIdx]
      const liquidEl = clipLiquidRefs.current[charIdx]
      const shadowEl = shadowGroupRefs.current[charIdx]
      const startTime = orderIdx * stagger

      if (group) {
        const paths = group.querySelectorAll('path')
        paths.forEach((p) => {
          const totalLen =
            typeof p.getTotalLength === 'function' ? p.getTotalLength() : 400
          gsap.set(p, {
            strokeDasharray: totalLen,
            strokeDashoffset: totalLen,
            opacity: 1,
          })
          tl.to(
            p,
            {
              strokeDashoffset: 0,
              duration: strokeDuration,
              ease: 'power2.inOut',
            },
            startTime
          )
        })
      }

      const fillStart = startTime + Math.max(0, strokeDuration - fillOverlap)

      if (liquidEl) {
        const liquidState = { y: liquidStartY }
        liquidEl.setAttribute('transform', `translate(0, ${liquidStartY})`)
        tl.to(
          liquidState,
          {
            y: liquidEndY,
            duration: fillDuration,
            ease: 'power3.out',
            onUpdate: () => {
              liquidEl.setAttribute(
                'transform',
                `translate(0, ${liquidState.y.toFixed(2)})`
              )
            },
          },
          fillStart
        )
      }

      if (shadow && shadowEl) {
        gsap.set(shadowEl, { opacity: 0, y: 4 })
        tl.to(
          shadowEl,
          {
            opacity: 1,
            y: 0,
            duration: fillDuration * 0.85,
            ease: 'power2.out',
          },
          fillStart + fillDuration * 0.15
        )
      }
    })
  }, [
    dashLength,
    fillDuration,
    fillOverlap,
    getOrderIndices,
    killAnimations,
    shadow,
    stagger,
    startMarching,
    strokeDuration,
    strokeStyle,
  ])

  useEffect(() => {
    runDrawAnimation()
    return () => killAnimations()
  }, [runDrawAnimation, killAnimations])

  const handleMouseEnter = () => {
    if (!hoverRedraw || isAnimatingRef.current) return

    const activeIndices = getOrderIndices()
    killAnimations()
    isAnimatingRef.current = true

    const fadeOut = gsap.timeline({
      onComplete: () => runDrawAnimation(),
    })

    const liquidEndY = -12
    const liquidStartY = H_HEIGHT + 16

    activeIndices.forEach((charIdx) => {
      const liquidEl = clipLiquidRefs.current[charIdx]
      const shadowEl = shadowGroupRefs.current[charIdx]
      const group = strokeGroupRefs.current[charIdx]

      if (liquidEl) {
        const liquidState = { y: liquidEndY }
        fadeOut.to(
          liquidState,
          {
            y: liquidStartY,
            duration: 0.22,
            ease: 'power2.in',
            onUpdate: () => {
              liquidEl.setAttribute(
                'transform',
                `translate(0, ${liquidState.y.toFixed(2)})`
              )
            },
          },
          0
        )
      }
      if (shadowEl) {
        fadeOut.to(shadowEl, { opacity: 0, duration: 0.18 }, 0)
      }
      if (group) {
        fadeOut.to(group.querySelectorAll('path'), { opacity: 0.2, duration: 0.18 }, 0)
      }
    })

    timelineRef.current = fadeOut
  }

  const pad = Math.max(2, strokeWidth * 1.25)
  const resolvedShadowColor = shadowColor || strokeColor

  // Builds a wavy liquid clip-path covering glyph width inside the 0..100 coordinate height
  const renderLiquidClipShape = (charW) => {
    const x0 = -pad * 2
    const w = charW + pad * 4
    const h = H_HEIGHT + 30
    const waveAmp = 5
    const midX = x0 + w * 0.5
    const q1X = x0 + w * 0.25
    const q3X = x0 + w * 0.75

    const d = [
      `M ${fNum(x0)} ${waveAmp}`,
      `Q ${fNum(q1X)} 0 ${fNum(midX)} ${waveAmp}`,
      `Q ${fNum(q3X)} ${waveAmp * 2} ${fNum(x0 + w)} ${waveAmp}`,
      `L ${fNum(x0 + w)} ${h}`,
      `L ${fNum(x0)} ${h}`,
      'Z',
    ].join(' ')

    return <path d={d} />
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      className={`geo-mark relative select-none ${hoverRedraw ? 'cursor-pointer' : ''} ${className}`.trim()}
      style={style}
    >
      <HeadingTag className="sr-only">{text}</HeadingTag>

      <svg
        xmlns={SVG_NS}
        viewBox={`${fNum(-pad)} ${fNum(-pad)} ${fNum(width + pad * 2)} ${fNum(H_HEIGHT + pad * 2)}`}
        className="w-full h-auto overflow-visible block"
        style={{
          filter: dropShadow || 'none',
          transition: 'filter 0.6s ease',
        }}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {items.map((item, idx) => {
            if (item.ch.trim() === '') return null
            const clipId = `stroke-geo-clip-${rawId}-${idx}`
            return (
              <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
                <g
                  ref={(el) => {
                    clipLiquidRefs.current[idx] = el
                  }}
                  transform={`translate(0, ${H_HEIGHT + 16})`}
                >
                  {renderLiquidClipShape(item.w)}
                </g>
              </clipPath>
            )
          })}
        </defs>

        {items.map((item, idx) => {
          if (item.ch.trim() === '') return null
          const paths = getContourPaths(item.ch)
          const clipId = `stroke-geo-clip-${rawId}-${idx}`

          return (
            <g key={idx} transform={`translate(${fNum(item.x)} 0)`}>
              {/* Optional lifted offset shadow */}
              {shadow && (
                <g
                  ref={(el) => {
                    shadowGroupRefs.current[idx] = el
                  }}
                  transform="translate(2.5 3.5)"
                  style={{ opacity: 0 }}
                >
                  {paths.map((dStr, pIdx) => (
                    <path
                      key={`sh-${pIdx}`}
                      d={dStr}
                      fillRule="evenodd"
                      fill={resolvedShadowColor}
                      stroke="none"
                      style={{ transition: 'fill 0.6s ease' }}
                    />
                  ))}
                </g>
              )}

              {/* Rising liquid fill layer */}
              <g clipPath={`url(#${clipId})`}>
                {paths.map((dStr, pIdx) => (
                  <path
                    key={`fill-${pIdx}`}
                    d={dStr}
                    fillRule="evenodd"
                    fill={fillColor}
                    stroke="none"
                    style={{ transition: 'fill 0.6s ease' }}
                  />
                ))}
              </g>

              {/* Animated stroke outline layer */}
              <g
                ref={(el) => {
                  strokeGroupRefs.current[idx] = el
                }}
              >
                {paths.map((dStr, pIdx) => (
                  <path
                    key={`stroke-${pIdx}`}
                    d={dStr}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 0.6s ease' }}
                  />
                ))}
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
