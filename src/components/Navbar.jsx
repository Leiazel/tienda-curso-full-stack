import { useEffect, useRef, useState } from 'react'
import useFocusTrap from '../hooks/useFocusTrap.js'
import PromoBar from './PromoBar.jsx'

const desktopLinks = [
  { label: 'NOSOTROS', page: 'about' },
  { label: 'CATÁLOGO', page: 'catalog' },
  { label: 'CONTACTO', page: 'contact' },
]

const drawerLinks = [
  { label: 'INICIO', page: 'home', tag: 'DROP 04' },
  { label: 'NOSOTROS', page: 'about', tag: 'MANIFIESTO' },
  { label: 'CATÁLOGO', page: 'catalog', tag: 'TIENDA' },
  { label: 'CONTACTO', page: 'contact', tag: 'SOPORTE' },
]

export default function Navbar({
  activePage,
  cartCount,
  urbanMode,
  currentUser,
  onOpenAuth,
  onOpenCart,
  onToggleUrbanMode,
  onNavigate,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const drawerRef = useRef(null)

  useFocusTrap(drawerRef, mobileMenuOpen)
  const isAdmin = currentUser?.role === 'admin'
  const authLabel = currentUser ? (currentUser.firstName || 'CUENTA').toUpperCase() : 'INGRESAR'
  const navDesktopLinks = isAdmin
    ? [...desktopLinks, { label: 'ADMIN', page: 'admin', isAdminLink: true }]
    : desktopLinks
  const navDrawerLinks = isAdmin
    ? [...drawerLinks, { label: 'PANEL ADMIN', page: 'admin', tag: 'GESTIÓN EN VIVO' }]
    : drawerLinks

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [activePage])

  useEffect(() => {
    document.body.classList.toggle('nav-drawer-open', mobileMenuOpen)
    return () => document.body.classList.remove('nav-drawer-open')
  }, [mobileMenuOpen])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  function handleNavigate(event, targetPage) {
    setMobileMenuOpen(false)
    if (onNavigate) {
      event.preventDefault()
      onNavigate(targetPage)
    }
  }

  return (
    <>
      <div className="sticky-chrome">
        <PromoBar />
        <header id="mainNav" className="main-nav">
          <nav className="nav-links" aria-label="Navegación principal">
            {navDesktopLinks.map((link) => (
              <a
                className={`${activePage === link.page ? 'active' : ''}${link.isAdminLink ? ' nav-admin-link' : ''}`.trim()}
                href={`#${link.page}`}
                key={link.label}
                onClick={(e) => handleNavigate(e, link.page)}
                aria-current={activePage === link.page ? 'page' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            className={`mobile-menu-btn${mobileMenuOpen ? ' open' : ''}`}
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobileNavDrawer"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          >
            <span className="mobile-menu-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="mobile-menu-text">{mobileMenuOpen ? 'CERRAR' : 'MENÚ'}</span>
          </button>

          <a
            href="#home"
            className="nav-logo-pill"
            aria-label="Inicio L&D"
            onClick={(e) => handleNavigate(e, 'home')}
          >
            L&amp;D<sup>™</sup>
          </a>

          <div className="nav-right">
            <button
              type="button"
              className="nav-urban-btn"
              onClick={onToggleUrbanMode}
              aria-pressed={urbanMode}
            >
              <span className="urban-active-dot" aria-hidden="true" />
              <span className="nav-urban-full">{urbanMode ? 'MODO URBANO: ON' : 'MODO URBANO'}</span>
              <span className="nav-urban-short">{urbanMode ? 'URBANO: ON' : 'URBANO'}</span>
            </button>
            <button
              type="button"
              className="nav-auth-btn"
              onClick={onOpenAuth}
              aria-label={currentUser ? 'Ver mi cuenta y órdenes' : 'Iniciar sesión o registrarse'}
            >
              <span className={`auth-active-dot${currentUser ? ' active' : ''}`} aria-hidden="true" />
              <span className="nav-auth-label">{authLabel}</span>
            </button>
            <button
              type="button"
              className="nav-cart-btn"
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenCart?.()
              }}
              aria-label={`Abrir carrito, ${cartCount} productos`}
            >
              <span className="nav-cart-label">CARRITO:</span>
              <span className="nav-cart-count">{String(cartCount).padStart(2, '0')}</span>
            </button>
          </div>
        </header>
      </div>

      <div
        className={`mobile-nav-backdrop${mobileMenuOpen ? ' open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden={!mobileMenuOpen}
      />

      <aside
        ref={drawerRef}
        id="mobileNavDrawer"
        className={`mobile-nav-drawer${mobileMenuOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal={mobileMenuOpen ? 'true' : undefined}
        aria-label="Menú de navegación móvil"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        tabIndex={-1}
      >
        <div className="mobile-nav-header">
          <div className="mobile-nav-brand">
            <span className="mobile-nav-logo">L&amp;D™</span>
            <span className="mobile-nav-session">
              {currentUser ? `HOLA, ${authLabel}` : 'INVITADO · BS. AS.'}
            </span>
          </div>
          <button
            type="button"
            className="mobile-nav-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
          >
            ×
          </button>
        </div>

        <nav className="mobile-nav-links" aria-label="Navegación móvil">
          {navDrawerLinks.map((link) => {
            const isActive = activePage === link.page
            return (
              <a
                href={`#${link.page}`}
                key={link.page}
                className={`mobile-nav-link${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNavigate(e, link.page)}
              >
                <span className="mobile-nav-link-label">{link.label}</span>
                <span className="mobile-nav-link-tag">{link.tag}</span>
              </a>
            )
          })}
        </nav>

        <div className="mobile-nav-utilities">
          <button
            type="button"
            className="mobile-utility-btn mobile-utility-auth"
            onClick={() => {
              setMobileMenuOpen(false)
              onOpenAuth?.()
            }}
          >
            <span>{currentUser ? `MI CUENTA (${authLabel})` : 'INICIAR SESIÓN / REGISTRARSE'}</span>
            <span className="mobile-utility-arrow" aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className={`mobile-utility-btn mobile-utility-urban${urbanMode ? ' active' : ''}`}
            onClick={onToggleUrbanMode}
            aria-pressed={urbanMode}
          >
            <span>MODO URBANO</span>
            <span className="mobile-utility-pill">{urbanMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            className="mobile-utility-btn mobile-utility-cart"
            onClick={() => {
              setMobileMenuOpen(false)
              onOpenCart?.()
            }}
          >
            <span>VER TU CARRITO</span>
            <span className="mobile-utility-pill">{String(cartCount).padStart(2, '0')}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
