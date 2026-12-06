import React from 'react'
import StrokeText from './StrokeText'
import Shuffle from './Shuffle'

const HERO_THEME = {
  moody: {
    strokeColor: '#dce6ed',
    fillColor: '#dce6ed',
    accentColor: '#64e8ff',
    dropShadow: 'drop-shadow(0 4px 24px rgba(2, 6, 12, 0.35))',
  },
  autumn: {
    strokeColor: '#ffeed6',
    fillColor: '#ffeed6',
    accentColor: '#ee6b24',
    dropShadow: 'drop-shadow(0 4px 24px rgba(42, 7, 20, 0.24))',
  },
}

const HERO_PILLARS = [
  'CUDA & GPU Computing',
  'Systems Programming',
  'Cybersecurity',
]

export default function Hero({ bgVariant = 'moody' }) {
  const palette = HERO_THEME[bgVariant] || HERO_THEME.moody

  return (
    <section
      id="hero"
      className="home-hero relative w-full min-h-screen bg-transparent overflow-hidden flex flex-col justify-between pt-20 sm:pt-24"
    >
      {/* Top flexible spacer to keep the title row centered vertically */}
      <div className="flex-1" aria-hidden="true" />

      {/* Middle Row: Hero Title (left) & Degree Label (middle-right) */}
      <div className="relative z-10 w-full px-[clamp(16px,2.6vw,40px)] flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
        <StrokeText
          text="DEVANG"
          as="h1"
          strokeWidth={1.6}
          strokeColor={palette.strokeColor}
          fillColor={palette.fillColor}
          dropShadow={palette.dropShadow}
          strokeStyle="solid"
          className="w-full sm:w-[60vw] md:w-[58vw] lg:w-[56vw] max-w-[960px] shrink-0"
        />

        <div className="sm:flex-1 flex items-center sm:justify-center">
          <p
            className="font-heading text-lg sm:text-xl md:text-2xl lg:text-[1.75rem] uppercase tracking-[0.12em] leading-[1.15] text-white text-left"
            style={{ filter: palette.dropShadow }}
          >
            <span className="block font-semibold">Computer Science</span>
            <span className="block font-medium text-white/85">Undergraduate</span>
          </p>
        </div>
      </div>

      {/* Lower Area: Shuffle statement centered between title and bottom pillars */}
      <div className="relative z-10 flex-1 w-full px-[clamp(16px,2.6vw,40px)] flex flex-col justify-between pt-6 pb-6 sm:pb-8">
        <div className="my-auto py-3">
          <Shuffle
            text="CURIOUS BY DEFAULT. BUILT TO EXPLORE."
            tag="p"
            textAlign="left"
            effect="slide"
            shuffleDirection="down"
            duration={0.9}
            animationMode="random"
            shuffleTimes={5}
            ease="expo.out"
            stagger={0.03}
            threshold={0.1}
            rootMargin="0px"
            triggerOnce={true}
            triggerOnHover={true}
            hoverRadius={120}
            motionBlur
            respectReducedMotion={true}
            maxDelay={0.45}
            scrambleCharset="ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            color={palette.fillColor}
            accentColor={palette.accentColor}
            className="font-heading text-lg sm:text-2xl md:text-3xl font-semibold tracking-[0.14em]"
            style={{ filter: palette.dropShadow }}
          />
        </div>

        <ul className="w-full flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] sm:text-xs tracking-[0.14em] uppercase text-white">
          {HERO_PILLARS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
