export default function MobileBottomNav({
  activePage,
  cartCount,
  currentUser,
  onNavigate,
  onOpenAuth,
  onOpenCart,
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navegación rápida móvil">
      <button
        type="button"
        className={`mobile-bottom-item${activePage === 'home' ? ' active' : ''}`}
        aria-current={activePage === 'home' ? 'page' : undefined}
        onClick={() => onNavigate?.('home')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
        </svg>
        <span>INICIO</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-item${activePage === 'catalog' ? ' active' : ''}`}
        aria-current={activePage === 'catalog' ? 'page' : undefined}
        onClick={() => onNavigate?.('catalog')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7.5" height="7.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" />
        </svg>
        <span>TIENDA</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-item${activePage === 'lookbook' ? ' active' : ''}`}
        aria-current={activePage === 'lookbook' ? 'page' : undefined}
        onClick={() => onNavigate?.('lookbook')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="M21 15l-5-4.5L9 19" />
        </svg>
        <span>LOOKS</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-item${currentUser ? ' has-session' : ''}`}
        onClick={() => onOpenAuth?.()}
        aria-label={currentUser ? 'Mi cuenta y órdenes' : 'Iniciar sesión'}
      >
        <span className="mobile-bottom-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20c1.4-3.8 4.4-5.5 7.5-5.5s6.1 1.7 7.5 5.5" />
          </svg>
          {currentUser && <span className="mobile-bottom-dot" aria-hidden="true" />}
        </span>
        <span>CUENTA</span>
      </button>

      <button
        type="button"
        className="mobile-bottom-item"
        onClick={() => onOpenCart?.()}
        aria-label={`Abrir carrito, ${cartCount} productos`}
      >
        <span className="mobile-bottom-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 7h15l-1.5 8.5H7.5L6 7z" />
            <path d="M6 7L5 3.5H2.5" />
            <circle cx="9.5" cy="19.5" r="1.2" />
            <circle cx="17.5" cy="19.5" r="1.2" />
          </svg>
          {cartCount > 0 && <span className="mobile-bottom-badge">{cartCount}</span>}
        </span>
        <span>CARRITO</span>
      </button>
    </nav>
  )
}
