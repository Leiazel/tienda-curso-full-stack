import { useEffect, useState } from 'react'

export default function BackToTopButton({
  threshold = 420,
  ariaLabel = 'Volver arriba',
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => {
      if (window.scrollY <= threshold) {
        setVisible(false)
        return
      }
      const footer = document.getElementById('footer')
      if (footer && footer.getBoundingClientRect().top <= window.innerHeight) {
        setVisible(false)
        return
      }
      setVisible(true)
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    }
  }, [threshold])

  function handleClick() {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      className={`back-to-top-btn${visible ? ' visible' : ''}`}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-hidden={!visible}
      inert={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <span aria-hidden="true">↑</span>
      <span>ARRIBA</span>
    </button>
  )
}
