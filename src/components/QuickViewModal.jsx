import { useEffect, useMemo, useRef, useState } from 'react'
import useFocusTrap from '../hooks/useFocusTrap.js'
import {
  findVariant,
  formatPrice,
  getColorImage,
  getDefaultAvailableSize,
  getProductColors,
} from '../api/client.js'

const FOOTWEAR_SIZE_GUIDE = [
  { us: 'US 8', ar: '40', eu: '41', cm: '26.0 cm' },
  { us: 'US 9', ar: '41', eu: '42.5', cm: '27.0 cm' },
  { us: 'US 9.5', ar: '41.5', eu: '43', cm: '27.5 cm' },
  { us: 'US 10', ar: '42', eu: '44', cm: '28.0 cm' },
  { us: 'US 11', ar: '43', eu: '45', cm: '29.0 cm' },
  { us: 'US 12', ar: '44', eu: '46', cm: '30.0 cm' },
]

const TOPS_SIZE_GUIDE = [
  { size: 'S', chest: '58 cm', length: '67 cm' },
  { size: 'M', chest: '61 cm', length: '69 cm' },
  { size: 'L', chest: '64 cm', length: '72 cm' },
  { size: 'XL', chest: '67 cm', length: '74 cm' },
]

const PANTS_SIZE_GUIDE = [
  { size: 'S', waist: '74-78 cm', length: '102 cm' },
  { size: 'M', waist: '79-84 cm', length: '104 cm' },
  { size: 'L', waist: '85-90 cm', length: '106 cm' },
  { size: 'XL', waist: '91-96 cm', length: '108 cm' },
]

export default function QuickViewModal({ product, onClose, onAddToCart }) {
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const dialogRef = useRef(null)

  useFocusTrap(dialogRef, Boolean(product))

  const galleryImages = useMemo(() => {
    if (!product) return []
    return Array.from(new Set([product.image, ...(product.galleryUrls || [])].filter(Boolean)))
  }, [product])

  useEffect(() => {
    if (!product) return
    const colors = getProductColors(product)
    const initialColor = colors.length > 0 ? colors[0].color : null
    setSelectedColor(initialColor)
    setSelectedSize(getDefaultAvailableSize(product, initialColor))
    setActiveImageIndex(0)
    setShowSizeGuide(false)
  }, [product])

  if (!product) return null

  const colors = getProductColors(product)
  const activeImage =
    galleryImages[activeImageIndex] || getColorImage(product, selectedColor) || product.image
  const activeVariant = findVariant(product, selectedSize, selectedColor)
  const stockLabel = activeVariant
    ? `STOCK: ${activeVariant.stock} UNID.`
    : (product.fit || '').toUpperCase()

  const isFootwear = product.productType === 'footwear' || product.category === 'sneakers'
  const isOneSize =
    product.productType === 'accessory' ||
    (Array.isArray(product.sizes) && product.sizes.length === 1 && product.sizes[0] === 'ONE SIZE')
  const isPants = product.category === 'pants'

  function handleSelectColor(colorName) {
    setSelectedColor(colorName)
    const targetImg = getColorImage(product, colorName)
    const idx = galleryImages.indexOf(targetImg)
    if (idx >= 0) setActiveImageIndex(idx)
  }

  function handleSelectImage(nextIndex) {
    if (galleryImages.length === 0) return
    const wrapped = (nextIndex + galleryImages.length) % galleryImages.length
    setActiveImageIndex(wrapped)
    if (colors.length > 1 && colors[wrapped]) {
      setSelectedColor(colors[wrapped].color)
    }
  }

  return (
    <div
      className="modal-backdrop open"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickViewTitle"
        tabIndex={-1}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar vista rápida">
          ×
        </button>

        <div className="modal-product-media">
          <div className="modal-product-image">
            <img src={activeImage} alt={`${product.title} vista ${activeImageIndex + 1}`} />
            <span className="torn-badge">{product.badge}</span>
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  className="modal-gallery-arrow prev"
                  onClick={() => handleSelectImage(activeImageIndex - 1)}
                  aria-label="Imagen anterior del producto"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="modal-gallery-arrow next"
                  onClick={() => handleSelectImage(activeImageIndex + 1)}
                  aria-label="Siguiente imagen del producto"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="modal-gallery-thumbs" role="group" aria-label="Miniaturas del producto">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className={`modal-gallery-thumb${activeImageIndex === idx ? ' active' : ''}`}
                  onClick={() => handleSelectImage(idx)}
                  aria-label={`Ver ángulo ${idx + 1} de ${product.title}`}
                  aria-pressed={activeImageIndex === idx}
                >
                  <img src={imgUrl} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-product-copy">
          <div>
            <span className="modal-eyebrow">L&amp;D™ DROP // {product.subtitle}</span>
            <h2 id="quickViewTitle">{product.title}</h2>
            <p className="modal-price">
              {formatPrice(product.price)} <small>ARS</small>
            </p>
            <p className="modal-description">{product.description}</p>
          </div>

          {colors.length > 1 && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="size-label mb-0">SELECCIONAR COLOR</span>
                <span className="size-stock-label">{selectedColor}</span>
              </div>
              <div className="color-grid">
                {colors.map((c) => (
                  <button
                    type="button"
                    key={c.color}
                    className={`color-pill${selectedColor === c.color ? ' active' : ''}`}
                    onClick={() => handleSelectColor(c.color)}
                  >
                    <svg className="color-pill-dot" viewBox="0 0 12 12" aria-hidden="true">
                      <circle cx="6" cy="6" r="6" fill={c.colorHex || '#111111'} />
                    </svg>
                    <span>{c.color}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <div className="d-flex align-items-center gap-2">
                <span className="size-label mb-0">SELECCIONAR TALLE</span>
                <button
                  type="button"
                  className={`size-guide-toggle${showSizeGuide ? ' active' : ''}`}
                  aria-expanded={showSizeGuide}
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                >
                  {showSizeGuide ? 'OCULTAR GUÍA' : 'GUÍA DE TALLES'}
                </button>
              </div>
              <span className="size-stock-label">{stockLabel}</span>
            </div>

            {showSizeGuide && (
              <div className="size-guide-panel" role="region" aria-label="Guía de talles">
                {isFootwear ? (
                  <table className="size-guide-table">
                    <thead>
                      <tr>
                        <th>US</th>
                        <th>AR</th>
                        <th>EU</th>
                        <th>PLANTILLA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FOOTWEAR_SIZE_GUIDE.map((row) => (
                        <tr key={row.us}>
                          <td>{row.us}</td>
                          <td>{row.ar}</td>
                          <td>{row.eu}</td>
                          <td>{row.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : isOneSize ? (
                  <p className="size-guide-note">
                    <strong>TALLE ÚNICO REGULABLE:</strong> Circunferencia ajustable de 54 a 61 cm
                    en gorras y beanies. Correa táctica regulable hasta 135 cm en bolsos crossbody.
                  </p>
                ) : isPants ? (
                  <table className="size-guide-table">
                    <thead>
                      <tr>
                        <th>TALLE</th>
                        <th>CINTURA</th>
                        <th>LARGO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PANTS_SIZE_GUIDE.map((row) => (
                        <tr key={row.size}>
                          <td>{row.size}</td>
                          <td>{row.waist}</td>
                          <td>{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="size-guide-table">
                    <thead>
                      <tr>
                        <th>TALLE</th>
                        <th>ANCHO PECHO</th>
                        <th>LARGO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TOPS_SIZE_GUIDE.map((row) => (
                        <tr key={row.size}>
                          <td>{row.size}</td>
                          <td>{row.chest}</td>
                          <td>{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            <div className="size-grid">
              {product.sizes.map((size) => {
                const variant = findVariant(product, size, selectedColor)
                const outOfStock = variant && variant.stock <= 0
                return (
                  <button
                    type="button"
                    className={`size-pill${selectedSize === size ? ' active' : ''}`}
                    key={size}
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-dark modal-add-button"
            disabled={product.inStock === false}
            onClick={() => {
              onAddToCart(product, selectedSize, selectedColor)
              onClose()
            }}
          >
            {product.inStock === false
              ? 'AGOTADO'
              : `AGREGAR AL CARRITO · ${formatPrice(product.price)}`}
          </button>
        </div>
      </section>
    </div>
  )
}
