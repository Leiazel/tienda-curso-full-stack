import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { products as fallbackProducts } from './data/products.js'
import {
  apiRequest,
  findVariant,
  formatPrice,
  getColorImage,
  getDefaultAvailableSize,
  getProductColors,
  getStoredToken,
  loadStoredCart,
  normalizeProduct,
  saveStoredCart,
  setStoredToken,
} from './api/client.js'
import AuthModal from './components/AuthModal.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import CheckoutModal from './components/CheckoutModal.jsx'
import Footer from './components/Footer.jsx'
import MobileBottomNav from './components/MobileBottomNav.jsx'
import Navbar from './components/Navbar.jsx'
import QuickViewModal from './components/QuickViewModal.jsx'
import HomePage from './pages/HomePage.jsx'

const CatalogPage = lazy(() => import('./pages/CatalogPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))

const URBAN_MODE_STORAGE_KEY = 'ld_urban_mode_v1'

function getInitialUrbanMode() {
  if (typeof window === 'undefined') return false
  try {
    const saved = window.localStorage.getItem(URBAN_MODE_STORAGE_KEY)
    if (saved === 'true' || saved === '1') return true
    if (saved === 'false' || saved === '0') return false
  } catch {
    // Ignore storage read errors
  }
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

const pages = {
  home: HomePage,
  catalog: CatalogPage,
  about: AboutPage,
  contact: ContactPage,
  admin: AdminPage,
}

const PAGE_TITLES = {
  home: 'L&D™ — Elegí L&D',
  catalog: 'Catálogo — L&D™',
  about: 'Nosotros — L&D™',
  contact: 'Contacto — L&D™',
  admin: 'Panel Admin — L&D™',
}

export default function App({ page = 'home' }) {
  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.toLowerCase().replace('#', '')
    if (hash === 'catalog' || hash === 'catalogo' || hash === 'tienda') return 'catalog'
    if (hash === 'contact' || hash === 'contacto') return 'contact'
    if (hash === 'about' || hash === 'nosotros') return 'about'
    if (hash === 'admin' || hash === 'panel') return 'admin'
    return page || 'home'
  })

  const [products, setProducts] = useState(() => fallbackProducts.map(normalizeProduct))
  const [cart, setCart] = useState(() => loadStoredCart())
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [isCartOpen, setCartOpen] = useState(false)
  const [isAuthOpen, setAuthOpen] = useState(false)
  const [authInitialTab, setAuthInitialTab] = useState('login')
  const [pendingClaimOrder, setPendingClaimOrder] = useState(null)
  const [isCheckoutOpen, setCheckoutOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [urbanMode, setUrbanMode] = useState(getInitialUrbanMode)
  const [currentUser, setCurrentUser] = useState(null)
  const [googleClientId, setGoogleClientId] = useState(null)
  const [isOfflineCatalog, setIsOfflineCatalog] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()
  const Page = pages[currentPage] ?? HomePage

  const showToast = useCallback((message, options = null) => {
    const payload = typeof message === 'string'
      ? {
          message,
          actionLabel: options?.actionLabel || null,
          onAction: options?.onAction || null,
        }
      : message
    setToast(payload)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), options?.duration || 3200)
  }, [])

  const loadProducts = useCallback(async () => {
    try {
      const data = await apiRequest('/api/products?limit=50')
      const items = Array.isArray(data?.items) ? data.items : []
      if (items.length > 0) {
        const normalized = items.map(normalizeProduct)
        setProducts(normalized)
        setCart((prevCart) =>
          prevCart
            .map((item) => {
              const liveProduct = normalized.find((p) => (p.slug || p.id) === (item.slug || item.id))
              if (!liveProduct) return item
              const variant = findVariant(liveProduct, item.size, item.color)
              if (!variant) return item
              if (variant.stock <= 0) return null
              return {
                ...item,
                id: liveProduct.id,
                variantId: variant.id ?? item.variantId,
                price: variant.priceOverride ?? liveProduct.price,
                maxStock: variant.stock,
                qty: Math.min(item.qty, variant.stock),
              }
            })
            .filter(Boolean),
        )
      }
      setIsOfflineCatalog(false)
    } catch {
      // Keep fallback products if backend is offline
      setIsOfflineCatalog(true)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    const token = getStoredToken()
    if (token) {
      apiRequest('/api/auth/me', { token })
        .then((data) => {
          if (data?.user) setCurrentUser(data.user)
          else setStoredToken(null)
        })
        .catch(() => setStoredToken(null))
    }

    apiRequest('/api/auth/config')
      .then((cfg) => setGoogleClientId(cfg?.googleEnabled ? cfg.googleClientId : null))
      .catch(() => setGoogleClientId(null))
  }, [])

  useEffect(() => {
    saveStoredCart(cart)
  }, [cart])

  function navigate(targetPage) {
    setCurrentPage(targetPage)
    window.location.hash = targetPage
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase().replace('#', '')
      let matched = false
      if (hash === 'catalog' || hash === 'catalogo' || hash === 'tienda') {
        setCurrentPage('catalog')
        matched = true
      } else if (hash === 'contact' || hash === 'contacto') {
        setCurrentPage('contact')
        matched = true
      } else if (hash === 'about' || hash === 'nosotros') {
        setCurrentPage('about')
        matched = true
      } else if (hash === 'admin' || hash === 'panel') {
        setCurrentPage('admin')
        matched = true
      } else if (hash === '' || hash === 'home' || hash === 'inicio') {
        setCurrentPage('home')
        matched = true
      }
      if (matched) window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage] || PAGE_TITLES.home
  }, [currentPage])

  useEffect(() => {
    document.body.classList.toggle('urban-mode', urbanMode)
    return () => document.body.classList.remove('urban-mode')
  }, [urbanMode])

  useEffect(() => {
    const handleScroll = () => {
      const nav = document.getElementById('mainNav')
      const hero = document.getElementById('hero')
      if (nav) nav.classList.toggle('scrolled', !hero || window.scrollY >= hero.offsetHeight - 90)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [currentPage])

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setQuickViewProduct(null)
        setCartOpen(false)
        setAuthOpen(false)
        setCheckoutOpen(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function addToCart(product, size, color = null) {
    if (!product || product.inStock === false) return
    const colors = getProductColors(product)
    const resolvedColor = color || (colors.length > 0 ? colors[0].color : null)
    const resolvedSize = size || getDefaultAvailableSize(product, resolvedColor)
    const variant = findVariant(product, resolvedSize, resolvedColor)

    if (variant && variant.stock <= 0) {
      showToast(`TALLE ${resolvedSize} SIN STOCK`)
      return
    }

    let limitHit = false
    setCart((currentCart) => {
      const slug = product.slug || product.id
      const existing = currentCart.find(
        (item) =>
          (item.slug || item.id) === slug &&
          item.size === resolvedSize &&
          (item.color || null) === resolvedColor,
      )
      if (existing) {
        if (variant && existing.qty >= variant.stock) {
          limitHit = true
          return currentCart
        }
        return currentCart.map((item) =>
          (item.slug || item.id) === slug &&
          item.size === resolvedSize &&
          (item.color || null) === resolvedColor
            ? { ...item, qty: item.qty + 1 }
            : item,
        )
      }
      return [
        ...currentCart,
        {
          id: product.id,
          slug,
          variantId: variant?.id ?? null,
          color: resolvedColor,
          title: product.title,
          subtitle: product.subtitle,
          price: variant?.priceOverride ?? product.price,
          image: getColorImage(product, resolvedColor) || product.image,
          size: resolvedSize,
          maxStock: variant ? variant.stock : null,
          qty: 1,
        },
      ]
    })

    if (limitHit) {
      showToast(`STOCK MÁXIMO ALCANZADO (${variant.stock})`)
    } else {
      const label = resolvedColor ? `${resolvedSize} · ${resolvedColor}` : resolvedSize
      showToast(`AGREGADO ${product.title} (${label})`, {
        actionLabel: 'VER CARRITO →',
        onAction: () => {
          setToast(null)
          setCartOpen(true)
        },
      })
    }
  }

  function updateQuantity(slugOrId, size, color, delta) {
    setCart((currentCart) => {
      const next = currentCart
        .map((item) => {
          if (
            (item.slug || item.id) !== slugOrId ||
            item.size !== size ||
            (item.color || null) !== (color || null)
          ) {
            return item
          }
          const nextQty = item.qty + delta
          if (item.maxStock != null && nextQty > item.maxStock) {
            showToast(`SOLO ${item.maxStock} EN STOCK PARA ${item.size}`)
            return item
          }
          return { ...item, qty: nextQty }
        })
        .filter((item) => item.qty > 0)
      if (next.length === 0) setAppliedPromo(null)
      return next
    })
  }

  function removeItem(slugOrId, size, color) {
    setCart((currentCart) => {
      const next = currentCart.filter(
        (item) =>
          (item.slug || item.id) !== slugOrId ||
          item.size !== size ||
          (item.color || null) !== (color || null),
      )
      if (next.length === 0) setAppliedPromo(null)
      return next
    })
  }

  const subtotal = Math.round(cart.reduce((sum, item) => sum + item.price * item.qty, 0))
  let discount = 0
  if (appliedPromo && subtotal > 0) {
    if (appliedPromo.discountType === 'percentage') {
      discount = Math.round(subtotal * (appliedPromo.discountValue / 100))
    } else if (appliedPromo.discountType === 'fixed') {
      discount = Math.min(subtotal, appliedPromo.discountValue)
    } else {
      discount = Math.min(subtotal, appliedPromo.discountAmount || 0)
    }
  }
  const total = Math.max(0, Math.round(subtotal - discount))

  useEffect(() => {
    if (
      appliedPromo &&
      appliedPromo.minOrderAmount > 0 &&
      subtotal > 0 &&
      subtotal < appliedPromo.minOrderAmount
    ) {
      const code = appliedPromo.code
      const min = appliedPromo.minOrderAmount
      setAppliedPromo(null)
      showToast(`CUPÓN ${code} QUITADO (MÍN. ${formatPrice(min)})`)
    }
  }, [subtotal, appliedPromo, showToast])

  async function handleApplyPromo(rawCode) {
    const code = rawCode.trim().toUpperCase()
    if (!code) {
      setAppliedPromo(null)
      return { valid: false, message: 'INGRESÁ UN CÓDIGO (FIRST15, URBAN10, SNEAKER20)' }
    }
    try {
      const result = await apiRequest('/api/promo-codes/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal }),
      })
      setAppliedPromo({
        code: result.code,
        discountType: result.discountType,
        discountValue: result.discountValue,
        discountAmount: result.discountAmount,
        minOrderAmount: Number(result.minOrderAmount || 0),
      })
      const label =
        result.discountType === 'percentage'
          ? `${result.discountValue}% OFF`
          : `${formatPrice(result.discountValue)} OFF`
      return { valid: true, message: `✓ "${result.code}" APLICADO (${label})` }
    } catch (err) {
      setAppliedPromo(null)
      return { valid: false, message: `✕ ${(err.message || 'CÓDIGO INVÁLIDO').toUpperCase()}` }
    }
  }

  function handleClearPromo() {
    setAppliedPromo(null)
    showToast('CUPÓN QUITADO')
  }

  function handleClearCart() {
    setCart([])
    setAppliedPromo(null)
    showToast('CARRITO VACIADO')
  }

  function handleOpenCheckout() {
    if (cart.length === 0) {
      showToast('AGREGÁ UN PRODUCTO PRIMERO')
      return
    }
    setCartOpen(false)
    setCheckoutOpen(true)
  }

  async function handleOrderConfirmed() {
    setCart([])
    setAppliedPromo(null)
    await loadProducts()
  }

  const handleAuthSuccess = useCallback(
    async (user, token, message) => {
      setCurrentUser(user)
      setStoredToken(token)

      if (pendingClaimOrder?.orderNumber) {
        const orderToClaim = pendingClaimOrder
        setPendingClaimOrder(null)
        try {
          await apiRequest(`/api/orders/${encodeURIComponent(orderToClaim.orderNumber)}/claim`, {
            method: 'POST',
            token,
            body: JSON.stringify({ email: orderToClaim.customerEmail }),
          })
          showToast(`✓ ORDEN #${orderToClaim.orderNumber} ASOCIADA A TU CUENTA`, {
            duration: 4200,
          })
          return { claimedOrderNumber: orderToClaim.orderNumber }
        } catch (err) {
          showToast(
            err.message
              ? `SESIÓN INICIADA (${err.message.toUpperCase()})`
              : message || 'SESIÓN INICIADA',
            { duration: 4200 },
          )
          return { claimedOrderNumber: null }
        }
      }

      if (message) showToast(message)
      return { claimedOrderNumber: null }
    },
    [pendingClaimOrder, showToast],
  )

  function handleLogout() {
    setCurrentUser(null)
    setStoredToken(null)
    showToast('SESIÓN CERRADA')
  }

  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0)
  const pageProducts = currentPage === 'home' ? products.slice(0, 4) : products

  return (
    <>
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <Navbar
        activePage={currentPage}
        cartCount={cartCount}
        urbanMode={urbanMode}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onToggleUrbanMode={() => {
          setUrbanMode((current) => {
            const next = !current
            try {
              window.localStorage.setItem(URBAN_MODE_STORAGE_KEY, String(next))
            } catch {
              // Ignore storage write errors
            }
            showToast(next ? 'MODO NOCHE URBANO ACTIVADO' : 'MODO CLARO EDITORIAL')
            return next
          })
        }}
        onNavigate={navigate}
      />
      <Suspense
        fallback={
          <main
            id="main-content"
            tabIndex={-1}
            className="page-suspense-fallback"
            role="status"
            aria-live="polite"
          >
            <span>CARGANDO SECCIÓN...</span>
          </main>
        }
      >
        <Page
          products={pageProducts}
          isOffline={isOfflineCatalog}
          currentUser={currentUser}
          onAddToCart={addToCart}
          onQuickView={setQuickViewProduct}
          onCatalogChanged={loadProducts}
          onOpenAuth={() => setAuthOpen(true)}
          onToast={showToast}
          onNavigate={navigate}
        />
      </Suspense>
      <Footer onNavigate={navigate} />
      <MobileBottomNav
        activePage={currentPage}
        cartCount={cartCount}
        currentUser={currentUser}
        onNavigate={navigate}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
      />
      <CartDrawer
        cart={cart}
        isOpen={isCartOpen}
        appliedPromo={appliedPromo}
        subtotal={subtotal}
        discount={discount}
        total={total}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemove={removeItem}
        onApplyPromo={handleApplyPromo}
        onClearPromo={handleClearPromo}
        onClearCart={handleClearCart}
        onNavigate={navigate}
        onCheckout={handleOpenCheckout}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        cart={cart}
        appliedPromo={appliedPromo}
        subtotal={subtotal}
        discount={discount}
        total={total}
        currentUser={currentUser}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
        onEditCart={() => {
          setCheckoutOpen(false)
          setCartOpen(true)
        }}
        onOpenAuth={(orderOrTab, maybeTab) => {
          if (orderOrTab && typeof orderOrTab === 'object' && orderOrTab.orderNumber) {
            setPendingClaimOrder({
              orderNumber: orderOrTab.orderNumber,
              customerEmail: orderOrTab.customerEmail || '',
              customerName: orderOrTab.customerName || '',
            })
            setAuthInitialTab(maybeTab === 'register' ? 'register' : 'login')
          } else {
            setAuthInitialTab('login')
          }
          setCheckoutOpen(false)
          setAuthOpen(true)
        }}
        onViewOrders={() => {
          setCheckoutOpen(false)
          setAuthOpen(true)
        }}
      />
      <AuthModal
        isOpen={isAuthOpen}
        currentUser={currentUser}
        googleClientId={googleClientId}
        initialTab={authInitialTab}
        pendingClaimOrder={pendingClaimOrder}
        onClose={() => {
          setAuthOpen(false)
          setPendingClaimOrder(null)
          setAuthInitialTab('login')
        }}
        onAuthSuccess={handleAuthSuccess}
        onOpenAdmin={() => {
          setAuthOpen(false)
          navigate('admin')
        }}
        onLogout={handleLogout}
      />
      <div className={`toast-banner${toast ? ' show' : ''}`} role="status" aria-live="polite">
        <span>{toast?.message || ''}</span>
        {toast?.actionLabel && toast?.onAction && (
          <button
            type="button"
            className="toast-action-btn"
            onClick={toast.onAction}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </>
  )
}
