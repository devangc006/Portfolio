import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

const DEFAULT_CONFIG = {
  position: 'bottom',
  strength: 2,
  height: '6rem',
  divCount: 5,
  exponential: false,
  zIndex: 80,
  animated: false,
  duration: '0.3s',
  easing: 'ease-out',
  opacity: 1,
  curve: 'linear',
  responsive: false,
  target: 'parent',
  className: '',
  style: {},
}

export const PRESETS = {
  top: { position: 'top', height: '6rem' },
  bottom: { position: 'bottom', height: '6rem' },
  left: { position: 'left', height: '6rem' },
  right: { position: 'right', height: '6rem' },
  subtle: { height: '4rem', strength: 1, opacity: 0.8, divCount: 3 },
  intense: { height: '10rem', strength: 4, divCount: 8, exponential: true },
  smooth: { height: '8rem', curve: 'bezier', divCount: 10 },
  sharp: { height: '5rem', curve: 'linear', divCount: 4 },
  header: { position: 'top', height: '8rem', curve: 'ease-out' },
  footer: { position: 'bottom', height: '8rem', curve: 'ease-out' },
  sidebar: { position: 'left', height: '6rem', strength: 2.5 },
  'page-header': { position: 'top', height: '10rem', target: 'page', strength: 3 },
  'page-footer': { position: 'bottom', height: '10rem', target: 'page', strength: 3 },
}

export const CURVE_FUNCTIONS = {
  linear: (p) => p,
  bezier: (p) => p * p * (3 - 2 * p),
  'ease-in': (p) => p * p,
  'ease-out': (p) => 1 - Math.pow(1 - p, 2),
  'ease-in-out': (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
}

const getGradientDirection = (position) => {
  const directions = {
    top: 'to top',
    bottom: 'to bottom',
    left: 'to left',
    right: 'to right',
  }
  return directions[position] || 'to bottom'
}

const mergeConfigs = (...configs) => configs.reduce((acc, c) => ({ ...acc, ...c }), {})

const debounce = (fn, wait) => {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), wait)
  }
}

const resolveResponsiveDimension = (responsive, config, key) => {
  if (!responsive || typeof window === 'undefined') return config[key]
  const capKey = key[0].toUpperCase() + key.slice(1)
  const w = window.innerWidth
  if (w <= 480 && config[`mobile${capKey}`]) return config[`mobile${capKey}`]
  if (w <= 768 && config[`tablet${capKey}`]) return config[`tablet${capKey}`]
  if (w <= 1024 && config[`desktop${capKey}`]) return config[`desktop${capKey}`]
  return config[key]
}

const useResponsiveDimension = (responsive, config, key) => {
  const [value, setValue] = useState(() =>
    resolveResponsiveDimension(responsive, config, key)
  )

  useEffect(() => {
    if (!responsive) return

    const calc = () => {
      setValue(resolveResponsiveDimension(responsive, config, key))
    }

    const onResize = debounce(calc, 100)
    calc()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [responsive, config, key])

  return responsive ? value : config[key]
}

const useIntersectionObserver = (ref, shouldObserve) => {
  const [isVisible, setIsVisible] = useState(!shouldObserve)

  useEffect(() => {
    if (!shouldObserve || !ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, shouldObserve])

  return isVisible
}

/**
 * React Bits GradualBlur — progressive multi-layer edge backdrop-filter blur.
 * Supports parent-scoped or page-fixed (`target="page"`) scroll edge blur.
 */
function GradualBlur(props) {
  const containerRef = useRef(null)
  const innerRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const config = useMemo(() => {
    const presetConfig = props.preset && PRESETS[props.preset] ? PRESETS[props.preset] : {}
    return mergeConfigs(DEFAULT_CONFIG, presetConfig, props)
  }, [props])

  const responsiveHeight = useResponsiveDimension(config.responsive, config, 'height')
  const responsiveWidth = useResponsiveDimension(config.responsive, config, 'width')

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches)
  )

  useEffect(() => {
    if (!config.responsive) return
    const checkViewport = debounce(() => {
      setIsMobileViewport(
        window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches
      )
    }, 100)
    window.addEventListener('resize', checkViewport, { passive: true })
    return () => window.removeEventListener('resize', checkViewport)
  }, [config.responsive])

  const effectiveDivCount =
    config.responsive && isMobileViewport ? Math.min(config.divCount, 3) : config.divCount

  const isScrollAnimated = config.animated === 'scroll'
  const isPageTarget = config.target === 'page'
  const isVisible = useIntersectionObserver(
    containerRef,
    isScrollAnimated && !isPageTarget
  )

  const blurDivs = useMemo(() => {
    const divs = []
    const increment = 100 / effectiveDivCount
    const currentStrength =
      isHovered && config.hoverIntensity
        ? config.strength * config.hoverIntensity
        : config.strength
    const curveFunc = CURVE_FUNCTIONS[config.curve] || CURVE_FUNCTIONS.linear
    const direction = getGradientDirection(config.position)

    for (let i = 1; i <= effectiveDivCount; i++) {
      const progress = curveFunc(i / effectiveDivCount)
      const blurValue = config.exponential
        ? Math.pow(2, progress * 4) * 0.0625 * currentStrength
        : 0.0625 * (progress * effectiveDivCount + 1) * currentStrength

      const p1 = Math.round((increment * i - increment) * 10) / 10
      const p2 = Math.round(increment * i * 10) / 10
      const p3 = Math.round((increment * i + increment) * 10) / 10
      const p4 = Math.round((increment * i + increment * 2) * 10) / 10

      let gradient = `transparent ${p1}%, black ${p2}%`
      if (p3 <= 100) gradient += `, black ${p3}%`
      if (p4 <= 100) gradient += `, transparent ${p4}%`

      const mask = `linear-gradient(${direction}, ${gradient})`

      divs.push(
        <div
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            maskImage: mask,
            WebkitMaskImage: mask,
            backdropFilter: `blur(${blurValue.toFixed(3)}rem)`,
            WebkitBackdropFilter: `blur(${blurValue.toFixed(3)}rem)`,
            opacity: isPageTarget && isScrollAnimated ? 0 : config.opacity,
            transition:
              config.animated && config.animated !== 'scroll'
                ? `backdrop-filter ${config.duration} ${config.easing}`
                : undefined,
          }}
        />
      )
    }

    return divs
  }, [config, effectiveDivCount, isHovered, isPageTarget, isScrollAnimated])

  const containerStyle = useMemo(() => {
    const isVertical = config.position === 'top' || config.position === 'bottom'
    const isHorizontal = config.position === 'left' || config.position === 'right'

    const baseStyle = {
      position: isPageTarget ? 'fixed' : 'absolute',
      pointerEvents: config.hoverIntensity ? 'auto' : 'none',
      ...(isPageTarget && isScrollAnimated
        ? {}
        : {
            opacity: isVisible ? 1 : 0,
            transition: config.animated
              ? `opacity ${config.duration} ${config.easing}`
              : undefined,
          }),
      zIndex: config.zIndex,
      ...config.style,
    }

    if (isVertical) {
      baseStyle.height = responsiveHeight
      baseStyle.width = responsiveWidth || '100%'
      baseStyle[config.position] = 0
      baseStyle.left = 0
      baseStyle.right = 0
    } else if (isHorizontal) {
      baseStyle.width = responsiveWidth || responsiveHeight
      baseStyle.height = '100%'
      baseStyle[config.position] = 0
      baseStyle.top = 0
      baseStyle.bottom = 0
    }

    return baseStyle
  }, [config, isPageTarget, isScrollAnimated, isVisible, responsiveHeight, responsiveWidth])

  const { hoverIntensity, animated, onAnimationComplete, duration } = config

  useEffect(() => {
    if (isVisible && animated === 'scroll' && onAnimationComplete) {
      const ms = parseFloat(duration) * 1000
      if (!Number.isFinite(ms)) return
      const t = setTimeout(onAnimationComplete, ms)
      return () => clearTimeout(t)
    }
  }, [isVisible, animated, onAnimationComplete, duration])

  // Drive scroll-linked page-edge blur opacity per layer (avoiding parent opacity/isolation Backdrop Roots on mobile)
  useLayoutEffect(() => {
    if (!isPageTarget || !isScrollAnimated) return
    const el = containerRef.current
    const inner = innerRef.current
    if (!el || !inner) return

    let rafId = 0
    let maxScroll = 0
    let lastFactor = -1
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

    const measureBounds = () => {
      const viewportH =
        window.visualViewport?.height ||
        window.innerHeight ||
        document.documentElement.clientHeight
      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body?.scrollHeight || 0
      )
      maxScroll = Math.max(0, docHeight - viewportH)
    }

    const applyLayerFactor = (factor) => {
      if (Math.abs(factor - lastFactor) < 0.002) return
      lastFactor = factor
      const visible = factor > 0.001
      el.style.visibility = visible ? 'visible' : 'hidden'
      const layerOpacity = String(factor * config.opacity)
      const children = inner.children
      for (let i = 0; i < children.length; i++) {
        children[i].style.opacity = layerOpacity
      }
    }

    const updateOpacity = () => {
      rafId = 0
      const scrollY = Math.max(
        window.scrollY || 0,
        window.pageYOffset || 0,
        document.documentElement.scrollTop || 0,
        document.body?.scrollTop || 0
      )
      const remaining = Math.max(0, maxScroll - scrollY)

      if (maxScroll <= 8) {
        applyLayerFactor(0)
        return
      }

      const enterFactor = clamp01(scrollY / 48)
      const factor =
        config.position === 'bottom'
          ? enterFactor * clamp01((remaining - 24) / 140)
          : enterFactor

      applyLayerFactor(factor)
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateOpacity)
    }

    const onResize = () => {
      measureBounds()
      onScroll()
    }

    measureBounds()
    updateOpacity()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('scroll', onScroll, { passive: true, capture: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('scroll', onScroll, { passive: true })

    let resizeObs
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(onResize)
      resizeObs.observe(document.documentElement)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('scroll', onScroll, { capture: true })
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('scroll', onScroll)
      resizeObs?.disconnect()
    }
  }, [isPageTarget, isScrollAnimated, config.position, config.opacity, effectiveDivCount, blurDivs])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`gradual-blur ${isPageTarget ? 'gradual-blur-page' : 'gradual-blur-parent'} ${config.className}`.trim()}
      style={containerStyle}
      onMouseEnter={hoverIntensity ? () => setIsHovered(true) : undefined}
      onMouseLeave={hoverIntensity ? () => setIsHovered(false) : undefined}
    >
      <div
        ref={innerRef}
        className="gradual-blur-inner"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        {blurDivs}
      </div>
    </div>
  )
}

export default React.memo(GradualBlur)
