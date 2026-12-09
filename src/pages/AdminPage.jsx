import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest, formatPrice } from '../api/client.js'
import '../styles/Admin.css'

const STATUS_META = {
  pending: { label: 'PENDIENTE', tone: 'pending' },
  confirmed: { label: 'CONFIRMADA', tone: 'confirmed' },
  paid: { label: 'PAGADA', tone: 'paid' },
  shipped: { label: 'ENVIADA', tone: 'shipped' },
  delivered: { label: 'ENTREGADA', tone: 'delivered' },
  cancelled: { label: 'CANCELADA', tone: 'cancelled' },
}

const PAYMENT_LABELS = {
  mercadopago: 'Mercado Pago',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  cash: 'Efectivo',
}

const ORDER_FILTERS = [
  { id: 'all', label: 'TODAS' },
  { id: 'pending_group', label: 'PENDIENTES' },
  { id: 'paid_group', label: 'PAGADAS / COMPLETADAS' },
  { id: 'pending', label: 'SOLO PENDING' },
  { id: 'confirmed', label: 'CONFIRMADAS' },
  { id: 'paid', label: 'SOLO PAGADAS' },
  { id: 'shipped', label: 'ENVIADAS' },
  { id: 'delivered', label: 'ENTREGADAS' },
  { id: 'cancelled', label: 'CANCELADAS' },
]

const LOCAL_IMAGE_PRESETS = [
  { label: 'Hoodie Nocturne (De Paul)', value: '/images/products/ld-hoodie-01-depaul.jpg' },
  { label: 'Sneaker Concrete DP7', value: '/images/products/ld-sneaker-05-depaul.jpg' },
  { label: 'Varsity Bomber Rooftop', value: '/images/products/ld-bomber-04-depaul.jpg' },
  { label: 'Cargo Pants Underpass', value: '/images/products/ld-cargo-02-depaul.jpg' },
  { label: 'Acid Tee 07', value: '/images/products/ld-tee-03-depaul.jpg' },
  { label: 'Neon Pulse Pink', value: '/images/products/ld-neon-pulse-pink.jpg' },
  { label: 'Neon Pulse Blue', value: '/images/products/ld-neon-pulse-blue.jpg' },
  { label: 'Asphalt Chunky Runner', value: '/images/products/ld-runner-asphalt.jpg' },
  { label: 'Monolith High-Top', value: '/images/products/ld-monolith-hightop.jpg' },
  { label: 'Chalk Court Low', value: '/images/products/ld-chalk-court.jpg' },
  { label: 'Moss Terrain Low', value: '/images/products/ld-moss-terrain.jpg' },
  { label: 'Utility Bag & Beanie Set', value: '/images/products/ld-utility-06-set.jpg' },
  { label: 'Carpenter Denim', value: '/images/products/ld-denim-09-carpenter.jpg' },
  { label: 'Technical 6-Panel Cap', value: '/images/products/ld-cap-10-tech.jpg' },
]

const SIZE_PRESETS = {
  apparel: ['S', 'M', 'L', 'XL'],
  footwear: ['US 8', 'US 9', 'US 9.5', 'US 10', 'US 11', 'US 12'],
  accessory: ['ONE SIZE'],
}

function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminPage({
  currentUser,
  onOpenAuth,
  onCatalogChanged,
  onToast,
  onNavigate,
}) {
  const isAdmin = currentUser?.role === 'admin'

  const [activeTab, setActiveTab] = useState('metrics')
  const [metrics, setMetrics] = useState(null)
  const [orders, setOrders] = useState([])
  const [adminProducts, setAdminProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [autoSync, setAutoSync] = useState(true)
  const [lastSyncAt, setLastSyncAt] = useState(null)
  const [error, setError] = useState('')

  // Orders filters
  const [orderFilter, setOrderFilter] = useState('all')
  const [orderSearch, setOrderSearch] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState(null)

  // Products management
  const [productSearch, setProductSearch] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [creatingProduct, setCreatingProduct] = useState(false)
  const [createError, setCreateError] = useState('')
  const [busyVariantId, setBusyVariantId] = useState(null)
  const [stockDrafts, setStockDrafts] = useState({})
  const [priceDrafts, setPriceDrafts] = useState({})
  const [savingProductId, setSavingProductId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  // New product form fields
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'hoodies',
    productType: 'apparel',
    price: '120000',
    subtitle: '',
    badge: 'NEW DROP 04',
    imageUrl: '/images/products/ld-hoodie-01-depaul.jpg',
    description: '',
    color: 'Washed Black',
    initialStock: '8',
  })

  const fetchAdminData = useCallback(async ({ silent = false } = {}) => {
    if (!isAdmin) return
    if (!silent) setLoading(true)
    setSyncing(true)
    setError('')
    try {
      const [metricsData, ordersData, productsData, categoriesData] = await Promise.all([
        apiRequest('/api/orders/metrics'),
        apiRequest('/api/orders?limit=100'),
        apiRequest('/api/products?limit=100'),
        apiRequest('/api/categories'),
      ])
      setMetrics(metricsData)
      setOrders(Array.isArray(ordersData?.items) ? ordersData.items : [])
      setAdminProducts(Array.isArray(productsData?.items) ? productsData.items : [])
      setCategories(Array.isArray(categoriesData?.items) ? categoriesData.items : [])
      setLastSyncAt(new Date())
    } catch (err) {
      setError(err.message || 'No se pudo sincronizar con la base de datos MySQL.')
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (!isAdmin) return undefined
    fetchAdminData()
    return undefined
  }, [isAdmin, fetchAdminData])

  useEffect(() => {
    if (!isAdmin || !autoSync) return undefined
    const interval = window.setInterval(() => {
      fetchAdminData({ silent: true })
    }, 15000)
    return () => window.clearInterval(interval)
  }, [isAdmin, autoSync, fetchAdminData])

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    return orders.filter((order) => {
      if (orderFilter === 'pending_group') {
        if (order.status !== 'pending' && order.status !== 'confirmed') return false
      } else if (orderFilter === 'paid_group') {
        if (!['paid', 'shipped', 'delivered'].includes(order.status)) return false
      } else if (orderFilter !== 'all' && order.status !== orderFilter) {
        return false
      }

      if (q) {
        const hay = `${order.orderNumber} ${order.customerName} ${order.customerEmail} ${order.shippingCity}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [orders, orderFilter, orderSearch])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return adminProducts
    return adminProducts.filter((p) =>
      `${p.title || p.name} ${p.slug} ${p.category} ${p.subtitle || ''}`.toLowerCase().includes(q),
    )
  }, [adminProducts, productSearch])

  async function handleStatusChange(order, nextStatus) {
    if (!order || order.status === nextStatus) return
    setUpdatingOrderId(order.id)
    try {
      await apiRequest(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      onToast?.(`ORDEN #${order.orderNumber} → ${STATUS_META[nextStatus]?.label || nextStatus.toUpperCase()}`)
      await fetchAdminData({ silent: true })
      if (nextStatus === 'cancelled') {
        await onCatalogChanged?.()
      }
    } catch (err) {
      onToast?.(`ERROR: ${err.message || 'No se pudo actualizar el estado'}`)
    } finally {
      setUpdatingOrderId(null)
    }
  }

  async function handleAdjustStock(productId, variantId, payload) {
    setBusyVariantId(variantId)
    try {
      const updated = await apiRequest(`/api/products/${productId}/variants/${variantId}/stock`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      onToast?.(`STOCK ACTUALIZADO (${updated.size}: ${updated.previousStock} → ${updated.stock})`)
      setStockDrafts((prev) => {
        const next = { ...prev }
        delete next[variantId]
        return next
      })
      await fetchAdminData({ silent: true })
      await onCatalogChanged?.()
    } catch (err) {
      onToast?.(`ERROR STOCK: ${err.message}`)
    } finally {
      setBusyVariantId(null)
    }
  }

  async function handleUpdatePrice(product) {
    const raw = priceDrafts[product.id]
    const nextPrice = Number(raw)
    if (!raw || Number.isNaN(nextPrice) || nextPrice <= 0) {
      onToast?.('INGRESÁ UN PRECIO VÁLIDO (> 0)')
      return
    }
    setSavingProductId(product.id)
    try {
      await apiRequest(`/api/products/${product.id}`, {
        method: 'PUT',
        body: JSON.stringify({ price: nextPrice }),
      })
      onToast?.(`PRECIO ACTUALIZADO: ${formatPrice(nextPrice)}`)
      setPriceDrafts((prev) => {
        const next = { ...prev }
        delete next[product.id]
        return next
      })
      await fetchAdminData({ silent: true })
      await onCatalogChanged?.()
    } catch (err) {
      onToast?.(`ERROR: ${err.message}`)
    } finally {
      setSavingProductId(null)
    }
  }

  async function handleDeleteProduct(product) {
    setSavingProductId(product.id)
    try {
      await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' })
      setConfirmDeleteId(null)
      onToast?.(`PRODUCTO ELIMINADO: ${product.title || product.name}`)
      await fetchAdminData({ silent: true })
      await onCatalogChanged?.()
    } catch (err) {
      onToast?.(`ERROR AL ELIMINAR: ${err.message}`)
    } finally {
      setSavingProductId(null)
    }
  }

  async function handleCreateProduct(event) {
    event.preventDefault()
    if (creatingProduct) return
    setCreateError('')

    const name = newProduct.name.trim()
    const price = Number(newProduct.price)
    const stockPerSize = Math.max(0, Number.parseInt(newProduct.initialStock, 10) || 0)

    if (name.length < 2) {
      setCreateError('El nombre del producto debe tener al menos 2 caracteres.')
      return
    }
    if (Number.isNaN(price) || price <= 0) {
      setCreateError('Ingresá un precio en ARS mayor a 0.')
      return
    }
    if (!newProduct.imageUrl.trim()) {
      setCreateError('Seleccioná o ingresá una URL de imagen.')
      return
    }

    const sizes = SIZE_PRESETS[newProduct.productType] || SIZE_PRESETS.apparel
    const variants = sizes.map((size) => ({
      size,
      color: newProduct.color.trim() || 'Washed Black',
      colorHex: '#141414',
      stock: stockPerSize,
    }))

    setCreatingProduct(true)
    try {
      await apiRequest('/api/products', {
        method: 'POST',
        body: JSON.stringify({
          name,
          category: newProduct.category,
          productType: newProduct.productType,
          price,
          subtitle: newProduct.subtitle.trim() || 'Edición Limitada L&D',
          badge: newProduct.badge.trim() || 'NEW DROP 04',
          imageUrl: newProduct.imageUrl.trim(),
          description:
            newProduct.description.trim() ||
            'Prenda oficial L&D™ Streetwear & Footwear cargada desde el panel administrador.',
          defaultSize: sizes[0],
          isFeatured: true,
          variants,
        }),
      })
      onToast?.(`PRODUCTO CREADO EN MYSQL: ${name.toUpperCase()}`)
      setNewProduct({
        name: '',
        category: 'hoodies',
        productType: 'apparel',
        price: '120000',
        subtitle: '',
        badge: 'NEW DROP 04',
        imageUrl: '/images/products/ld-hoodie-01-depaul.jpg',
        description: '',
        color: 'Washed Black',
        initialStock: '8',
      })
      setShowNewForm(false)
      await fetchAdminData({ silent: true })
      await onCatalogChanged?.()
    } catch (err) {
      setCreateError(err.message || 'No se pudo crear el producto.')
    } finally {
      setCreatingProduct(false)
    }
  }

  if (!isAdmin) {
    return (
      <main id="main-content" tabIndex={-1} className="admin-page">
        <div className="container py-5">
          <div className="admin-guard-card">
            <span className="modal-eyebrow modal-eyebrow-pink">ACCESO RESTRINGIDO // ADMIN</span>
            <h1 className="font-wide-left textured-black mt-2 mb-3">PANEL ADMINISTRADOR</h1>
            <p className="mb-4">
              Esta sección está reservada para cuentas con rol <strong>administrador</strong>. Iniciá
              sesión con tu cuenta admin para ver métricas reales, gestionar órdenes y controlar el
              stock de MySQL en vivo.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-dark admin-primary-btn" onClick={onOpenAuth}>
                INICIAR SESIÓN COMO ADMIN →
              </button>
              <button
                type="button"
                className="btn btn-outline-dark admin-secondary-btn"
                onClick={() => onNavigate?.('catalog')}
              >
                VOLVER A LA TIENDA
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const summary = metrics?.summary || {}
  const maxDailyRevenue = Math.max(
    1,
    ...((metrics?.dailySales || []).map((d) => Number(d.revenue || 0))),
  )

  return (
    <main id="main-content" tabIndex={-1} className="admin-page">
      <header className="admin-header">
        <div className="container">
          <div className="admin-header-top">
            <div>
              <p className="catalog-eyebrow">CONTROL EN VIVO // MYSQL 8.0</p>
              <h1 className="font-wide-left textured-black admin-title">PANEL ADMINISTRADOR</h1>
            </div>
            <div className="admin-sync-controls">
              <span className={`admin-live-pill${syncing ? ' syncing' : ''}`}>
                <span className="admin-live-dot" aria-hidden="true" />
                {syncing
                  ? 'SINCRONIZANDO...'
                  : lastSyncAt
                    ? `EN VIVO · ${lastSyncAt.toLocaleTimeString('es-AR')}`
                    : 'CONECTADO A MYSQL'}
              </span>
              <button
                type="button"
                className={`admin-sync-toggle${autoSync ? ' active' : ''}`}
                onClick={() => setAutoSync((prev) => !prev)}
                aria-pressed={autoSync}
              >
                AUTO 15S: {autoSync ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className="admin-refresh-btn"
                onClick={() => fetchAdminData({ silent: true })}
                disabled={syncing}
              >
                ACTUALIZAR
              </button>
            </div>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Secciones del panel administrador">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'metrics'}
              className={`admin-tab-btn${activeTab === 'metrics' ? ' active' : ''}`}
              onClick={() => setActiveTab('metrics')}
            >
              MÉTRICAS DE VENTAS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={`admin-tab-btn${activeTab === 'orders' ? ' active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              ÓRDENES ({orders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              className={`admin-tab-btn${activeTab === 'products' ? ' active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              PRODUCTOS Y STOCK ({adminProducts.length})
            </button>
          </div>
        </div>
      </header>

      <section className="container admin-body">
        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => fetchAdminData()}
            >
              REINTENTAR
            </button>
          </div>
        )}

        {loading && !metrics ? (
          <div className="admin-loading-box">CARGANDO DATOS EN VIVO DESDE MYSQL...</div>
        ) : activeTab === 'metrics' ? (
          <div className="admin-metrics-view">
            <div className="admin-kpi-grid">
              <article className="admin-kpi-card kpi-pink">
                <span className="admin-kpi-label">INGRESOS TOTALES (ACTIVOS)</span>
                <strong className="admin-kpi-value">{formatPrice(summary.totalRevenue)}</strong>
                <span className="admin-kpi-sub">
                  PAGADO: {formatPrice(summary.paidRevenue)} · PENDIENTE: {formatPrice(summary.pendingRevenue)}
                </span>
              </article>

              <article className="admin-kpi-card kpi-blue">
                <span className="admin-kpi-label">ÓRDENES REALIZADAS</span>
                <strong className="admin-kpi-value">{summary.activeOrders || 0}</strong>
                <span className="admin-kpi-sub">
                  PAGADAS: {summary.paidOrders || 0} · PENDIENTES: {summary.pendingOrders || 0} · CANCELADAS: {summary.cancelledOrders || 0}
                </span>
              </article>

              <article className="admin-kpi-card kpi-yellow">
                <span className="admin-kpi-label">TICKET PROMEDIO</span>
                <strong className="admin-kpi-value">{formatPrice(summary.averageTicket)}</strong>
                <span className="admin-kpi-sub">
                  DESCUENTOS CUPONES: {formatPrice(summary.totalDiscounts)}
                </span>
              </article>

              <article className="admin-kpi-card kpi-teal">
                <span className="admin-kpi-label">UNIDADES VENDIDAS</span>
                <strong className="admin-kpi-value">{summary.totalUnitsSold || 0}</strong>
                <span className="admin-kpi-sub">
                  INVENTARIO: {metrics?.inventory?.totalStockUnits || 0} UNID. ({metrics?.inventory?.lowStockCount || 0} ALERTAS)
                </span>
              </article>
            </div>

            <div className="admin-two-col">
              <section className="admin-panel-box panel-pink">
                <div className="admin-panel-head">
                  <h2>VENTAS POR DÍA (MYSQL)</h2>
                  <span>ÚLTIMOS DÍAS CON ACTIVIDAD</span>
                </div>
                {(metrics?.dailySales || []).length === 0 ? (
                  <p className="admin-empty-text">Aún no hay ventas activas registradas.</p>
                ) : (
                  <div className="admin-bars-list">
                    {metrics.dailySales.map((day, idx) => {
                      const pct = Math.max(10, Math.round((day.revenue / maxDailyRevenue) * 100))
                      return (
                        <div className="admin-bar-row" key={day.date}>
                          <span className="admin-bar-date">{day.date}</span>
                          <progress
                            className={`admin-bar-progress ${idx % 2 === 0 ? 'bar-pink' : 'bar-blue'}`}
                            value={pct}
                            max={100}
                            aria-label={`Ingresos del ${day.date}: ${formatPrice(day.revenue)}`}
                          />
                          <span className="admin-bar-meta">
                            <strong>{formatPrice(day.revenue)}</strong> ({day.orders})
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="admin-panel-box panel-blue">
                <div className="admin-panel-head">
                  <h2>ESTADO DE ÓRDENES</h2>
                  <span>CLIC PARA FILTRAR</span>
                </div>
                <div className="admin-status-grid">
                  {Object.entries(STATUS_META).map(([key, meta]) => {
                    const row = metrics?.statusBreakdown?.[key] || { count: 0, revenue: 0 }
                    return (
                      <button
                        type="button"
                        key={key}
                        className={`admin-status-tile tone-${meta.tone}`}
                        onClick={() => {
                          setOrderFilter(key)
                          setActiveTab('orders')
                        }}
                      >
                        <span className="admin-status-tile-label">{meta.label}</span>
                        <strong>{row.count}</strong>
                        <small>{formatPrice(row.revenue)}</small>
                      </button>
                    )
                  })}
                </div>

                <div className="admin-payment-strip">
                  <h3>MÉTODOS DE PAGO</h3>
                  <div className="admin-payment-list">
                    {Object.entries(PAYMENT_LABELS).map(([key, label]) => {
                      const row = metrics?.paymentBreakdown?.[key] || { count: 0, revenue: 0 }
                      return (
                        <div className={`admin-payment-item pm-${key}`} key={key}>
                          <span>{label}</span>
                          <strong>
                            {row.count} · {formatPrice(row.revenue)}
                          </strong>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            </div>

            <div className="admin-two-col">
              <section className="admin-panel-box panel-yellow">
                <div className="admin-panel-head">
                  <h2>PRODUCTOS MÁS VENDIDOS</h2>
                  <span>POR INGRESOS</span>
                </div>
                {(metrics?.topProducts || []).length === 0 ? (
                  <p className="admin-empty-text">Sin productos vendidos todavía.</p>
                ) : (
                  <div className="admin-rank-list">
                    {metrics.topProducts.map((item, idx) => {
                      const topMax = Math.max(1, metrics.topProducts[0]?.revenue || 1)
                      const sharePct = Math.max(12, Math.round((item.revenue / topMax) * 100))
                      return (
                        <div className="admin-rank-row" key={`${item.productName}-${idx}`}>
                          <span className={`admin-rank-pos rank-${idx + 1}`}>0{idx + 1}</span>
                          <div className="admin-rank-info">
                            <strong>{item.productName}</strong>
                            <span>{item.unitsSold} UNID. VENDIDAS</span>
                            <progress
                              className={`admin-rank-progress ${idx % 2 === 0 ? 'bar-pink' : 'bar-blue'}`}
                              value={sharePct}
                              max={100}
                              aria-label={`Participación de ${item.productName}: ${sharePct}%`}
                            />
                          </div>
                          <strong className="admin-rank-rev">{formatPrice(item.revenue)}</strong>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="admin-panel-box panel-alert">
                <div className="admin-panel-head">
                  <h2>ALERTAS DE STOCK BAJO (≤ 3)</h2>
                  <span>REPOSICIÓN RÁPIDA</span>
                </div>
                {(metrics?.inventory?.lowStockAlerts || []).length === 0 ? (
                  <p className="admin-empty-text">Todo el inventario tiene stock saludable.</p>
                ) : (
                  <div className="admin-alerts-list">
                    {metrics.inventory.lowStockAlerts.map((alert) => (
                      <div className="admin-alert-row" key={alert.variantId}>
                        <div className="admin-alert-info">
                          <strong>{alert.productName}</strong>
                          <span>
                            {alert.size} · {alert.color} ({alert.sku})
                          </span>
                        </div>
                        <div className="admin-alert-actions">
                          <span className={`admin-stock-pill${alert.stock === 0 ? ' zero' : ''}`}>
                            {alert.stock === 0 ? 'AGOTADO' : `${alert.stock} UNID.`}
                          </span>
                          <button
                            type="button"
                            className="admin-quick-restock-btn"
                            disabled={busyVariantId === alert.variantId}
                            onClick={() =>
                              handleAdjustStock(alert.productId, alert.variantId, { delta: 5 })
                            }
                          >
                            +5 STOCK
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        ) : activeTab === 'orders' ? (
          <div className="admin-orders-view">
            <div className="admin-toolbar">
              <div className="admin-filter-pills" role="group" aria-label="Filtrar órdenes por estado">
                {ORDER_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`admin-filter-pill${orderFilter === f.id ? ' active' : ''}`}
                    onClick={() => setOrderFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="form-control admin-search-input"
                placeholder="Buscar por #LD-, cliente o email..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                aria-label="Buscar órdenes"
              />
            </div>

            {filteredOrders.length === 0 ? (
              <div className="admin-empty-box">No hay órdenes que coincidan con este filtro.</div>
            ) : (
              <div className="admin-orders-list">
                {filteredOrders.map((order) => {
                  const meta = STATUS_META[order.status] || { label: order.status, tone: 'pending' }
                  const isBusy = updatingOrderId === order.id
                  return (
                    <article className="admin-order-card" key={order.id}>
                      <div className="admin-order-top">
                        <div className="admin-order-id-wrap">
                          <strong>#{order.orderNumber}</strong>
                          <span className={`admin-status-badge tone-${meta.tone}`}>
                            {meta.label}
                          </span>
                          <span className="admin-order-date">{formatDateTime(order.createdAt)}</span>
                        </div>
                        <div className="admin-order-total-wrap">
                          <strong>{formatPrice(order.total)}</strong>
                          <span>
                            {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
                            {order.promoCode ? ` · CUPÓN ${order.promoCode}` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="admin-order-grid">
                        <div className="admin-order-customer">
                          <span className="admin-mini-label">CLIENTE Y ENVÍO</span>
                          <strong>{order.customerName}</strong>
                          <span>{order.customerEmail}</span>
                          {order.customerPhone && <span>{order.customerPhone}</span>}
                          <span>
                            {order.shippingAddress}, {order.shippingCity}
                            {order.shippingPostalCode ? ` (${order.shippingPostalCode})` : ''}
                          </span>
                        </div>

                        <div className="admin-order-items">
                          <span className="admin-mini-label">
                            PRODUCTOS ({(order.items || []).length})
                          </span>
                          {(order.items || []).map((item, idx) => (
                            <div className="admin-order-item-line" key={item.id || idx}>
                              <span>
                                <strong>{item.productName}</strong> ({item.size}
                                {item.color ? ` · ${item.color}` : ''}) × {item.quantity}
                              </span>
                              <strong>{formatPrice(item.lineTotal)}</strong>
                            </div>
                          ))}
                          {order.discountAmount > 0 && (
                            <div className="admin-order-discount">
                              Descuento aplicado: -{formatPrice(order.discountAmount)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="admin-order-actions">
                        <div className="admin-quick-status-btns">
                          {order.status !== 'paid' && order.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="admin-action-btn"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(order, 'paid')}
                            >
                              MARCAR PAGADA
                            </button>
                          )}
                          {order.status !== 'shipped' && order.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="admin-action-btn"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(order, 'shipped')}
                            >
                              ENVIADA
                            </button>
                          )}
                          {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="admin-action-btn"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(order, 'delivered')}
                            >
                              ENTREGADA
                            </button>
                          )}
                          {order.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="admin-action-btn danger"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(order, 'cancelled')}
                            >
                              CANCELAR (DEVUELVE STOCK)
                            </button>
                          )}
                        </div>

                        <select
                          className="form-select admin-status-select"
                          value={order.status}
                          disabled={isBusy}
                          aria-label={`Cambiar estado de orden ${order.orderNumber}`}
                          onChange={(e) => handleStatusChange(order, e.target.value)}
                        >
                          {Object.entries(STATUS_META).map(([key, item]) => (
                            <option key={key} value={key}>
                              {item.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="admin-products-view">
            <div className="admin-toolbar">
              <input
                type="search"
                className="form-control admin-search-input"
                placeholder="Buscar producto por nombre, slug o categoría..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                aria-label="Buscar productos"
              />
              <button
                type="button"
                className="btn btn-dark admin-primary-btn"
                onClick={() => {
                  setShowNewForm((prev) => !prev)
                  setCreateError('')
                }}
              >
                {showNewForm ? 'CERRAR FORMULARIO ×' : '+ NUEVO PRODUCTO'}
              </button>
            </div>

            {showNewForm && (
              <form className="admin-new-product-form" onSubmit={handleCreateProduct}>
                <div className="admin-panel-head">
                  <h2>AGREGAR NUEVO PRODUCTO A MYSQL</h2>
                  <span>CREA PRODUCTO + VARIANTES CON STOCK INICIAL</span>
                </div>
                {createError && (
                  <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                    {createError}
                  </div>
                )}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="newProdName">NOMBRE DEL PRODUCTO *</label>
                    <input
                      id="newProdName"
                      type="text"
                      className="form-control"
                      required
                      placeholder="Ej: L&D HEAVYWEIGHT ZIP HOODIE"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdCategory">CATEGORÍA *</label>
                    <select
                      id="newProdCategory"
                      className="form-select"
                      value={newProduct.category}
                      onChange={(e) => {
                        const slug = e.target.value
                        const catObj = categories.find((c) => c.slug === slug)
                        setNewProduct((p) => ({
                          ...p,
                          category: slug,
                          productType: catObj?.productType || p.productType,
                        }))
                      }}
                    >
                      {categories.length > 0 ? (
                        categories.map((cat) => (
                          <option key={cat.slug} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="hoodies">Hoodies &amp; Buzos</option>
                          <option value="sneakers">Zapatillas</option>
                          <option value="pants">Pantalones</option>
                          <option value="tees">Remeras</option>
                          <option value="outerwear">Camperas</option>
                          <option value="accessories">Accesorios</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdType">TALLES / TIPO *</label>
                    <select
                      id="newProdType"
                      className="form-select"
                      value={newProduct.productType}
                      onChange={(e) => setNewProduct((p) => ({ ...p, productType: e.target.value }))}
                    >
                      <option value="apparel">Indumentaria (S, M, L, XL)</option>
                      <option value="footwear">Calzado (US 8 a US 12)</option>
                      <option value="accessory">Accesorio (ONE SIZE)</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdPrice">PRECIO (ARS) *</label>
                    <input
                      id="newProdPrice"
                      type="number"
                      min="100"
                      step="500"
                      className="form-control"
                      required
                      value={newProduct.price}
                      onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdStock">STOCK INICIAL / TALLE *</label>
                    <input
                      id="newProdStock"
                      type="number"
                      min="0"
                      className="form-control"
                      required
                      value={newProduct.initialStock}
                      onChange={(e) => setNewProduct((p) => ({ ...p, initialStock: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdColor">COLOR</label>
                    <input
                      id="newProdColor"
                      type="text"
                      className="form-control"
                      value={newProduct.color}
                      onChange={(e) => setNewProduct((p) => ({ ...p, color: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="newProdBadge">BADGE / ETIQUETA</label>
                    <input
                      id="newProdBadge"
                      type="text"
                      className="form-control"
                      value={newProduct.badge}
                      onChange={(e) => setNewProduct((p) => ({ ...p, badge: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="newProdSubtitle">SUBTÍTULO / MATERIAL</label>
                    <input
                      id="newProdSubtitle"
                      type="text"
                      className="form-control"
                      placeholder="480GSM French Terry · Drop Shoulder"
                      value={newProduct.subtitle}
                      onChange={(e) => setNewProduct((p) => ({ ...p, subtitle: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="newProdImage">IMAGEN DEL PRODUCTO *</label>
                    <select
                      id="newProdImage"
                      className="form-select"
                      value={newProduct.imageUrl}
                      onChange={(e) => setNewProduct((p) => ({ ...p, imageUrl: e.target.value }))}
                    >
                      {LOCAL_IMAGE_PRESETS.map((img) => (
                        <option key={img.value} value={img.value}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="newProdDesc">DESCRIPCIÓN</label>
                    <textarea
                      id="newProdDesc"
                      rows={2}
                      className="form-control"
                      placeholder="Detalle de confección, calce y materiales..."
                      value={newProduct.description}
                      onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
                    />
                  </div>
                  <div className="col-12 d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-dark admin-secondary-btn"
                      onClick={() => setShowNewForm(false)}
                    >
                      CANCELAR
                    </button>
                    <button
                      type="submit"
                      className="btn btn-dark admin-primary-btn"
                      disabled={creatingProduct}
                    >
                      {creatingProduct ? 'GUARDANDO EN MYSQL...' : 'GUARDAR PRODUCTO →'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="admin-products-list">
              {filteredProducts.map((product) => {
                const variants = Array.isArray(product.variants) ? product.variants : []
                const totalStock = variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
                const priceInputVal =
                  priceDrafts[product.id] !== undefined ? priceDrafts[product.id] : String(product.price)
                const isConfirmingDelete = confirmDeleteId === product.id

                return (
                  <article className="admin-product-card" key={product.id}>
                    <div className="admin-product-top">
                      <div className="admin-product-ident">
                        <img src={product.image} alt={product.title || product.name} />
                        <div>
                          <span className="admin-product-cat">
                            {String(product.category || '').toUpperCase()} · {product.slug}
                          </span>
                          <h3>{product.title || product.name}</h3>
                          <span className="admin-product-stock-summary">
                            STOCK TOTAL: <strong>{totalStock} UNID.</strong> ({variants.length}{' '}
                            {variants.length === 1 ? 'VARIANTE' : 'VARIANTES'})
                          </span>
                        </div>
                      </div>

                      <div className="admin-product-controls">
                        <div className="admin-price-editor">
                          <label htmlFor={`price-${product.id}`}>PRECIO ARS</label>
                          <div className="d-flex gap-1">
                            <input
                              id={`price-${product.id}`}
                              type="number"
                              min="100"
                              step="500"
                              className="form-control form-control-sm"
                              value={priceInputVal}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="admin-action-btn"
                              disabled={
                                savingProductId === product.id ||
                                Number(priceInputVal) === Number(product.price)
                              }
                              onClick={() => handleUpdatePrice(product)}
                            >
                              GUARDAR
                            </button>
                          </div>
                        </div>

                        {isConfirmingDelete ? (
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="admin-action-btn danger"
                              disabled={savingProductId === product.id}
                              onClick={() => handleDeleteProduct(product)}
                            >
                              CONFIRMAR ELIMINAR
                            </button>
                            <button
                              type="button"
                              className="admin-action-btn"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              NO
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="admin-action-btn danger"
                            onClick={() => setConfirmDeleteId(product.id)}
                          >
                            ELIMINAR PRODUCTO
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="admin-variants-grid">
                      {variants.map((v) => {
                        const isBusy = busyVariantId === v.id
                        const draft = stockDrafts[v.id] !== undefined ? stockDrafts[v.id] : String(v.stock)
                        return (
                          <div className="admin-variant-chip" key={v.id}>
                            <div className="admin-variant-meta">
                              <strong>{v.size}</strong>
                              <span>{v.color}</span>
                            </div>
                            <div className="admin-variant-stock-controls">
                              <button
                                type="button"
                                className="admin-qty-btn"
                                disabled={isBusy || v.stock <= 0}
                                aria-label={`Bajar stock ${v.size}`}
                                onClick={() => handleAdjustStock(product.id, v.id, { delta: -1 })}
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min="0"
                                className="admin-qty-input"
                                value={draft}
                                aria-label={`Stock de ${product.title || product.name} talle ${v.size}`}
                                onChange={(e) =>
                                  setStockDrafts((prev) => ({
                                    ...prev,
                                    [v.id]: e.target.value,
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="admin-qty-btn"
                                disabled={isBusy}
                                aria-label={`Subir stock ${v.size}`}
                                onClick={() => handleAdjustStock(product.id, v.id, { delta: 1 })}
                              >
                                +
                              </button>
                              {Number(draft) !== Number(v.stock) && draft !== '' && (
                                <button
                                  type="button"
                                  className="admin-set-btn"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleAdjustStock(product.id, v.id, {
                                      stock: Math.max(0, Number.parseInt(draft, 10) || 0),
                                    })
                                  }
                                >
                                  OK
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
