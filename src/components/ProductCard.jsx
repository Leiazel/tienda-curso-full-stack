import Skull from './Skull.jsx'
import { formatPrice, getProductColors } from '../api/client.js'

function Ribbon({ label }) {
  const ribbon = Array.from({ length: 5 }, (_, index) => (
    <span className="ribbon-item" key={index}>
      <Skull />
      <span>{label}</span>
    </span>
  ))

  return (
    <div className="marquee-track-fast" aria-hidden="true">
      <div className="ribbon-track">{ribbon}</div>
      <div className="ribbon-track">{ribbon}</div>
    </div>
  )
}

export default function ProductCard({ product, onQuickView, onAddToCart, extra = false }) {
  const isSoldOut = product.inStock === false
  const colors = getProductColors(product)
  const needsVariantSelection =
    (Array.isArray(product.sizes) && product.sizes.length > 1) || colors.length > 1

  const desktopLabel = isSoldOut
    ? 'AGOTADO'
    : needsVariantSelection
      ? 'ELEGIR TALLE'
      : 'AGREGAR AL CARRITO'
  const mobileLabel = isSoldOut
    ? 'AGOTADO'
    : needsVariantSelection
      ? '+ ELEGIR TALLE'
      : '+ AGREGAR'

  function handleQuickAction(event) {
    event?.stopPropagation()
    if (isSoldOut) return
    if (needsVariantSelection) {
      onQuickView?.(product)
    } else {
      onAddToCart?.(product)
    }
  }

  return (
    <article className={`product-card${extra ? ' hidden-extra revealed' : ''}`}>
      <span className="torn-badge">{product.badge}</span>
      <div className="product-media-box">
        <img
          src={product.image}
          alt={`${product.title} - ${product.subtitle}`}
          loading="lazy"
          decoding="async"
        />
        <button
          type="button"
          className="product-media-trigger"
          onClick={() => onQuickView(product)}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className="add-to-cart-ribbon"
          disabled={isSoldOut}
          onClick={handleQuickAction}
          aria-label={
            needsVariantSelection
              ? `Elegir talle de ${product.title}`
              : `Agregar ${product.title} al carrito`
          }
        >
          <Ribbon label={desktopLabel} />
        </button>
      </div>
      <div className="product-meta">
        <button className="product-meta-title" type="button" onClick={() => onQuickView(product)}>
          <span>{product.title}</span>
          <span className="product-meta-sub">{product.subtitle}</span>
          {colors.length > 1 && (
            <span className="product-swatches">
              {colors.map((c) => (
                <svg
                  key={c.color}
                  className="swatch-dot"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <title>{c.color}</title>
                  <circle cx="6" cy="6" r="6" fill={c.colorHex || '#111111'} />
                </svg>
              ))}
              <span className="swatch-count">{colors.length} COLORES</span>
            </span>
          )}
        </button>
        <span className="product-meta-price">{formatPrice(product.price)}</span>
      </div>
      <div className="product-mobile-actions">
        <button
          type="button"
          className="product-mobile-add-btn"
          disabled={isSoldOut}
          onClick={handleQuickAction}
        >
          {mobileLabel}
        </button>
      </div>
    </article>
  )
}
