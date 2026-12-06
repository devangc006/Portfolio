import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'

import { SoundProvider } from './context/SoundContext'
import { MenuProvider, useMenu } from './context/MenuContext'

import LandscapeNotice from './components/LandscapeNotice'
import GyroscopeCursor from './components/GyroscopeCursor'
import DarkMoodyBackground from './components/DarkMoodyBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import StatStage from './components/StatStage'
import WorkedAt from './components/WorkedAt'
import Footer from './components/Footer'
import GradualBlur from './components/GradualBlur'

const WorksPage = lazy(() => import('./components/WorksPage'))

const CURSOR_THEME = {
  moody: {
    color: '#dce6ed',
    outlineColor: '#02060c',
    lightColor: '#02060c',
    lightOutlineColor: '#dce6ed',
  },
  autumn: {
    color: '#ffeed6',
    outlineColor: '#2e0715',
    lightColor: '#2e0715',
    lightOutlineColor: '#ffeed6',
  },
}

function PortfolioMain() {
  const [pathname, setPathname] = useState(
    window.location.pathname.replace(/\/+$/, '') || '/'
  )
  const [bgVariant, setBgVariant] = useState(() => {
    try {
      const saved = window.localStorage.getItem('portfolio-bg-variant')
      return saved === 'autumn' ? 'autumn' : 'moody'
    } catch {
      return 'moody'
    }
  })
  const { isOpen } = useMenu()
  const lenisRef = useRef(null)

  const toggleBgVariant = () => {
    setBgVariant((prev) => {
      const next = prev === 'moody' ? 'autumn' : 'moody'
      try {
        window.localStorage.setItem('portfolio-bg-variant', next)
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next
    })
  }

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname.replace(/\/+$/, '') || '/')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path) => {
    const nextPath = path.replace(/\/+$/, '') || '/'
    if (nextPath === pathname) return

    window.history.pushState({}, '', nextPath)
    setPathname(nextPath)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Pause Lenis wheel scrolling while the navigation drawer is open
  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (isOpen) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [isOpen])

  return (
    <DarkMoodyBackground variant={bgVariant} onVariantChange={setBgVariant}>
      <div id="scroll-container" className="relative min-h-screen bg-transparent text-[var(--foreground)] selection:bg-[var(--primary-green-neon)] selection:text-black">
        <div id="scroll-content">
          {/* Mobile orientation block */}
          <LandscapeNotice />

          {/* Gyroscope Cursor with adaptive background theme */}
          <GyroscopeCursor {...(CURSOR_THEME[bgVariant] || CURSOR_THEME.moody)} />

          {/* Sticky Navbar */}
          <Navbar
            onNavigate={navigate}
            bgVariant={bgVariant}
            onToggleBg={toggleBgVariant}
          />

          {/* Main Content Sections */}
          {pathname === '/works' ? (
            <main>
              <Suspense fallback={<div className="min-h-screen" />}>
                <WorksPage />
              </Suspense>
              <Footer onNavigate={navigate} bgVariant={bgVariant} />
            </main>
          ) : (
            <main>
              <Hero bgVariant={bgVariant} />
              <StatStage onNavigate={navigate} />
              <WorkedAt bgVariant={bgVariant} />
              <Footer onNavigate={navigate} bgVariant={bgVariant} />
            </main>
          )}

          {/* Scroll-driven Progressive Edge Blur (React Bits GradualBlur) */}
          <GradualBlur
            target="page"
            position="top"
            animated="scroll"
            responsive
            height="6.5rem"
            tabletHeight="5.5rem"
            mobileHeight="4.75rem"
            strength={2.5}
            divCount={6}
            curve="bezier"
            exponential
            zIndex={80}
          />
          <GradualBlur
            target="page"
            position="bottom"
            animated="scroll"
            responsive
            height="6rem"
            tabletHeight="5rem"
            mobileHeight="4.5rem"
            strength={2}
            divCount={6}
            curve="bezier"
            exponential
            zIndex={80}
          />
        </div>
      </div>
    </DarkMoodyBackground>
  )
}

export default function App() {
  return (
    <SoundProvider>
      <MenuProvider>
        <PortfolioMain />
      </MenuProvider>
    </SoundProvider>
  )
}
