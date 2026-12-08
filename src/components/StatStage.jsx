import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { REEL_ITEMS } from '../data/works'

const VerticalReel = lazy(() => import('./VerticalReel'))

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const OUTER_CLIP = 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))'
const INNER_CLIP = 'polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 11px 100%, 0 calc(100% - 11px))'

function OdometerDigit({ targetDigit, animated, delay = 0 }) {
  const target = parseInt(targetDigit, 10)
  const targetIndex = Number.isNaN(target) ? 0 : 10 + target
  const translateY = animated ? (targetIndex / DIGITS.length) * 100 : 0

  return (
    <span className="inline-block h-[1em] leading-none overflow-hidden align-middle">
      <span
        className="flex flex-col items-center"
        style={{
          transform: `translateY(-${translateY}%)`,
          transition: `transform ${1.8 + delay}s cubic-bezier(0.16, 1, 0.3, 1)`,
        }}
      >
        {DIGITS.map((d, i) => (
          <span key={i} className="h-[1em] leading-none flex items-center justify-center">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

function OdometerValue({ value, suffix = '+', animated }) {
  const digits = String(value).split('')
  return (
    <div className="font-heading text-5xl sm:text-6xl font-bold tracking-tight inline-flex items-center leading-none text-white group-hover:text-white transition-colors duration-300">
      {digits.map((digit, idx) => (
        <OdometerDigit
          key={idx}
          targetDigit={digit}
          animated={animated}
          delay={idx * 0.12}
        />
      ))}
      {suffix && (
        <span className="text-[#9DF133] group-hover:text-[#9DF133] transition-colors duration-300 ml-0.5">
          {suffix}
        </span>
      )}
    </div>
  )
}

function BentoTile({ code, label, footerLeft, footerRight, children }) {
  return (
    <div
      data-sfx="true"
      className="relative p-[1.5px] transition-all duration-300 group hover:-translate-y-1.5 cursor-pointer select-none"
      style={{ clipPath: OUTER_CLIP }}
    >
      <div
        className="absolute inset-0 transition-colors duration-300 bg-white/15 group-hover:bg-[#9DF133] group-hover:shadow-[0_0_20px_rgba(157,241,51,0.4)]"
        style={{ clipPath: OUTER_CLIP }}
      />
      <div
        className="relative h-full min-h-[220px] p-6 flex flex-col justify-between transition-all duration-300 bg-transparent group-hover:bg-[#0B0B12] text-white"
        style={{ clipPath: INNER_CLIP }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/60 group-hover:text-[#9DF133] transition-colors duration-300">
            {code}
          </span>
          <span className="font-heading text-xs font-bold uppercase tracking-widest text-white/85 group-hover:text-[#9df133] transition-colors duration-300">
            {label}
          </span>
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 transition-all duration-300 opacity-30 group-hover:opacity-100 bg-white/60 group-hover:bg-[#9DF133] group-hover:shadow-[0_0_8px_#9DF133]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
          />
        </div>

        <div className="my-2">{children}</div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-white/60 transition-colors duration-300">
          <span>{footerLeft}</span>
          {footerRight}
        </div>
      </div>
    </div>
  )
}

function TechIconBody({ alt, defaultSrc, hoverSrc }) {
  return (
    <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
      <img
        alt={alt}
        src={defaultSrc}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-contain brightness-0 invert opacity-80 transition-opacity duration-200 group-hover:opacity-0"
      />
      <img
        alt=""
        aria-hidden="true"
        src={hoverSrc}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-contain transition-all duration-200 opacity-0 group-hover:opacity-100 group-hover:scale-105 filter drop-shadow-[0_0_12px_rgba(157,241,51,0.6)]"
      />
    </div>
  )
}

export default function StatStage({ onNavigate }) {
  const stageRef = useRef(null)
  const workRef = useRef(null)
  const reelRef = useRef(null)
  const [animated, setAnimated] = useState(false)
  const [shouldLoadReel, setShouldLoadReel] = useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#work'
  )

  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimated(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Defer loading Three.js + VerticalReel bundle until the showcase nears the viewport
  useEffect(() => {
    if (shouldLoadReel) return
    const workEl = workRef.current
    if (!workEl || typeof IntersectionObserver === 'undefined') {
      setShouldLoadReel(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadReel(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' }
    )

    observer.observe(workEl)
    return () => observer.disconnect()
  }, [shouldLoadReel])

  const handleSelect = (selected) => {
    const item = typeof selected === 'number' ? REEL_ITEMS[selected] : selected
    if (!item) return
    if (item.href && item.href.startsWith('http')) {
      window.open(item.href, '_blank', 'noopener,noreferrer')
    } else if (item.href && item.href.startsWith('#')) {
      const el = document.querySelector(item.href)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section
      ref={stageRef}
      className="stat-stage relative w-full overflow-hidden"
      data-transition="idle"
    >
      <div className="relative z-10 w-full min-h-[90vh] py-16 sm:py-24 flex flex-col justify-center">
        {/* Section Header */}
        <div className="w-full max-w-[1400px] mx-auto mb-8 sm:mb-10 px-4 sm:px-8 text-left">
          <div className="border-b border-white/15 pb-6 text-left">
            <h2 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-[var(--bg-heading-ink,#dce6ed)] transition-colors duration-500 leading-none text-left">
              Playground of Code
            </h2>
          </div>
        </div>

        {/* Section Subhead: Telemetry & Tech Grid */}
        <div className="w-full max-w-[1400px] mx-auto mb-6 px-4 sm:px-8 flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-[#9DF133] font-bold">
            CORE CAPABILITIES & TECH STACK
          </span>
        </div>

        {/* Bento Grid of Tool & Stat Boxes */}
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <BentoTile
              code="[METRIC // 01]"
              label="PROJECTS"
              footerLeft="Shipped Web & Apps"
              footerRight={<span className="text-[#9DF133] tracking-widest">■■■</span>}
            >
              <OdometerValue value={5} suffix="+" animated={animated} />
            </BentoTile>

            <BentoTile
              code="[SYS // 01]"
              label="VS CODE"
              footerLeft="Development & Tooling"
              footerRight={<span className="text-[#9DF133] font-semibold">● ACTIVE</span>}
            >
              <TechIconBody
                alt="VS Code"
                defaultSrc="/svg/vscode-default.svg"
                hoverSrc="/svg/vscode-hover.svg"
              />
            </BentoTile>

            <BentoTile
              code="[SYS // 02]"
              label="C++"
              footerLeft="Systems & Performance"
              footerRight={<span className="text-[#9DF133] font-semibold">● ACTIVE</span>}
            >
              <TechIconBody
                alt="C++"
                defaultSrc="/svg/cpp-default.svg"
                hoverSrc="/svg/cpp-hover.svg"
              />
            </BentoTile>

            <BentoTile
              code="[METRIC // 02]"
              label="TECHSTACK"
              footerLeft="Core Frameworks & Tools"
              footerRight={<span className="text-[#9DF133] tracking-widest">■■■</span>}
            >
              <OdometerValue value={10} suffix="+" animated={animated} />
            </BentoTile>

            <BentoTile
              code="[SYS // 03]"
              label="MONGODB"
              footerLeft="Database & Data Modeling"
              footerRight={<span className="text-[#9DF133] font-semibold">● ACTIVE</span>}
            >
              <TechIconBody
                alt="MongoDB"
                defaultSrc="/svg/mongodb-default.svg"
                hoverSrc="/svg/mongodb-hover.svg"
              />
            </BentoTile>

            <BentoTile
              code="[LAB // CORE]"
              label="PLAYGROUND"
              footerLeft="REACT • GSAP • THREE"
              footerRight={<span className="text-[#9DF133] font-semibold">ACTIVE</span>}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#9DF133] shadow-[0_0_8px_#9DF133] transition-colors duration-300 animate-pulse" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9DF133] transition-colors duration-300">
                  SYSTEM ONLINE
                </span>
              </div>
              <h3 className="font-heading text-2xl font-bold uppercase tracking-tight text-white transition-colors duration-300 leading-tight">
                Creative Technologist
              </h3>
              <p className="font-sans text-xs text-white/70 transition-colors duration-300 mt-1 line-clamp-2">
                High-performance interfaces, fluid kinetic interactions, and modern design systems.
              </p>
            </BentoTile>

            <BentoTile
              code="[SYS // 04]"
              label="GITHUB"
              footerLeft="Version Control & Collaboration"
              footerRight={<span className="text-[#9DF133] font-semibold">● ACTIVE</span>}
            >
              <TechIconBody
                alt="GitHub"
                defaultSrc="/svg/github-default.svg"
                hoverSrc="/svg/github-hover.svg"
              />
            </BentoTile>

            <BentoTile
              code="[METRIC // 03]"
              label="Experience"
              footerLeft="Collaborations & Brands"
              footerRight={<span className="text-[#9DF133] tracking-widest">■■■</span>}
            >
              <OdometerValue value={3} suffix="+" animated={animated} />
            </BentoTile>
          </div>
        </div>

        {/* 3D Ring Work Showcase (Positioned below Core Capabilities & Tech Stack) */}
        <div id="work" ref={workRef} className="w-full max-w-[1400px] mx-auto mt-16 sm:mt-24 px-4 sm:px-8">
          <div className="border-b border-white/15 pb-4 mb-6 flex items-end justify-between gap-4">
            {/* Selected Works Heading (Left-aligned) */}
            <div className="text-left flex flex-col items-start">
              <h3 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[var(--bg-heading-ink,#dce6ed)] transition-colors duration-500 leading-none text-left">
                Selected Works
              </h3>
            </div>

            {/* Archive Link to Works Page (Right-aligned) */}
            <div>
              <a
                href="/works"
                onClick={(e) => {
                  e.preventDefault()
                  if (onNavigate) {
                    onNavigate('/works')
                  } else {
                    window.location.href = '/works'
                  }
                }}
                className="h-9 px-4 rounded-lg bg-transparent text-[#9DF133] hover:bg-[#9DF133] hover:text-[#070210] border border-[#9DF133]/40 font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 select-none cursor-pointer"
                data-sfx="true"
              >
                <span>Archive</span>
                <span className="text-[10px]">↗</span>
              </a>
            </div>
          </div>

          {/* 3D Vertical Reel Showcase Container with Playground Tile Styling */}
          <div
            className="relative p-[1.5px] rounded-2xl overflow-hidden"
            style={{
              clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))',
            }}
          >
            <div
              className="absolute inset-0 bg-white/15"
              style={{
                clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))',
              }}
            />
            <div
              className="relative w-full h-[520px] sm:h-[600px] lg:h-[700px] bg-transparent overflow-hidden"
              style={{
                clipPath: 'polygon(0 0, calc(100% - 15px) 0, 100% 15px, 100% 100%, 15px 100%, 0 calc(100% - 15px))',
              }}
            >
              {shouldLoadReel ? (
                <Suspense fallback={<div className="w-full h-full" />}>
                  <VerticalReel
                    ref={reelRef}
                    preset="ring"
                    size={0.58}
                    aspect={1.5}
                    items={REEL_ITEMS}
                    onSelect={handleSelect}
                    className="w-full h-full"
                  />
                </Suspense>
              ) : (
                <div className="w-full h-full" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
