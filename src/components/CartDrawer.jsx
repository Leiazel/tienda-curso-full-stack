import { useEffect, useRef, useState } from 'react'
import { formatPrice } from '../api/client.js'
import useFocusTrap from '../hooks/useFocusTrap.js'

const PROMO_SUGGESTIONS = ['FIRST15', 'URBAN10', 'SNEAKER20']

export default function CartDrawer({
  cart,
  isOpen,
  appliedPromo,
  subtotal,
  discount,
  total,
  onClose,
  onUpdateQuantity,
  onRemove,
  onApplyPromo,
  onClearPromo,
  onClearCart,
  onNavigate,
  onCheckout,
}) {
  const [promoCode, setPromoCode] = useState('')
  const [promoMessage, setPromoMessage] = useState('')
  const [promoValid, setPromoValid] = useState(false)
  const [applying, setApplying] = useState(false)
  const hadPromoRef = useRef(false)
  const drawerRef = useRef(null)
  const count = cart.reduce((items, item) => items + item.qty, 0)

  useFocusTrap(drawerRef, isOpen)

  useEffect(() => {
    if (cart.length === 0) {
      setPromoCode('')
      setPromoMessage('')
      setPromoValid(false)
    }
  }, [cart.length])

  useEffect(() => {
    if (appliedPromo) {
      hadPromoRef.current = true
    } else if (hadPromoRef.current) {
      hadPromoRef.current = false
      setPromoCode('')
      setPromoMessage('')
      setPromoValid(false)
    }
  }, [appliedPromo])

  async function applyPromo(codeOverride = null) {
    const codeToApply = typeof codeOverride === 'string' ? codeOverride : promoCode
    if (typeof codeOverride === 'string') setPromoCode(codeOverride)
    setApplying(true)
    const result = await onApplyPromo(codeToApply)
    setPromoValid(result.valid)
    setPromoMessage(result.message)
    setApplying(false)
  }

  return (
    <>
      <button
        type="button"
        className={`cart-overlay${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
        tabIndex={-1}
      />
      <aside
        ref={drawerRef}
        className={`cart-drawer${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal={isOpen ? 'true' : undefined}
        aria-labelledby="cartDrawerTitle"
        aria-hidden={!isOpen}
        inert={!isOpen}
        tabIndex={-1}
      >
        <div className="cart-drawer-header">
          <h2 className="cart-title" id="cartDrawerTitle">
            <span>TU CARRITO</span>
            <span className="cart-badge">{String(count).padStart(2, '0')}</span>
          </h2>
          <div className="d-flex align-items-center gap-2">
            {cart.length > 0 && onClearCart && (
              <button
                type="button"
                className="cart-clear-btn"
                onClick={() => {
                  setPromoCode('')
                  setPromoMessage('')
                  setPromoValid(false)
                  onClearCart()
                }}
              >
                VACIAR
              </button>
            )}
            <button className="cart-close" type="button" onClick={onClose} aria-label="Cerrar carrito">
              ×
            </button>
          </div>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <p>EL CARRITO ESTÁ VACÍO</p>
              <span>EXPLORA LOS MODELOS Y ELEGÍ TU TALLE PARA SUMARLOS AL DROP.</span>
              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-dark cart-empty-cta"
                  onClick={() => {
                    onClose()
                    onNavigate('catalog')
                  }}
                >
                  EXPLORAR CATÁLOGO →
                </button>
              )}
            </div>
          ) : (
            cart.map((item) => {
              const key = `${item.slug || item.id}-${item.size}-${item.color || ''}`
              const atMaxStock = item.maxStock != null && item.qty >= item.maxStock
              const lowStock = item.maxStock != null && item.maxStock <= 5
              return (
                <article className="cart-item" key={key}>
                  <img src={item.image} alt={item.title} />
                  <div className="cart-item-content">
                    <div className="cart-item-heading">
                      <div>
                        <strong>{item.title}</strong>
                        <span>
                          {item.size}
                          {item.color ? ` · ${item.color}` : ''}
                        </span>
                        {item.qty > 1 && (
                          <span className="cart-item-unit">{formatPrice(item.price)} c/u</span>
                        )}
                        {(atMaxStock || lowStock) && (
                          <span className="cart-item-stock-tag">
                            {atMaxStock
                              ? `TOPE DE STOCK (${item.maxStock})`
                              : `MÁX. ${item.maxStock} DISP.`}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.slug || item.id, item.size, item.color)}
                        aria-label={`Eliminar ${item.title}`}
                      >
                        ×
                      </button>
                    </div>
                    <div className="cart-item-bottom">
                      <div className="quantity-control">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.slug || item.id, item.size, item.color, -1)}
                          aria-label={`Reducir cantidad de ${item.title}`}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          disabled={atMaxStock}
                          onClick={() => onUpdateQuantity(item.slug || item.id, item.size, item.color, 1)}
                          aria-label={`Aumentar cantidad de ${item.title}`}
                        >
                          +
                        </button>
                      </div>
                      <strong>{formatPrice(item.price * item.qty)}</strong>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </div>
        {cart.length > 0 && (
          <div className="cart-summary">
            <div className="promo-entry input-group">
              <input
                className="form-control"
                type="text"
                placeholder="CUPÓN (FIRST15, URBAN10, SNEAKER20)"
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value)}
                aria-label="Código de descuento"
              />
              <button type="button" className="btn btn-dark" onClick={() => applyPromo()} disabled={applying}>
                {applying ? '...' : 'APLICAR'}
              </button>
            </div>
            <div className="promo-suggestions" role="group" aria-label="Cupones disponibles">
              {PROMO_SUGGESTIONS.map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`promo-chip${appliedPromo?.code === code ? ' active' : ''}`}
                  disabled={applying}
                  onClick={() => applyPromo(code)}
                >
                  {code}
                </button>
              ))}
            </div>
            {promoMessage && (
              <p className={`promo-message${promoValid ? ' valid' : ''}`} role="status">
                {promoMessage}
              </p>
            )}
            <div className="cart-total-line">
              <span>SUBTOTAL</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {appliedPromo && discount > 0 && (
              <div className="cart-total-line discount-line">
                <span className="d-inline-flex align-items-center gap-2">
                  <span>
                    {appliedPromo.code} (
                    {appliedPromo.discountType === 'percentage'
                      ? `-${appliedPromo.discountValue}%`
                      : `-${formatPrice(appliedPromo.discountValue)}`}
                    )
                  </span>
                  {onClearPromo && (
                    <button
                      type="button"
                      className="promo-remove-btn"
                      onClick={() => {
                        setPromoCode('')
                        setPromoMessage('')
                        setPromoValid(false)
                        onClearPromo()
                      }}
                    >
                      Quitar ×
                    </button>
                  )}
                </span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="cart-total-line cart-grand-total">
              <strong>TOTAL</strong>
              <strong>{formatPrice(total)}</strong>
            </div>
            <button type="button" className="btn btn-dark checkout-button" onClick={onCheckout}>
              FINALIZAR COMPRA →
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
