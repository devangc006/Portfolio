import React, { useState, useEffect } from 'react'
import Lenis from 'lenis'

import { SoundProvider } from './context/SoundContext'
import { MenuProvider } from './context/MenuContext'
import { SurfaceToneProvider, useSurfaceTone } from './context/SurfaceToneContext'

import LandscapeNotice from './components/LandscapeNotice'
import GyroscopeCursor from './components/GyroscopeCursor'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import StatStage from './components/StatStage'
import WorkedAt from './components/WorkedAt'
import Footer from './components/Footer'
import WorksPage from './components/WorksPage'

function PortfolioMain() {
  const [pathname, setPathname] = useState(
    window.location.pathname.replace(/\/+$/, '') || '/'
  )
  const { setSurfaceTone } = useSurfaceTone()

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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    })

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  // Detect green surface sections to update navbar theme tone
  useEffect(() => {
    const checkTone = () => {
      const greenSections = document.querySelectorAll('[data-surface="green"]')
      if (!greenSections.length) {
        setSurfaceTone('dark')
        return
      }

      let hasGreen = false
      const navY = 50
      greenSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect()
        if (rect.top <= navY && rect.bottom >= navY) {
          hasGreen = true
        }
      })
      setSurfaceTone(hasGreen ? 'green' : 'dark')
    }

    checkTone()
    window.addEventListener('scroll', checkTone, { passive: true })
    window.addEventListener('resize', checkTone, { passive: true })
    return () => {
      window.removeEventListener('scroll', checkTone)
      window.removeEventListener('resize', checkTone)
    }
  }, [setSurfaceTone, pathname])

  return (
    <div id="scroll-container" className="relative min-h-screen bg-[var(--background-bg-0)] text-[var(--foreground)] selection:bg-[var(--primary-green-neon)] selection:text-black">
      <div id="scroll-content">
        {/* Mobile orientation block */}
        <LandscapeNotice />

        {/* Gyroscope Cursor with adaptive background theme */}
        <GyroscopeCursor />

        {/* Sticky Navbar */}
        <Navbar onNavigate={navigate} />

        {/* Main Content Sections */}
        {pathname === '/works' ? (
          <main>
            <WorksPage />
            <Footer onNavigate={navigate} />
          </main>
        ) : (
          <main>
            <Hero />
            <StatStage onNavigate={navigate} />
            <WorkedAt />
            <Footer onNavigate={navigate} />
          </main>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <SoundProvider>
      <MenuProvider>
        <SurfaceToneProvider>
          <PortfolioMain />
        </SurfaceToneProvider>
      </MenuProvider>
    </SoundProvider>
  )
}
