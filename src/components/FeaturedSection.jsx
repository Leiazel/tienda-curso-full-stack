import { useEffect, useRef, useState } from 'react'
import ProductCard from './ProductCard.jsx'

const SECRET_COUPON = 'FIRST15'

export default function FeaturedSection({
  products = [],
  onAddToCart,
  onQuickView,
  onToast,
  title = 'DESTACADOS',
  caption = 'CREANDO NARRATIVAS ÚNICAS MEDIANTE LANZAMIENTOS DE EDICIÓN LIMITADA',
  linkText = 'TODOS LOS PRODUCTOS',
  linkHref = '#catalog',
}) {
  const [shaking, setShaking] = useState(false)
  const [destroyed, setDestroyed] = useState(false)
  const [copied, setCopied] = useState(false)
  const shakeTimerRef = useRef()
  const copyTimerRef = useRef()

  useEffect(() => {
    return () => {
      window.clearTimeout(shakeTimerRef.current)
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  function handleDestroyClick() {
    setShaking(false)
    window.requestAnimationFrame(() => {
      setShaking(true)
    })
    window.clearTimeout(shakeTimerRef.current)
    shakeTimerRef.current = window.setTimeout(() => {
      setShaking(false)
    }, 650)

    if (!destroyed) {
      setDestroyed(true)
      onToast?.('¡SECCIÓN DESTRUIDA! DESBLOQUEASTE 15% OFF: FIRST15')
    }
  }

  async function handleCopyCoupon() {
    try {
      await navigator.clipboard?.writeText(SECRET_COUPON)
    } catch {
      // Fallback silencioso si clipboard no está disponible
    }
    setCopied(true)
    onToast?.('CUPÓN FIRST15 COPIADO — 15% OFF EN TU COMPRA')
    window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false)
    }, 2200)
  }

  return (
    <section
      id="featured"
      className={`featured-section${shaking ? ' is-shaking' : ''}${destroyed ? ' is-destroyed' : ''}`}
    >
      <div className="featured-grid">
        <div className="featured-sticky-left">
          <div>
            <div className="featured-heading-row">
              {destroyed ? (
                <h2 className="font-wide-left featured-title is-broken" aria-label={title}>
                  <span className="featured-title-shard top" aria-hidden="true">
                    {title}
                  </span>
                  <span className="featured-title-shard bottom" aria-hidden="true">
                    {title}
                  </span>
                  <span className="visually-hidden">{title}</span>
                </h2>
              ) : (
                <h2 className="font-wide-left textured-black featured-title">{title}</h2>
              )}
              <span className="featured-arrow" aria-hidden="true">
                →
              </span>
            </div>
            <p className="editorial-caption featured-caption">{caption}</p>
          </div>

          <div className="destroy-me-wrap">
            <button
              type="button"
              className={`destroy-me-block${destroyed ? ' is-active' : ''}`}
              onClick={handleDestroyClick}
              aria-expanded={destroyed}
              aria-label="Destruir sección y revelar cupón secreto de 15% OFF"
            >
              <span className="font-tag destroy-me-label">DESTRÚYEME</span>
              <svg
                className="destroy-crack-svg"
                viewBox="0 0 110 130"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M74 4L56 32L60 44L40 66L45 84L72 96L94 124" />
                <path d="M40 66L16 74M72 96L54 114M72 96L92 84" />
              </svg>
            </button>

            {destroyed && (
              <div className="destroy-coupon-card" role="status" aria-live="polite">
                <span className="destroy-coupon-eyebrow">
                  ★ CUPÓN OCULTO DESBLOQUEADO · 15% OFF EN TU COMPRA
                </span>
                <div className="destroy-coupon-row">
                  <strong className="destroy-coupon-code">{SECRET_COUPON}</strong>
                  <button
                    type="button"
                    className="destroy-coupon-copy"
                    onClick={handleCopyCoupon}
                  >
                    {copied ? '¡COPIADO!' : 'COPIAR CUPÓN'}
                  </button>
                </div>
                <span className="destroy-coupon-hint">
                  APLICÁLO EN EL CARRITO · CONECTADO AL DROP 15% OFF
                </span>
              </div>
            )}
          </div>

          <a className="all-products-btn" href={linkHref}>
            <span className="all-products-text">{linkText}</span>
            <span className="all-products-arrow" aria-hidden="true">
              ⟵ ⟶
            </span>
          </a>
        </div>
        <div className="product-stack">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
