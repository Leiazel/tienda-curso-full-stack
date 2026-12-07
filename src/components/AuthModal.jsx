import { useEffect, useRef, useState } from 'react'
import { apiRequest, extractFieldErrors, formatPrice } from '../api/client.js'
import useFocusTrap from '../hooks/useFocusTrap.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthModal({
  isOpen,
  currentUser,
  googleClientId,
  initialTab = 'login',
  pendingClaimOrder = null,
  onClose,
  onAuthSuccess,
  onOpenAdmin,
  onLogout,
}) {
  const [tab, setTab] = useState(initialTab)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [expandedOrderNumber, setExpandedOrderNumber] = useState(null)
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0)
  const googleContainerRef = useRef(null)
  const submittingRef = useRef(false)
  const dialogRef = useRef(null)

  useFocusTrap(dialogRef, isOpen)

  useEffect(() => {
    if (isOpen && !currentUser) {
      setTab(initialTab === 'register' ? 'register' : 'login')
    }
  }, [isOpen, initialTab, currentUser])

  useEffect(() => {
    if (!isOpen) {
      setShowLoginPassword(false)
      setShowRegisterPassword(false)
      setShowConfirmPassword(false)
      setExpandedOrderNumber(null)
      return
    }
    setError('')
    setFieldErrors({})
    submittingRef.current = false
    if (currentUser) {
      setLoadingOrders(true)
      apiRequest('/api/orders/my-orders')
        .then((data) => setOrders(Array.isArray(data?.items) ? data.items : []))
        .catch(() => setOrders([]))
        .finally(() => setLoadingOrders(false))
    }
  }, [isOpen, currentUser, ordersRefreshKey])

  function clearFieldError(name) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  useEffect(() => {
    if (!isOpen || currentUser || !googleClientId) return

    const renderGoogle = () => {
      if (!window.google?.accounts?.id || !googleContainerRef.current) return false
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response?.credential) {
            setError('No se recibió el token de Google.')
            return
          }
          try {
            const result = await apiRequest('/api/auth/google', {
              method: 'POST',
              body: JSON.stringify({ credential: response.credential }),
            })
            const authOutcome = await onAuthSuccess(
              result.user,
              result.token,
              `SESIÓN CON GOOGLE ACTIVA — HOLA ${(result.user.firstName || '').toUpperCase()}`,
            )
            if (authOutcome?.claimedOrderNumber) {
              setExpandedOrderNumber(authOutcome.claimedOrderNumber)
              setOrdersRefreshKey((k) => k + 1)
            } else {
              onClose()
            }
          } catch (err) {
            setError(err.message || 'No se pudo iniciar sesión con Google.')
          }
        },
      })
      googleContainerRef.current.innerHTML = ''
      window.google.accounts.id.renderButton(googleContainerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'continue_with',
        width: 280,
      })
      return true
    }

    if (!renderGoogle()) {
      let attempts = 0
      const timer = window.setInterval(() => {
        attempts += 1
        if (renderGoogle() || attempts >= 20) window.clearInterval(timer)
      }, 300)
      return () => window.clearInterval(timer)
    }
  }, [isOpen, currentUser, googleClientId, onAuthSuccess, onClose])

  if (!isOpen) return null

  async function handleLogin(event) {
    event.preventDefault()
    if (submittingRef.current || submitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')

    const errors = {}
    if (!email || !EMAIL_REGEX.test(email)) errors.email = 'Ingresá un email válido.'
    if (!password || password.length < 6) errors.password = 'La contraseña debe tener al menos 6 caracteres.'
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setError('Revisá tus credenciales antes de continuar.')
      return
    }

    setError('')
    setFieldErrors({})
    submittingRef.current = true
    setSubmitting(true)
    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      form?.reset()
      const authOutcome = await onAuthSuccess(
        result.user,
        result.token,
        `BIENVENIDO, ${(result.user.firstName || 'MEMBER').toUpperCase()}`,
      )
      if (authOutcome?.claimedOrderNumber) {
        setExpandedOrderNumber(authOutcome.claimedOrderNumber)
        setOrdersRefreshKey((k) => k + 1)
      } else {
        onClose()
      }
    } catch (err) {
      const apiFieldErrors = extractFieldErrors(err)
      if (Object.keys(apiFieldErrors).length > 0) setFieldErrors(apiFieldErrors)
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    if (submittingRef.current || submitting) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const firstName = String(formData.get('firstName') || '').trim()
    const lastName = String(formData.get('lastName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const phone = String(formData.get('phone') || '').trim() || undefined
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    const errors = {}
    if (!firstName || firstName.length < 2) errors.firstName = 'Mínimo 2 caracteres.'
    if (!lastName || lastName.length < 2) errors.lastName = 'Mínimo 2 caracteres.'
    if (!email || !EMAIL_REGEX.test(email)) errors.email = 'Ingresá un email válido.'
    if (!password || password.length < 6) errors.password = 'Mínimo 6 caracteres.'
    if (confirmPassword !== password) errors.confirmPassword = 'Las contraseñas no coinciden.'
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setError('Completá los campos obligatorios para crear tu cuenta.')
      return
    }

    setError('')
    setFieldErrors({})
    submittingRef.current = true
    setSubmitting(true)
    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName, email, phone, password }),
      })
      form?.reset()
      const authOutcome = await onAuthSuccess(
        result.user,
        result.token,
        `CUENTA CREADA — HOLA ${(result.user.firstName || '').toUpperCase()}`,
      )
      if (authOutcome?.claimedOrderNumber) {
        setExpandedOrderNumber(authOutcome.claimedOrderNumber)
        setOrdersRefreshKey((k) => k + 1)
      } else {
        onClose()
      }
    } catch (err) {
      const apiFieldErrors = extractFieldErrors(err)
      if (Object.keys(apiFieldErrors).length > 0) setFieldErrors(apiFieldErrors)
      setError(err.message || 'No se pudo registrar la cuenta.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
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
        className="modal-card modal-card-single modal-card-narrow"
        role="dialog"
        aria-modal="true"
        aria-labelledby="authModalTitle"
        tabIndex={-1}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar cuenta">
          ×
        </button>

        {currentUser ? (
          <div className="modal-panel">
            <span className="modal-eyebrow modal-eyebrow-pink">SESIÓN ACTIVA // L&amp;D™ MEMBER</span>
            <h2 id="authModalTitle" className="modal-panel-title">
              {`${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'USUARIO'}
            </h2>
            <p className="modal-panel-sub">{currentUser.email}</p>

            {currentUser.role === 'admin' && onOpenAdmin && (
              <button
                type="button"
                className="btn btn-dark modal-add-button mb-3"
                onClick={onOpenAdmin}
              >
                ABRIR PANEL DE ADMINISTRADOR →
              </button>
            )}

            <div className="orders-block">
              <h3 className="orders-title">MIS ÓRDENES</h3>
              <div className="orders-list">
                {loadingOrders ? (
                  <p className="orders-empty">Cargando tus órdenes...</p>
                ) : orders.length === 0 ? (
                  <p className="orders-empty">Todavía no realizaste compras con esta cuenta.</p>
                ) : (
                  orders.map((order) => {
                    const isExpanded = expandedOrderNumber === order.orderNumber
                    return (
                      <div className="order-item-card" key={order.orderNumber}>
                        <div className="order-item-top">
                          <strong>#{order.orderNumber}</strong>
                          <span className="order-item-price">{formatPrice(order.total)}</span>
                        </div>
                        <div className="order-item-meta">
                          <span>ESTADO: {String(order.status || 'confirmed').toUpperCase()}</span>
                          <span className="d-inline-flex align-items-center gap-2">
                            <span>{order.items?.length || 0} ÍTEM(S)</span>
                            <button
                              type="button"
                              className="order-expand-btn"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedOrderNumber((curr) =>
                                  curr === order.orderNumber ? null : order.orderNumber,
                                )
                              }
                            >
                              {isExpanded ? 'OCULTAR' : 'VER DETALLE'}
                            </button>
                          </span>
                        </div>
                        {isExpanded && (
                          <div className="order-detail-items">
                            {(order.items || []).map((item, idx) => (
                              <div
                                className="order-detail-row"
                                key={item.id || `${order.orderNumber}-${idx}`}
                              >
                                <div>
                                  <strong>{item.productName}</strong>
                                  <span>
                                    {item.size}
                                    {item.color ? ` · ${item.color}` : ''} × {item.quantity}
                                  </span>
                                </div>
                                <strong>{formatPrice(item.lineTotal)}</strong>
                              </div>
                            ))}
                            {order.discountAmount > 0 && (
                              <div className="order-detail-meta-row">
                                <span>DESCUENTO ({order.promoCode || 'PROMO'})</span>
                                <span>-{formatPrice(order.discountAmount)}</span>
                              </div>
                            )}
                            {order.shippingAddress && (
                              <div className="order-detail-meta-row">
                                <span>ENVÍO</span>
                                <span>
                                  {order.shippingAddress}
                                  {order.shippingCity ? `, ${order.shippingCity}` : ''}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-outline-dark modal-add-button"
              onClick={() => {
                onLogout()
                onClose()
              }}
            >
              CERRAR SESIÓN
            </button>
          </div>
        ) : (
          <div className="modal-panel">
            <span className="modal-eyebrow">L&amp;D™ MEMBER ACCESS // DROP 04</span>
            <h2 id="authModalTitle" className="modal-panel-title">TU CUENTA</h2>

            {pendingClaimOrder?.orderNumber && (
              <div className="auth-claim-banner" role="status">
                <strong>ORDEN #{pendingClaimOrder.orderNumber} LISTA PARA ASOCIAR</strong>
                <span>
                  Ingresá o creá tu cuenta y la vinculamos automáticamente a tu historial de compras.
                </span>
              </div>
            )}

            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                className={`auth-tab${tab === 'login' ? ' active' : ''}`}
                onClick={() => {
                  setTab('login')
                  setError('')
                  setFieldErrors({})
                }}
              >
                INICIAR SESIÓN
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'register'}
                className={`auth-tab${tab === 'register' ? ' active' : ''}`}
                onClick={() => {
                  setTab('register')
                  setError('')
                  setFieldErrors({})
                }}
              >
                CREAR CUENTA
              </button>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                {error}
              </div>
            )}

            {tab === 'login' ? (
              <form className="brutal-modal-form" noValidate onSubmit={handleLogin}>
                <fieldset disabled={submitting} className="brutal-modal-form border-0 p-0 m-0">
                  <div>
                    <label className="form-label" htmlFor="loginEmail">EMAIL</label>
                    <input
                      id="loginEmail"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                      required
                      defaultValue={pendingClaimOrder?.customerEmail || ''}
                      placeholder="cliente@ldstore.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'loginEmailError' : undefined}
                      onChange={() => clearFieldError('email')}
                    />
                    {fieldErrors.email && (
                      <div id="loginEmailError" className="invalid-feedback d-block">
                        {fieldErrors.email}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="form-label" htmlFor="loginPassword">CONTRASEÑA</label>
                    <div className="password-field-wrap">
                      <input
                        id="loginPassword"
                        name="password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                        required
                        minLength={6}
                        placeholder="••••••••"
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={fieldErrors.password ? 'loginPasswordError' : undefined}
                        onChange={() => clearFieldError('password')}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-pressed={showLoginPassword}
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                      >
                        {showLoginPassword ? 'OCULTAR' : 'VER'}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <div id="loginPasswordError" className="invalid-feedback d-block">
                        {fieldErrors.password}
                      </div>
                    )}
                  </div>
                  <button type="submit" className="btn btn-dark modal-add-button" disabled={submitting}>
                    {submitting ? 'INGRESANDO...' : 'INGRESAR →'}
                  </button>
                </fieldset>
              </form>
            ) : (
              <form className="brutal-modal-form" noValidate onSubmit={handleRegister}>
                <fieldset disabled={submitting} className="brutal-modal-form border-0 p-0 m-0">
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label" htmlFor="registerFirstName">NOMBRE *</label>
                      <input
                        id="registerFirstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        className={`form-control${fieldErrors.firstName ? ' is-invalid' : ''}`}
                        required
                        minLength={2}
                        defaultValue={(pendingClaimOrder?.customerName || '').split(' ')[0] || ''}
                        placeholder="Ludmila"
                        aria-invalid={Boolean(fieldErrors.firstName)}
                        aria-describedby={fieldErrors.firstName ? 'registerFirstNameError' : undefined}
                        onChange={() => clearFieldError('firstName')}
                      />
                      {fieldErrors.firstName && (
                        <div id="registerFirstNameError" className="invalid-feedback d-block">
                          {fieldErrors.firstName}
                        </div>
                      )}
                    </div>
                    <div className="col-6">
                      <label className="form-label" htmlFor="registerLastName">APELLIDO *</label>
                      <input
                        id="registerLastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        className={`form-control${fieldErrors.lastName ? ' is-invalid' : ''}`}
                        required
                        minLength={2}
                        defaultValue={(pendingClaimOrder?.customerName || '').split(' ').slice(1).join(' ') || ''}
                        placeholder="Ramírez"
                        aria-invalid={Boolean(fieldErrors.lastName)}
                        aria-describedby={fieldErrors.lastName ? 'registerLastNameError' : undefined}
                        onChange={() => clearFieldError('lastName')}
                      />
                      {fieldErrors.lastName && (
                        <div id="registerLastNameError" className="invalid-feedback d-block">
                          {fieldErrors.lastName}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="form-label" htmlFor="registerEmail">EMAIL *</label>
                    <input
                      id="registerEmail"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                      required
                      defaultValue={pendingClaimOrder?.customerEmail || ''}
                      placeholder="tu@email.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'registerEmailError' : undefined}
                      onChange={() => clearFieldError('email')}
                    />
                    {fieldErrors.email && (
                      <div id="registerEmailError" className="invalid-feedback d-block">
                        {fieldErrors.email}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="form-label" htmlFor="registerPhone">TELÉFONO (OPCIONAL)</label>
                    <input
                      id="registerPhone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={`form-control${fieldErrors.phone ? ' is-invalid' : ''}`}
                      placeholder="+54 11 5555-1234"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'registerPhoneError' : undefined}
                      onChange={() => clearFieldError('phone')}
                    />
                    {fieldErrors.phone && (
                      <div id="registerPhoneError" className="invalid-feedback d-block">
                        {fieldErrors.phone}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="form-label" htmlFor="registerPassword">CONTRASEÑA (MÍN. 6) *</label>
                    <div className="password-field-wrap">
                      <input
                        id="registerPassword"
                        name="password"
                        type={showRegisterPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                        required
                        minLength={6}
                        placeholder="Mínimo 6 caracteres"
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={fieldErrors.password ? 'registerPasswordError' : undefined}
                        onChange={() => clearFieldError('password')}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-pressed={showRegisterPassword}
                        onClick={() => setShowRegisterPassword((prev) => !prev)}
                      >
                        {showRegisterPassword ? 'OCULTAR' : 'VER'}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <div id="registerPasswordError" className="invalid-feedback d-block">
                        {fieldErrors.password}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="form-label" htmlFor="registerConfirmPassword">REPETIR CONTRASEÑA *</label>
                    <div className="password-field-wrap">
                      <input
                        id="registerConfirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className={`form-control${fieldErrors.confirmPassword ? ' is-invalid' : ''}`}
                        required
                        minLength={6}
                        placeholder="Repetí tu contraseña"
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={
                          fieldErrors.confirmPassword ? 'registerConfirmPasswordError' : undefined
                        }
                        onChange={() => clearFieldError('confirmPassword')}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-pressed={showConfirmPassword}
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                      >
                        {showConfirmPassword ? 'OCULTAR' : 'VER'}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <div id="registerConfirmPasswordError" className="invalid-feedback d-block">
                        {fieldErrors.confirmPassword}
                      </div>
                    )}
                  </div>
                  <button type="submit" className="btn btn-dark modal-add-button" disabled={submitting}>
                    {submitting ? 'CREANDO CUENTA...' : 'CREAR CUENTA →'}
                  </button>
                </fieldset>
              </form>
            )}

            <div className="google-auth-box">
              <p className="google-auth-label">O CONTINUÁ CON GOOGLE</p>
              <div ref={googleContainerRef} className="d-flex justify-content-center" />
              {!googleClientId && (
                <p className="google-auth-hint">
                  Para activar el botón de Google, agregá <code>GOOGLE_CLIENT_ID</code> en <code>.env</code>.
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
