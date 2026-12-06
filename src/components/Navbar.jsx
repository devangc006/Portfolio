import React, { useEffect, useRef, useCallback } from 'react'
import gsap from 'gsap'
import { useMenu } from '../context/MenuContext'
import { BACKGROUND_VARIANTS } from './DarkMoodyBackground'

const NAV_ITEMS = [
  { id: '2', eyebrow: '01', label: 'About', href: '#hero' },
  { id: '3', eyebrow: '02', label: 'Work', href: '/works' },
]

export default function Navbar({ onNavigate, bgVariant = 'moody', onToggleBg }) {
  const containerRef = useRef(null)
  const { isOpen, toggle, close } = useMenu()
  const isFirstRender = useRef(true)

  // ESC key handler
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) {
        close()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, close])

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // GSAP Entrance / Exit Timeline for Kinetic Gate
  useEffect(() => {
    if (!containerRef.current) return

    // Avoid initial close animation on mount
    if (isFirstRender.current) {
      isFirstRender.current = false
      if (!isOpen) return
    }

    const ctx = gsap.context(() => {
      const navOverlay = containerRef.current.querySelector('.nav-overlay-wrapper')
      const menuContent = containerRef.current.querySelector('.menu-content')
      const overlay = containerRef.current.querySelector('.overlay')
      const backdropLayers = containerRef.current.querySelectorAll('.backdrop-layer')
      const navLinks = containerRef.current.querySelectorAll('.nav-link')
      const fadeItems = containerRef.current.querySelectorAll('[data-menu-fade]')
      const closeBtn = containerRef.current.querySelector('.nav-close-btn')
      const btnTexts = closeBtn?.querySelectorAll('p')

      const tl = gsap.timeline()

      const isMobile = window.innerWidth < 768

      if (isOpen) {
        navOverlay?.setAttribute('data-nav', 'open')
        tl.set(navOverlay, { display: 'block' })
          .set(menuContent, { xPercent: 0 }, '<')
          .set(navLinks, { yPercent: isMobile ? 80 : 120, rotate: 0, opacity: 0 }, '<')
          .fromTo(btnTexts, { yPercent: 0 }, { yPercent: -100, stagger: 0.1, duration: 0.4, ease: 'power2.inOut' })
          .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, '<')
          .fromTo(
            backdropLayers,
            { xPercent: 101 },
            { xPercent: 0, stagger: 0.12, duration: 0.55, ease: 'power3.out' },
            '<'
          )
          .fromTo(
            navLinks,
            { yPercent: isMobile ? 80 : 120, rotate: isMobile ? 0 : 6, opacity: 0 },
            {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.5,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '<+=0.35'
          )

        if (fadeItems.length) {
          tl.set(fadeItems, { autoAlpha: 0, yPercent: 30 }, '<')
            .fromTo(
              fadeItems,
              { autoAlpha: 0, yPercent: 30 },
              { autoAlpha: 1, yPercent: 0, stagger: 0.04, duration: 0.4, clearProps: 'all', ease: 'power2.out' },
              '<+=0.15'
            )
        }
      } else {
        navOverlay?.setAttribute('data-nav', 'closed')
        tl.to(overlay, { autoAlpha: 0, duration: 0.25 })
          .to(menuContent, { xPercent: 110, duration: 0.35, ease: 'power3.in' }, '<')
          .to(btnTexts, { yPercent: 0, duration: 0.3, ease: 'power2.inOut' }, '<')
          .set(navOverlay, { display: 'none' })
          .set(navLinks, { opacity: 0, yPercent: 80, rotate: 0 })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [isOpen])

  // Kinetic SVG Background Shapes on Link Hover
  useEffect(() => {
    if (!containerRef.current) return
    // Do not attach hover shapes on touch/mobile devices to avoid sticky states
    if (window.matchMedia('(hover: none)').matches || window.innerWidth < 768) return

    const cleanups = []
    const ctx = gsap.context(() => {
      const items = containerRef.current.querySelectorAll('.menu-list-item[data-shape]')
      const shapesContainer = containerRef.current.querySelector('.ambient-background-shapes')
      if (!shapesContainer) return

      items.forEach((item) => {
        const shapeId = item.getAttribute('data-shape')
        const shape = shapesContainer.querySelector(`.bg-shape-${shapeId}`)
        if (!shape) return

        const elements = shape.querySelectorAll('.shape-element')

        const onEnter = () => {
          shapesContainer.querySelectorAll('.bg-shape').forEach((s) => s.classList.remove('active'))
          shape.classList.add('active')
          gsap.fromTo(
            elements,
            { scale: 0.6, opacity: 0, rotation: -12 },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.6,
              stagger: 0.07,
              ease: 'back.out(1.8)',
              overwrite: 'auto',
            }
          )
        }

        const onLeave = () => {
          gsap.to(elements, {
            scale: 0.85,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => shape.classList.remove('active'),
            overwrite: 'auto',
          })
        }

        item.addEventListener('mouseenter', onEnter)
        item.addEventListener('mouseleave', onLeave)
        cleanups.push(() => {
          item.removeEventListener('mouseenter', onEnter)
          item.removeEventListener('mouseleave', onLeave)
        })
      })
    }, containerRef)

    return () => {
      ctx.revert()
      cleanups.forEach((fn) => fn())
    }
  }, [])

  const handleLinkClick = useCallback((e, href) => {
    close()
    if (href.startsWith('/')) {
      e.preventDefault()
      onNavigate?.(href)
    } else if (href.startsWith('#')) {
      e.preventDefault()
      // If currently on a subpage like /works, navigate to home first then scroll to target
      if (window.location.pathname !== '/' && window.location.pathname !== '') {
        onNavigate?.('/')
        setTimeout(() => {
          if (href === '#' || href === '#top' || href === '#hero' || href === '#about') {
            const heroEl = document.getElementById('hero') || document.querySelector('.home-hero')
            if (heroEl) {
              heroEl.scrollIntoView({ behavior: 'smooth' })
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          } else {
            const target = document.querySelector(href)
            if (target) {
              target.scrollIntoView({ behavior: 'smooth' })
            }
          }
        }, 120)
        return
      }

      setTimeout(() => {
        if (href === '#' || href === '#top' || href === '#hero' || href === '#about') {
          const heroEl = document.getElementById('hero') || document.querySelector('.home-hero')
          if (heroEl) {
            heroEl.scrollIntoView({ behavior: 'smooth' })
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
        } else {
          const target = document.querySelector(href)
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' })
          }
        }
      }, 50)
    }
  }, [close, onNavigate])

  const currentBg =
    BACKGROUND_VARIANTS[bgVariant] || BACKGROUND_VARIANTS.moody

  return (
    <div ref={containerRef}>
      {/* 1. Kinetic Top Navigation Bar */}
      <div className="site-header-wrapper" data-tone="dark">
        <header className="header">
          <div className="nav-container">
            <nav className="nav-row">
              {/* Brand Logo */}
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                aria-label="DEVANG C"
                className="nav-logo-row"
              >
                <svg
                  width="20"
                  height="17"
                  viewBox="0 0 26 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="shrink-0 transition-transform duration-300 group-hover:scale-105"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M 2 2 H 11.5 C 15.8 2 18.5 5.2 18.5 11 C 18.5 16.8 15.8 20 11.5 20 H 2 V 2 Z M 5.2 5.2 V 16.8 H 11 C 13.5 16.8 15.2 14.5 15.2 11 C 15.2 7.5 13.5 5.2 11 5.2 H 5.2 Z"
                    fill="var(--color-primary)"
                  />
                  <path
                    d="M 9.5 7.5 L 10.4 10.1 L 13 11 L 10.4 11.9 L 9.5 14.5 L 8.6 11.9 L 6 11 L 8.6 10.1 Z"
                    fill="var(--color-primary)"
                  />
                  <path
                    d="M 24 2 H 17.5 L 14.8 5.2 H 21.2 C 21.8 5.2 22.2 5.6 22.2 6.2 V 7.2 L 24 7.2 V 2 Z M 16.2 5.2 C 12.8 6 10.8 8.2 10.8 11 C 10.8 13.8 12.8 16 16.2 16.8 L 15.2 20 C 10.5 19 7.8 15.5 7.8 11 C 7.8 6.5 10.5 3 15.2 2 L 16.2 5.2 Z M 24 20 H 17.5 L 14.8 16.8 H 21.2 C 21.8 16.8 22.2 16.4 22.2 15.8 V 14.8 L 24 14.8 V 20 Z"
                    fill="var(--color-primary)"
                  />
                </svg>
                <span className="logo-text">DEVANG C</span>
              </a>

              {/* Right Side: Background Theme Toggle & Kinetic Menu Button */}
              <div className="nav-row__right">
                {onToggleBg && (
                  <button
                    type="button"
                    onClick={onToggleBg}
                    data-sfx="true"
                    aria-pressed={bgVariant === 'autumn'}
                    aria-label={`Switch background theme (current: ${currentBg.label})`}
                    title={`Background: ${currentBg.label} — click to switch`}
                    className={`group inline-flex items-center justify-center gap-2 rounded-full border bg-[#02060c]/45 p-2 sm:px-3 sm:py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#f8fafc] backdrop-blur-md transition-colors duration-300 touch-manipulation [-webkit-tap-highlight-color:transparent] sm:hover:bg-[#02060c]/70 cursor-pointer ${
                      bgVariant === 'autumn'
                        ? 'border-[#ee6b24]/40 sm:hover:border-[#ee6b24]/75'
                        : 'border-[#64e8ff]/35 sm:hover:border-[#64e8ff]/75'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="relative flex h-4 w-4 shrink-0 items-center justify-center"
                    >
                      {/* Moody: Geometric Frost Star / Ice Prism */}
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className={`absolute inset-0 h-4 w-4 transition-[transform,opacity] duration-300 ${
                          bgVariant === 'moody'
                            ? 'scale-100 rotate-0 opacity-100 text-[#64e8ff] drop-shadow-[0_0_6px_rgba(100,232,255,0.55)]'
                            : 'scale-50 -rotate-45 opacity-0 text-[#64e8ff]'
                        }`}
                      >
                        <path
                          d="M8 1.25L9.55 6.45L14.75 8L9.55 9.55L8 14.75L6.45 9.55L1.25 8L6.45 6.45L8 1.25Z"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinejoin="round"
                        />
                        <circle cx="8" cy="8" r="1.25" fill="currentColor" />
                      </svg>

                      {/* Autumn: Warm Ember / Horizon Glow */}
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className={`absolute inset-0 h-4 w-4 transition-[transform,opacity] duration-300 ${
                          bgVariant === 'autumn'
                            ? 'scale-100 rotate-0 opacity-100 text-[#ee6b24] drop-shadow-[0_0_6px_rgba(238,107,36,0.6)]'
                            : 'scale-50 rotate-45 opacity-0 text-[#ee6b24]'
                        }`}
                      >
                        <path
                          d="M8.35 1.75C8.35 1.75 11.75 4.45 11.75 8.15C11.75 10.75 10.1 12.75 8 12.75C5.9 12.75 4.25 10.75 4.25 8.15C4.25 6.55 5.1 5.05 6.1 4.1C6.05 5.35 6.75 6.15 7.45 6.15C7.15 4.65 7.6 3.05 8.35 1.75Z"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2.5 14.25H13.5"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>

                    <span className="hidden sm:inline">{currentBg.label}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="nav-close-btn"
                  onClick={toggle}
                  aria-expanded={isOpen}
                  aria-label={isOpen ? 'Close menu' : 'Open menu'}
                >
                  <div className="menu-button-text">
                    <p className="p-large">Menu</p>
                    <p className="p-large">Close</p>
                  </div>
                </button>
              </div>
            </nav>
          </div>
        </header>
      </div>

      {/* 2. Fullscreen Sterling Gate Kinetic Navigation Drawer */}
      <section className="fullscreen-menu-container">
        <div data-nav="closed" className="nav-overlay-wrapper">
          {/* Backdrop blur click target */}
          <div className="overlay" onClick={close} />

          <nav className="menu-content" aria-label="Main menu">
            {/* Sliding Layered Kinetic Gate */}
            <div className="menu-bg">
              <div className="backdrop-layer first" />
              <div className="backdrop-layer second" />
              <div className="backdrop-layer" />

              {/* Ambient Kinetic Shapes */}
              <div className="ambient-background-shapes">
                {/* Shape 1 - Floating Planets */}
                <svg className="bg-shape bg-shape-1" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="80" cy="120" r="42" fill="rgba(157, 241, 51, 0.22)" />
                  <circle className="shape-element" cx="300" cy="80" r="64" fill="rgba(99, 102, 241, 0.18)" />
                  <circle className="shape-element" cx="200" cy="300" r="82" fill="rgba(236, 72, 153, 0.15)" />
                  <circle className="shape-element" cx="350" cy="280" r="32" fill="rgba(157, 241, 51, 0.2)" />
                </svg>

                {/* Shape 2 - Fluid Waves */}
                <svg className="bg-shape bg-shape-2" viewBox="0 0 400 400" fill="none">
                  <path
                    className="shape-element"
                    d="M0 200 Q100 100, 200 200 T 400 200"
                    stroke="rgba(157, 241, 51, 0.28)"
                    strokeWidth="56"
                    fill="none"
                  />
                  <path
                    className="shape-element"
                    d="M0 280 Q100 180, 200 280 T 400 280"
                    stroke="rgba(99, 102, 241, 0.22)"
                    strokeWidth="38"
                    fill="none"
                  />
                </svg>

                {/* Shape 3 - Dot Matrix Array */}
                <svg className="bg-shape bg-shape-3" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="50" cy="50" r="8" fill="rgba(157, 241, 51, 0.35)" />
                  <circle className="shape-element" cx="150" cy="50" r="8" fill="rgba(99, 102, 241, 0.3)" />
                  <circle className="shape-element" cx="250" cy="50" r="8" fill="rgba(236, 72, 153, 0.3)" />
                  <circle className="shape-element" cx="350" cy="50" r="8" fill="rgba(157, 241, 51, 0.35)" />
                  <circle className="shape-element" cx="100" cy="150" r="12" fill="rgba(99, 102, 241, 0.25)" />
                  <circle className="shape-element" cx="200" cy="150" r="12" fill="rgba(236, 72, 153, 0.25)" />
                  <circle className="shape-element" cx="300" cy="150" r="12" fill="rgba(157, 241, 51, 0.25)" />
                  <circle className="shape-element" cx="50" cy="250" r="10" fill="rgba(236, 72, 153, 0.3)" />
                  <circle className="shape-element" cx="150" cy="250" r="10" fill="rgba(157, 241, 51, 0.3)" />
                  <circle className="shape-element" cx="250" cy="250" r="10" fill="rgba(99, 102, 241, 0.3)" />
                  <circle className="shape-element" cx="350" cy="250" r="10" fill="rgba(157, 241, 51, 0.3)" />
                  <circle className="shape-element" cx="100" cy="350" r="6" fill="rgba(157, 241, 51, 0.35)" />
                  <circle className="shape-element" cx="200" cy="350" r="6" fill="rgba(99, 102, 241, 0.35)" />
                  <circle className="shape-element" cx="300" cy="350" r="6" fill="rgba(236, 72, 153, 0.35)" />
                </svg>

                {/* Shape 4 - Organic Loops */}
                <svg className="bg-shape bg-shape-4" viewBox="0 0 400 400" fill="none">
                  <path
                    className="shape-element"
                    d="M100 100 Q150 50, 200 100 Q250 150, 200 200 Q150 250, 100 200 Q50 150, 100 100"
                    fill="rgba(157, 241, 51, 0.18)"
                  />
                  <path
                    className="shape-element"
                    d="M250 200 Q300 150, 350 200 Q400 250, 350 300 Q300 350, 250 300 Q200 250, 250 200"
                    fill="rgba(99, 102, 241, 0.18)"
                  />
                </svg>

                {/* Shape 5 - Kinetic Speedlines */}
                <svg className="bg-shape bg-shape-5" viewBox="0 0 400 400" fill="none">
                  <line
                    className="shape-element"
                    x1="0"
                    y1="100"
                    x2="300"
                    y2="400"
                    stroke="rgba(157, 241, 51, 0.22)"
                    strokeWidth="32"
                    strokeLinecap="round"
                  />
                  <line
                    className="shape-element"
                    x1="100"
                    y1="0"
                    x2="400"
                    y2="300"
                    stroke="rgba(99, 102, 241, 0.18)"
                    strokeWidth="26"
                    strokeLinecap="round"
                  />
                  <line
                    className="shape-element"
                    x1="200"
                    y1="0"
                    x2="400"
                    y2="200"
                    stroke="rgba(236, 72, 153, 0.16)"
                    strokeWidth="20"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Nav Menu Content Wrapper */}
            <div className="menu-content-wrapper">
              <ul className="menu-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id} className="menu-list-item" data-shape={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className="nav-link"
                    >
                      <span className="eyebrow">{item.eyebrow}</span>
                      <p className="nav-link-text">{item.label}</p>
                      <div className="nav-link-hover-bg" />
                    </a>
                  </li>
                ))}
              </ul>

              {/* Menu Details & Socials */}
              <div className="menu-details" data-menu-fade="true">
                <div className="menu-details-meta">
                  <span className="menu-details-label">Get in Touch</span>
                  <a href="mailto:devangc006@gmail.com" className="menu-details-email">
                    devangc006@gmail.com
                  </a>
                </div>

                <div className="socials-row">
                  <a
                    href="https://github.com/devangc006"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/devang-c-1b8975364"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </nav>
        </div>
      </section>
    </div>
  )
}
