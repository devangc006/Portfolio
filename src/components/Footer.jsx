import React, { useRef, useState, useEffect, useId } from 'react'
import GeometricWordmark from './GeometricWordmark'

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)

// Scramble characters
const SCRAMBLE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>'
const scrambleText = (text, progress, seed) => {
  const chars = Array.from(text)
  const revealCount = Math.floor(clamp(progress, 0, 1) * chars.length)
  return chars
    .map((c, i) => {
      if (i < revealCount || !/[a-z0-9]/i.test(c)) return c
      const rand = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1
      return SCRAMBLE_CHARS[Math.floor(rand * SCRAMBLE_CHARS.length)]
    })
    .join('')
}

const isEmailValid = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((e || '').trim())

// External Link Props
const extProps = (href) => (href && /^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})

// Arrow & Check SVG Components
const ArrowIconSvg = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true" className="w-[0.8em] h-[0.8em] shrink-0">
    <path d="M1 6h9.2M6.4 2.2 10.2 6l-3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
  </svg>
)

const CheckIconSvg = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true" className="w-3 h-3 shrink-0">
    <path d="M1.5 6.4 4.6 9.4 10.6 2.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
)

// ScrambleLink Component
function ScrambleLink({ link, still, onFollow, style }) {
  const spanRef = useRef(null)
  const rafRef = useRef(0)
  const label = link.label

  const handlePointerEnter = () => {
    const el = spanRef.current
    if (still || !el) return
    cancelAnimationFrame(rafRef.current)
    const startTime = performance.now()
    const seed = Math.random() * 100
    let stepCount = 0

    const step = (now) => {
      const elapsed = (now - startTime) / 420
      if (elapsed >= 1) {
        el.textContent = label
        return
      }
      if (stepCount++ % 2 === 0) {
        el.textContent = scrambleText(label, elapsed, seed + Math.floor(stepCount / 2))
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  return (
    <li className="sgf-fade" style={style}>
      <a
        className="sgf-link"
        href={link.href || '#'}
        aria-label={label}
        onPointerEnter={handlePointerEnter}
        onFocus={handlePointerEnter}
        onClick={(e) => onFollow(e, link)}
        {...extProps(link.href)}
      >
        <span ref={spanRef} aria-hidden="true">
          {label}
        </span>
        <ArrowIconSvg />
      </a>
    </li>
  )
}

// Scoped Component Styles
const FOOTER_CSS = `
.sgf {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  color: var(--sgf-ink, #f5f0eb);
  background: var(--sgf-bg, transparent);
  font-family: var(--font-rajdhani, 'Rajdhani', sans-serif);
  font-size: clamp(12px, 1.15cqw, 15px);
  line-height: 1.25;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  -webkit-font-smoothing: antialiased;
}
.sgf ::selection {
  background: #9df133;
  color: #070210;
}
:where(.sgf) a {
  color: inherit;
  text-decoration: none;
}
:where(.sgf) button {
  font: inherit;
  color: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
}
:where(.sgf) ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
:where(.sgf) p {
  margin: 0;
}
.sgf svg {
  max-width: none;
}
.sgf-top {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.2fr);
  column-gap: 28px;
  row-gap: 36px;
  padding: clamp(56px, 9cqw, 110px) clamp(20px, 3.5cqw, 48px) 0;
}
.sgf-fade {
  transition: opacity 0.8s ease var(--sgf-d, 0ms), translate 0.8s cubic-bezier(0.2, 0.7, 0.1, 1) var(--sgf-d, 0ms);
}
.sgf[data-in='false'] .sgf-fade {
  opacity: 0;
  translate: 0 10px;
}
.sgf-form {
  max-width: 320px;
}
.sgf-lede {
  max-width: 280px;
  font-weight: 700;
  letter-spacing: 0.05em;
  font-size: 1.1em;
}
.sgf-field {
  position: relative;
  display: flex;
  align-items: center;
  margin-top: clamp(16px, 2cqw, 24px);
  padding: 6px 0 7px;
  border-bottom: 2px solid var(--sgf-ink, #070210);
}
.sgf-field::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  background: #9df133;
  transform: scaleX(0);
  transform-origin: 0 50%;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sgf-field:focus-within::after {
  transform: scaleX(1);
}
.sgf-field[data-state='error'] {
  animation: sgf-shake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97);
}
@keyframes sgf-shake {
  20%, 60% { translate: -5px 0; }
  40%, 80% { translate: 5px 0; }
}
.sgf-input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-weight: 600;
  letter-spacing: inherit;
  text-transform: uppercase;
  color: inherit;
  background: transparent;
  border: 0;
  outline: none;
  padding: 0;
  margin: 0;
  border-radius: 0;
  -webkit-appearance: none;
  appearance: none;
}
.sgf-input::placeholder {
  color: var(--sgf-ink, #070210);
  opacity: 0.55;
  transition: opacity 0.25s;
}
.sgf-input:focus::placeholder {
  opacity: 0.25;
}
.sgf-go {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 24px;
  margin-right: -4px;
}
.sgf-go svg {
  width: 14px;
  height: 14px;
  transition: translate 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sgf-go:hover svg,
.sgf-go:focus-visible svg {
  translate: 4px 0;
}
.sgf-go:focus-visible {
  outline: 1px dashed var(--sgf-ink, #070210);
  outline-offset: 2px;
}
.sgf-spin {
  display: inline-block;
  width: 1ch;
  text-align: center;
}
.sgf-done {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sgf-done svg {
  width: 14px;
  height: 14px;
  flex: none;
}
.sgf-done button {
  margin-left: auto;
  opacity: 0.6;
  transition: opacity 0.2s;
}
.sgf-done button:hover,
.sgf-done button:focus-visible {
  opacity: 1;
  outline: none;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.sgf-msg {
  min-height: 1.2em;
  margin-top: 8px;
  font-size: 0.86em;
  opacity: 0.85;
}
.sgf-list-title {
  font-size: 0.85em;
  font-weight: 700;
  letter-spacing: 0.1em;
  opacity: 0.55;
  margin-bottom: 8px;
}
.sgf-list {
  display: flex;
  flex-direction: column;
  gap: clamp(6px, 0.7cqw, 10px);
}
.sgf-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.65em;
  white-space: nowrap;
  padding: 2px 0;
  font-weight: 600;
  font-size: 1.05em;
}
.sgf-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 1.6em;
  bottom: -2px;
  height: 1.5px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: 100% 50%;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sgf-link:hover::after,
.sgf-link:focus-visible::after {
  transform: scaleX(1);
  transform-origin: 0 50%;
}
.sgf-link svg {
  transition: translate 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sgf-link:hover svg,
.sgf-link:focus-visible svg {
  translate: 5px 0;
}
.sgf-link:focus-visible {
  outline: none;
}
.sgf-copy {
  white-space: pre-line;
  line-height: 1.5;
  font-weight: 600;
  opacity: 0.8;
}
.sgf-mark {
  padding: clamp(36px, 4.6cqw, 64px) clamp(16px, 2.6cqw, 40px) clamp(14px, 2.1cqw, 28px);
}

@container (max-width: 820px) {
  .sgf-top {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .sgf-top > :first-child {
    grid-column: 1 / -1;
  }
  .sgf-copy {
    order: 4;
  }
  .sgf-form {
    max-width: 100%;
  }
}
@container (max-width: 480px) {
  .sgf-top {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .sgf .sgf-fade,
  .sgf .sgf-link svg,
  .sgf .sgf-link::after,
  .sgf .sgf-field::after,
  .sgf .sgf-go svg {
    transition: none !important;
  }
  .sgf .sgf-field {
    animation: none !important;
  }
  .sgf[data-in='false'] .sgf-fade {
    opacity: 1;
    translate: none;
  }
}
`

export default function Footer({ onNavigate, bgVariant = 'moody' }) {
  const background = 'transparent'
  const ink = '#f5f0eb'

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  const footerRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = () => setReducedMotion(mq.matches)
    onMq()
    mq.addEventListener('change', onMq)
    return () => mq.removeEventListener('change', onMq)
  }, [])

  const still = reducedMotion
  const [inView, setInView] = useState(false)

  // Intersection observer for entrance transition
  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true)
      },
      { threshold: 0.01, rootMargin: '50px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Links Data
  const portfolioLinks = [
    { label: 'Live Demos', href: '/works' },
    { label: 'GitHub', href: 'https://github.com/devangc006' },
  ]

  const socialLinks = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/devang-c-1b8975364' },
    { label: 'Shoot a message', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=devangc006@gmail.com' },
    { label: 'Download CV', href: '/cv/DevangC_CV.pdf' },
  ]

  const handleLinkClick = (e, link) => {
    if (link?.href && link.href.startsWith('/') && !link.href.endsWith('.pdf')) {
      if (onNavigate) {
        e.preventDefault()
        if ((window.location.pathname.replace(/\/+$/, '') || '/') === link.href) {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          onNavigate(link.href)
        }
      }
      return
    }

    if (link?.href && link.href.startsWith('#')) {
      e.preventDefault()
      if (link.href === '#' || link.href === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        const target = document.querySelector(link.href)
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
  }

  // Newsletter Form Logic
  const [email, setEmail] = useState('')
  const [formState, setFormState] = useState('idle')
  const [errorTick, setErrorTick] = useState(0)
  const [spinTick, setSpinTick] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (errorTick && formState === 'error') {
      inputRef.current?.focus()
    }
  }, [errorTick, formState])

  useEffect(() => {
    if (formState !== 'sending' || still) return
    const interval = window.setInterval(() => setSpinTick((p) => p + 1), 90)
    return () => window.clearInterval(interval)
  }, [formState, still])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formState === 'sending') return
    if (!isEmailValid(email)) {
      setFormState('error')
      setErrorTick((p) => p + 1)
      return
    }
    setFormState('sending')
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setFormState('done')
    } catch {
      setFormState('failed')
      setErrorTick((p) => p + 1)
    }
  }

  const handleReset = () => {
    setEmail('')
    setFormState('idle')
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const formMsg =
    formState === 'error'
      ? "That doesn't look like an email address"
      : formState === 'failed'
      ? "Couldn't send. Please try again"
      : formState === 'sending'
      ? 'Connecting...'
      : ''

  let delayCounter = 0
  const getDelay = () => ({ '--sgf-d': `${(delayCounter += 60)}ms` })

  const cssVars = {
    '--sgf-bg': background,
    '--sgf-top': background,
    '--sgf-ink': ink,
  }

  return (
    <div className="footer-dock">
      <footer
        ref={footerRef}
        className="site-footer sgf relative w-full"
        style={{ ...cssVars, padding: 0 }}
        data-in={inView || still ? 'true' : 'false'}
      >
        <style>{FOOTER_CSS}</style>

        {/* Top Header Row with Newsletter, Links & Metadata */}
        <div className="sgf-top">
          {/* Newsletter / Direct Inquiry Form */}
          <form className="sgf-form sgf-fade" style={getDelay()} onSubmit={handleSubmit} noValidate>
            <label htmlFor={`sgf-email-${rawId}`} className="sgf-lede block font-heading">
              WHAT IF we actually built it?
            </label>
            <div className="sgf-field" data-state={formState}>
              {formState === 'done' ? (
                <div className="sgf-done" role="status">
                  <CheckIconSvg />
                  <span>Message Dispatched</span>
                  <button type="button" onClick={handleReset}>
                    Reset
                  </button>
                </div>
              ) : (
                <>
                  <input
                    ref={inputRef}
                    id={`sgf-email-${rawId}`}
                    className="sgf-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    placeholder="Enter your email"
                    value={email}
                    aria-invalid={formState === 'error' || undefined}
                    aria-describedby={`sgf-msg-${rawId}`}
                    disabled={formState === 'sending'}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (formState === 'error' || formState === 'failed') setFormState('idle')
                    }}
                  />
                  <button className="sgf-go" type="submit" aria-label="Submit inquiry" disabled={formState === 'sending'}>
                    {formState === 'sending' ? (
                      <span className="sgf-spin" aria-hidden="true">
                        {still ? '…' : '|/-\\'[spinTick % 4]}
                      </span>
                    ) : (
                      <ArrowIconSvg />
                    )}
                  </button>
                </>
              )}
            </div>
            <p id={`sgf-msg-${rawId}`} className="sgf-msg font-mono" aria-live="polite">
              {formMsg}
            </p>
          </form>

          {/* Column 1: Portfolio & Photography Links */}
          <nav aria-label="Portfolio & Work">
            <p className="sgf-list-title font-heading">PORTFOLIO / WORK</p>
            <ul className="sgf-list">
              {portfolioLinks.map((link) => (
                <ScrambleLink key={link.label} link={link} still={still} onFollow={handleLinkClick} style={getDelay()} />
              ))}
            </ul>
          </nav>

          {/* Column 2: Social & Contact Links */}
          <nav aria-label="Social & Direct Contacts">
            <p className="sgf-list-title font-heading">CONNECT & RESUME</p>
            <ul className="sgf-list">
              {socialLinks.map((link) => (
                <ScrambleLink key={link.label} link={link} still={still} onFollow={handleLinkClick} style={getDelay()} />
              ))}
            </ul>
          </nav>

          {/* Column 3: Copyright & Coordinates */}
          <div className="sgf-copy sgf-fade font-mono" style={getDelay()}>
            <p className="font-heading font-bold text-base text-[var(--sgf-ink,#f5f0eb)]">DEVANG C</p>
            <p className="text-xs opacity-75 mt-1">Creative Technologist & UI Engineer</p>
            <p className="text-xs opacity-60 mt-3">
              9°55'52.3"N • 76°16'02.3"E
              <br />
              Kochi, Kerala, India
            </p>
            <p className="text-xs opacity-60 mt-2">© {new Date().getFullYear()} All Rights Reserved.</p>
          </div>
        </div>

        {/* Edge-to-Edge Geometric SVG Wordmark with Camera-Shutter Glyph */}
        <GeometricWordmark
          brand="DEVANG"
          shutterAt={2}
          bgVariant={bgVariant}
          as="p"
          inView={inView}
          pointerTargetRef={footerRef}
          className="sgf-mark"
        />
      </footer>
    </div>
  )
}
