import { useEffect, useState } from 'react'
import { heroImage } from '../data/products.js'
import '../styles/Home.css'

const FLOATING_WORDS = ['LIBERTAD', 'ESPÍRITU', 'ESTILO', 'RITMO']

export default function HeroSection() {
  const [introAnimation, setIntroAnimation] = useState(true)
  const [wordIndex, setWordIndex] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroAnimation(false), 2400)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mediaQuery?.matches) return undefined

    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % FLOATING_WORDS.length)
    }, 2400)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <section id="hero" className="hero-section halftone-overlay">
      <div className="hanging-sneaker hanging-sneaker-left" aria-hidden="true">
        <img src={heroImage} alt="" />
      </div>
      <div className="hanging-sneaker hanging-sneaker-right" aria-hidden="true">
        <img src={heroImage} alt="" />
      </div>

      <div className="hero-center">
        <div className="hero-typography">
          <div className="hero-line-1">
            <span className="font-wide textured-espresso">ELEGÍ TU</span>
          </div>
          <div className="hero-line-2" aria-live="polite">
            <span
              key={FLOATING_WORDS[wordIndex]}
              className="font-condensed textured-espresso hero-floating-word"
            >
              {FLOATING_WORDS[wordIndex]}
            </span>
          </div>
          <div className="hero-line-3-wrap">
            <svg className="hero-crown" viewBox="0 0 64 42" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M8 34L6 12L22 24L32 7L42 24L58 12L54 34H8Z" />
              <path d="M7 36H55" />
            </svg>
            <h1 className="font-condensed hero-line-3">L&amp;D</h1>
            <span className="hero-tag hero-tag-tm">TM</span>
          </div>
        </div>

        <a href="#featured" className={`shop-now-cta${introAnimation ? ' burst-intro' : ''}`}>
          <span className="shop-now-row">
            <svg className="burst-rays left" viewBox="0 0 26 32" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M20 6L6 2M18 16H3M20 26L7 30" />
            </svg>
            <span className="shop-now-text">COMPRAR AHORA</span>
            <svg className="burst-rays right" viewBox="0 0 26 32" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M20 6L6 2M18 16H3M20 26L7 30" />
            </svg>
          </span>
          <svg className="yellow-underline-svg" viewBox="0 0 210 18" fill="none" aria-hidden="true">
            <path
              className="yellow-underline-path"
              d="M6 12C68 8 134 6 196 5"
              stroke="#FFE200"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="204" cy="11" r="2.6" fill="#FFE200" />
          </svg>
        </a>
      </div>

      <div className="hero-bottom">
        <p className="hero-mission">
          CREAMOS LOOKS ÚNICOS QUE FUSIONAN MATERIALES NATURALES CON DISEÑO AUDAZ, PRIORIZANDO LA PRODUCCIÓN LOCAL PARA REDUCIR EL IMPACTO AMBIENTAL.
        </p>
        <div className="hero-bottom-bar">
          <span>©2026</span>
          <div className="hero-socials">
            <a href="#contact" aria-label="Facebook de L&D">FB</a>
            <a href="#contact" aria-label="X (Twitter) de L&D">X</a>
            <a href="#contact" aria-label="Instagram de L&D">IG</a>
          </div>
        </div>
      </div>
    </section>
  )
}
