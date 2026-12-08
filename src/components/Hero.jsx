import React from 'react'
import StrokeText from './StrokeText'
import Shuffle from './Shuffle'

const HERO_THEME = {
  moody: {
    strokeColor: '#dce6ed',
    fillColor: '#dce6ed',
    accentColor: '#64e8ff',
    dropShadow: 'drop-shadow(0 4px 24px rgba(2, 6, 12, 0.35))',
    textShadow: '0 4px 24px rgba(2, 6, 12, 0.35)',
  },
  autumn: {
    strokeColor: '#ffeed6',
    fillColor: '#ffeed6',
    accentColor: '#ee6b24',
    dropShadow: 'drop-shadow(0 4px 24px rgba(42, 7, 20, 0.24))',
    textShadow: '0 4px 24px rgba(42, 7, 20, 0.24)',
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
      className="home-hero relative w-full min-h-[100dvh] bg-transparent overflow-hidden flex flex-col justify-between pt-[5.5rem] sm:pt-24"
      style={{ '--hero-accent': palette.accentColor }}
    >
      {/* Subtle mobile readability scrim so bright mesh highlights never wash out foreground text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 sm:hidden bg-gradient-to-b from-black/25 via-black/10 to-black/45"
      />

      {/* Top flexible spacer: compact on mobile so hero content sits in upper-middle focus, balanced on desktop */}
      <div className="flex-[0.35] sm:flex-1" aria-hidden="true" />

      {/* Middle Row: Hero Title (left) & Degree Label (middle-right) */}
      <div className="relative z-10 w-full px-5 sm:px-[clamp(16px,2.6vw,40px)] flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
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
            className="hero-degree-label font-heading text-lg sm:text-xl md:text-2xl lg:text-[1.75rem] uppercase tracking-[0.14em] sm:tracking-[0.12em] leading-[1.2] sm:leading-[1.15] text-white text-left"
            style={{ textShadow: palette.textShadow }}
          >
            <span className="block font-semibold">Computer Science</span>
            <span className="block mt-0.5 sm:mt-0 font-medium text-white/85">
              Undergraduate
            </span>
          </p>
        </div>
      </div>

      {/* Lower Area: Shuffle statement centered between title and bottom pillars */}
      <div className="relative z-10 flex-1 w-full px-5 sm:px-[clamp(16px,2.6vw,40px)] flex flex-col justify-between pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8">
        <div className="my-auto py-4 sm:py-3 max-w-[22ch] sm:max-w-none">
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
            className="hero-shuffle font-heading text-[1.375rem] sm:text-2xl md:text-3xl font-semibold tracking-[0.11em] sm:tracking-[0.14em]"
            style={{ textShadow: palette.textShadow }}
          />
        </div>

        <ul className="w-full border-t border-white/15 pt-4 flex flex-wrap items-center gap-2 sm:border-t-0 sm:pt-0 sm:flex-row sm:flex-nowrap sm:justify-between font-mono text-[11px] sm:text-xs tracking-[0.1em] sm:tracking-[0.14em] uppercase text-white">
          {HERO_PILLARS.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-2 rounded-sm border border-white/15 bg-[#02060c]/55 px-3 py-2 sm:border-0 sm:bg-transparent sm:p-0"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 sm:hidden"
                style={{ backgroundColor: palette.accentColor }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
