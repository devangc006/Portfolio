import React, { useState } from 'react'

const SVG_NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E\")"

export const BACKGROUND_VARIANTS = {
  moody: {
    id: 'moody',
    label: 'Moody',
    swatch: 'linear-gradient(135deg, #dce6ed 0%, #2b6b94 55%, #02060c 100%)',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    swatch: 'linear-gradient(135deg, #e68d52 0%, #d94b16 52%, #3b0a1a 100%)',
  },
}

/**
 * Full-screen atmospheric mesh gradient background wrapper supporting both:
 * - "moody": Deep obsidian (#02060c), diagonal steel/cerulean sweep (#1a4b6e–#2b6b94), and ice-blue corners (#c5d5e0–#dce6ed)
 * - "autumn": Deep plum-burgundy (#2e0715), fiery crimson-orange curved rim (#c93712–#ee6b24), and warm terracotta-apricot (#e68d52)
 * Finished with a subtle monochrome SVG grain overlay and optional theme toggle.
 */
export default function DarkMoodyBackground({
  children,
  className = '',
  variant,
  defaultVariant = 'moody',
  onVariantChange,
  showToggle = false,
  animated = true,
  noiseOpacity = 0.04,
}) {
  const [internalVariant, setInternalVariant] = useState(
    defaultVariant === 'autumn' ? 'autumn' : 'moody'
  )

  const activeVariant =
    variant === 'autumn' || variant === 'moody' ? variant : internalVariant
  const isAutumn = activeVariant === 'autumn'
  const clampedNoiseOpacity = Math.min(0.05, Math.max(0.03, noiseOpacity))
  const animateMoody = animated && !isAutumn
  const animateAutumn = animated && isAutumn

  const handleToggle = () => {
    const next = isAutumn ? 'moody' : 'autumn'
    if (variant === undefined) {
      setInternalVariant(next)
    }
    onVariantChange?.(next)
  }

  return (
    <div
      className={`relative isolate z-0 min-h-screen w-full text-[#f8fafc] ${className}`.trim()}
      style={{
        '--bg-heading-ink': isAutumn ? '#ffeed6' : '#dce6ed',
      }}
    >
      <style>{`
        @keyframes moodySweepDrift {
          0% {
            transform: translate3d(0%, 0%, 0) rotate(14deg) scale(1);
          }
          50% {
            transform: translate3d(1.5%, -1.5%, 0) rotate(15.5deg) scale(1.03);
          }
          100% {
            transform: translate3d(-1.5%, 1.5%, 0) rotate(12.5deg) scale(0.985);
          }
        }

        @keyframes moodyGlowBreathe {
          0% {
            transform: translate3d(0%, 0%, 0) scale(1);
            opacity: 0.94;
          }
          50% {
            transform: translate3d(1.5%, 1.2%, 0) scale(1.035);
            opacity: 1;
          }
          100% {
            transform: translate3d(-1.2%, -1%, 0) scale(0.985);
            opacity: 0.92;
          }
        }

        @keyframes moodyShadowSway {
          0% {
            transform: translate3d(0%, 0%, 0) scale(1);
          }
          50% {
            transform: translate3d(-1.2%, -1%, 0) scale(1.02);
          }
          100% {
            transform: translate3d(1.2%, 1%, 0) scale(0.99);
          }
        }

        @keyframes autumnArcBreathe {
          0% {
            transform: translate3d(0%, 0%, 0) scale(1);
          }
          50% {
            transform: translate3d(1.2%, -1%, 0) scale(1.025);
          }
          100% {
            transform: translate3d(-1%, 1%, 0) scale(0.99);
          }
        }

        .moody-sweep-drift {
          animation: moodySweepDrift 20s ease-in-out infinite alternate;
        }

        .moody-glow-breathe {
          animation: moodyGlowBreathe 22s ease-in-out infinite alternate;
        }

        .moody-shadow-sway {
          animation: moodyShadowSway 24s ease-in-out infinite alternate;
        }

        .autumn-arc-breathe {
          animation: autumnArcBreathe 21s ease-in-out infinite alternate;
        }

        @media (prefers-reduced-motion: reduce) {
          .moody-sweep-drift,
          .moody-glow-breathe,
          .moody-shadow-sway,
          .autumn-arc-breathe {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Fixed Atmospheric Mesh Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#02060c]"
      >
        {/* === Theme 1: Dark Moody (Obsidian / Steel-Cerulean / Ice-Blue) === */}
        <div
          className={`absolute inset-0 bg-[#02060c] transition-opacity duration-700 ease-in-out ${
            isAutumn ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Top-Right & Upper Atmosphere: Pale ice-blue (#dce6ed -> #c5d5e0) melting into cerulean */}
          <div
            className={`absolute -top-[16%] -right-[12%] h-[68vh] w-[72vw] min-w-[460px] rounded-full blur-[110px] will-change-transform ${
              animateMoody ? 'moody-glow-breathe' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 72% 24%, rgba(220, 230, 237, 0.92) 0%, rgba(197, 213, 224, 0.76) 28%, rgba(82, 136, 171, 0.52) 56%, rgba(26, 75, 110, 0.24) 78%, transparent 100%)',
            }}
          />

          {/* Top-Left Corner Highlight: Diffused pale ice-blue & misty white glow */}
          <div
            className={`absolute -top-[14%] -left-[12%] h-[56vh] w-[50vw] min-w-[340px] rounded-full blur-[105px] will-change-transform ${
              animateMoody ? 'moody-glow-breathe' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 72% at 26% 22%, rgba(220, 230, 237, 0.94) 0%, rgba(197, 213, 224, 0.7) 34%, rgba(69, 121, 156, 0.32) 64%, transparent 88%)',
            }}
          />

          {/* Mid-tone Sweep: Large organic steel/cerulean blue (#1a4b6e -> #2b6b94) */}
          <div
            className={`absolute top-[4%] left-[8%] h-[72vh] w-[92vw] min-w-[600px] rounded-full blur-[125px] will-change-transform ${
              animateMoody ? 'moody-sweep-drift' : 'rotate-[14deg]'
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 56% 46%, rgba(43, 107, 148, 0.9) 0%, rgba(26, 75, 110, 0.76) 44%, rgba(12, 38, 60, 0.36) 74%, transparent 100%)',
            }}
          />

          {/* Mid-Right Cerulean Bloom */}
          <div
            className={`absolute top-[24%] -right-[10%] h-[54vh] w-[56vw] min-w-[400px] rounded-full blur-[120px] will-change-transform ${
              animateMoody ? 'moody-glow-breathe' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 66% 60% at 62% 48%, rgba(58, 124, 166, 0.78) 0%, rgba(43, 107, 148, 0.56) 44%, rgba(26, 75, 110, 0.2) 74%, transparent 100%)',
            }}
          />

          {/* Deep Obsidian (#02060c) Lower-Left Shadow Mass */}
          <div
            className={`absolute -bottom-[24%] -left-[18%] h-[78vh] w-[76vw] min-w-[460px] rounded-full blur-[115px] will-change-transform ${
              animateMoody ? 'moody-shadow-sway' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 70% 74% at 34% 66%, #02060c 0%, #02060c 46%, rgba(2, 6, 12, 0.86) 68%, transparent 92%)',
            }}
          />

          {/* Deep Obsidian (#02060c) Bottom & Lower-Right Mass */}
          <div
            className={`absolute -bottom-[28%] -right-[14%] h-[56vh] w-[78vw] min-w-[480px] rounded-full blur-[120px] will-change-transform ${
              animateMoody ? 'moody-shadow-sway' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 72% 68% at 56% 68%, #02060c 0%, #02060c 44%, rgba(2, 6, 12, 0.84) 68%, transparent 92%)',
            }}
          />

          {/* Soft Obsidian Base Anchor along bottom edge and bottom-left corner */}
          <div
            className="absolute inset-0"
            style={{
              background: [
                'radial-gradient(ellipse 62% 58% at 10% 88%, #02060c 0%, rgba(2, 6, 12, 0.9) 42%, rgba(2, 6, 12, 0.42) 68%, transparent 90%)',
                'linear-gradient(to top, #02060c 0%, rgba(2, 6, 12, 0.86) 11%, rgba(2, 6, 12, 0.3) 26%, transparent 48%)',
              ].join(', '),
            }}
          />
        </div>

        {/* === Theme 2: Autumn (Burgundy / Crimson / Burnt Orange / Terracotta-Apricot) === */}
        <div
          className={`absolute inset-0 bg-[#2e0715] transition-opacity duration-700 ease-in-out ${
            isAutumn ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Warm Terracotta-Apricot Field covering upper-right and right flank */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 88% 82% at 88% 22%, #e68d52 0%, #de773e 40%, #cf5721 72%, #9e2d13 100%)',
            }}
          />

          {/* Lower-Right Glowing Amber-Orange Accent */}
          <div
            className={`absolute -bottom-[16%] -right-[10%] h-[62vh] w-[58vw] min-w-[380px] rounded-full blur-[100px] will-change-transform ${
              animateAutumn ? 'moody-glow-breathe' : ''
            }`}
            style={{
              background:
                'radial-gradient(circle at 60% 60%, rgba(242, 118, 36, 0.95) 0%, rgba(214, 72, 20, 0.68) 48%, transparent 84%)',
            }}
          />

          {/* Sweeping Curved Crimson-Burgundy Dome with Fiery Burnt-Orange Rim */}
          <div
            className={`absolute -bottom-[24%] -left-[32%] h-[132vh] w-[112vw] min-w-[640px] rounded-full blur-[72px] will-change-transform ${
              animateAutumn ? 'autumn-arc-breathe' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 72% at 38% 62%, #2e0715 0%, #480b19 36%, #7d1312 56%, #c93712 71%, #ee6b24 80%, rgba(238, 107, 36, 0) 92%)',
            }}
          />

          {/* Soft Deep Burgundy-Plum Bottom-Left Anchor for crisp light text contrast */}
          <div
            className={`absolute -bottom-[22%] -left-[18%] h-[80vh] w-[72vw] min-w-[440px] rounded-full blur-[110px] will-change-transform ${
              animateAutumn ? 'moody-shadow-sway' : ''
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 72% at 32% 68%, rgba(42, 7, 20, 0.96) 0%, rgba(62, 12, 28, 0.8) 46%, transparent 86%)',
            }}
          />
        </div>

        {/* Subtle SVG noise/grain overlay (3%–5%) across both themes */}
        <div
          className="absolute inset-0"
          style={{
            opacity: clampedNoiseOpacity,
            backgroundImage: SVG_NOISE_DATA_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
          }}
        />
      </div>

      {/* Optional Built-in Floating Theme Toggle for standalone usage */}
      {showToggle && (
        <div className="fixed bottom-5 right-5 z-50">
          <button
            type="button"
            onClick={handleToggle}
            aria-pressed={isAutumn}
            aria-label={`Switch background theme (current: ${BACKGROUND_VARIANTS[activeVariant].label})`}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#02060c]/60 px-3.5 py-2 text-xs font-medium tracking-wider uppercase text-[#f8fafc] backdrop-blur-md transition hover:border-white/40 hover:bg-[#02060c]/80 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full border border-white/30"
              style={{ background: BACKGROUND_VARIANTS[activeVariant].swatch }}
            />
            <span>{BACKGROUND_VARIANTS[activeVariant].label}</span>
          </button>
        </div>
      )}

      {children}
    </div>
  )
}
