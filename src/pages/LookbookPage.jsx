import { useMemo, useState } from 'react'
import { formatPrice } from '../api/client.js'
import LookbookSection from '../components/LookbookSection.jsx'

const CAPSULE_FILTERS = [
  { id: 'all', label: 'TODO EL ARCHIVO' },
  {
    id: 'capsule01',
    label: 'CÁPSULA 01 · DE PAUL',
    slugs: ['ld-sneaker-05', 'ld-hoodie-01', 'ld-cargo-02', 'ld-bomber-04', 'ld-tee-03'],
  },
  {
    id: 'footwear',
    label: 'DROP 04 · FOOTWEAR',
    slugs: [
      'ld-sneaker-12',
      'ld-sneaker-14',
      'ld-runner-07',
      'ld-boot-08',
      'ld-sneaker-11',
      'ld-sneaker-13',
    ],
  },
  {
    id: 'essentials',
    label: 'ESSENTIALS & RAW',
    slugs: ['ld-utility-06', 'ld-denim-09', 'ld-cap-10'],
  },
]

const CURATED_ORDER = [
  'ld-hoodie-01',
  'ld-sneaker-05',
  'ld-bomber-04',
  'ld-cargo-02',
  'ld-tee-03',
  'ld-sneaker-12',
  'ld-sneaker-14',
  'ld-boot-08',
  'ld-runner-07',
  'ld-sneaker-11',
  'ld-sneaker-13',
  'ld-denim-09',
  'ld-utility-06',
  'ld-cap-10',
]

export default function LookbookPage({ products = [], onQuickView }) {
  const [activeCapsule, setActiveCapsule] = useState('all')

  const editorialItems = useMemo(() => {
    const bySlug = new Map(products.map((p) => [p.slug || p.id, p]))
    const ordered = CURATED_ORDER.map((slug) => bySlug.get(slug)).filter(Boolean)
    const remaining = products.filter((p) => !CURATED_ORDER.includes(p.slug || p.id))
    const allItems = [...ordered, ...remaining]

    if (activeCapsule === 'all') return allItems
    const selected = CAPSULE_FILTERS.find((item) => item.id === activeCapsule)
    if (!selected?.slugs) return allItems
    return allItems.filter((item) => selected.slugs.includes(item.slug || item.id))
  }, [products, activeCapsule])

  return (
    <main className="lookbook-page">
      <header className="lookbook-page-header">
        <p className="catalog-eyebrow">ARCHIVO VISUAL // TEMPORADA 2026</p>
        <h1 className="font-wide-left textured-black">LOOKBOOKS L&amp;D</h1>
        <p className="lookbook-page-sub">
          Explorá cada pieza en contexto urbano y abrí la vista rápida para consultar stock por
          talle y color.
        </p>

        <div className="lookbook-filter-bar" role="tablist" aria-label="Filtrar lookbook por cápsula">
          {CAPSULE_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCapsule === tab.id}
              className={`lookbook-filter-btn${activeCapsule === tab.id ? ' active' : ''}`}
              onClick={() => setActiveCapsule(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <section className="lookbook-editorial-section" aria-label="Galería editorial de prendas">
        <div className="lookbook-editorial-grid">
          {editorialItems.map((product, index) => {
            const isFeature = index === 0 && editorialItems.length >= 4
            return (
              <article
                key={product.slug || product.id}
                className={`lookbook-card${isFeature ? ' lookbook-card-feature' : ''}`}
              >
                <div className="lookbook-card-media">
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                  />
                </div>
                <div className="lookbook-card-footer">
                  <div className="lookbook-card-info">
                    <span className="lookbook-card-badge">{product.badge}</span>
                    <h2>{product.title}</h2>
                    <span className="lookbook-card-price">{formatPrice(product.price)} ARS</span>
                  </div>
                  <button
                    type="button"
                    className="lookbook-quickview-btn"
                    onClick={() => onQuickView?.(product)}
                  >
                    VER PRENDA
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <LookbookSection showTape={true} />
    </main>
  )
}
