import CautionTape from '../components/CautionTape.jsx'
import '../styles/About.css'

const MATERIAL_PILLARS = [
  {
    code: 'MAT 01',
    title: '480GSM FRENCH TERRY',
    description:
      'Algodón orgánico peinado de alto gramaje y jersey 300GSM con lavado enzimático ácido, cuello acanalado doble y costuras reforzadas para caída boxy.',
    spec: 'ALGODÓN 100% · LAVADO ENZIMÁTICO',
  },
  {
    code: 'MAT 02',
    title: 'CUERO FLOR & SUELA TÉCNICA',
    description:
      'Capelladas en cuero vacuno granulado, gamuza cepillada y malla ripstop balística montadas sobre suelas cup y tractor de doble densidad.',
    spec: 'CUERO VACUNO · RIPSTOP · EVA DOBLE DENSIDAD',
  },
  {
    code: 'MAT 03',
    title: 'EDICIONES NUMERADAS EN BS. AS.',
    description:
      'Tiradas limitadas de 100 a 250 unidades confeccionadas en talleres locales de Buenos Aires, numeradas pieza por pieza sin reposición masiva.',
    spec: 'PRODUCCIÓN LOCAL · SERIE LIMITADA',
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'MATRICERÍA & CORTE BOXY',
    text: 'Moldería propia de hombros caídos y siluetas amplias pensadas para combinar con calzado chunky.',
  },
  {
    step: '02',
    title: 'LAVADO ÁCIDO & BORDADO',
    text: 'Acabados manuales sobre tela cruda, parches chenille y serigrafía de alta densidad resistente al uso urbano.',
  },
  {
    step: '03',
    title: 'CONTROL & NUMERACIÓN DE DROP',
    text: 'Cada cápsula pasa por control de calidad individual antes de etiquetarse y liberarse en la tienda.',
  },
]

export default function AboutPage({ onNavigate }) {
  return (
    <main id="main-content" tabIndex={-1} className="about-page">
      <section className="about-hero-split">
        <div className="about-hero-copy">
          <p className="catalog-eyebrow">MANIFIESTO // BUENOS AIRES</p>
          <h1 className="font-wide-left textured-black about-hero-title">SOMOS L&amp;D</h1>
          <p className="about-manifesto-lead">
            Nacimos en el cruce entre la arquitectura brutalista y la cultura callejera. Diseñamos
            indumentaria pesada y calzado técnico en series numeradas, lejos de la producción
            masiva.
          </p>
          <p className="about-manifesto-body">
            Cada prenda se construye con materiales pensados para durar en el asfalto: telas de
            alto gramaje, cuero vacuno real y herrajes metálicos sin concesiones.
          </p>
          <div className="about-hero-actions">
            <button
              type="button"
              className="btn btn-dark about-cta-btn"
              onClick={() => onNavigate?.('catalog')}
            >
              EXPLORAR CATÁLOGO
            </button>
          </div>
        </div>

        <div className="about-hero-media">
          <img
            src="/images/products/ld-bomber-04-depaul.jpg"
            alt="Editorial L&D Streetwear con bomber varsity en arquitectura brutalista"
          />
          <div className="about-media-stamp">
            <span>L&amp;D™ ARCHIVE</span>
            <span>BS. AS. / DROP NUMERADO</span>
          </div>
        </div>
      </section>

      <section className="about-pillars-section" aria-labelledby="aboutPillarsTitle">
        <div className="about-section-head">
          <h2 id="aboutPillarsTitle" className="font-wide-left textured-black">
            MATERIALES Y CONSTRUCCIÓN
          </h2>
          <p className="about-section-sub">
            Tres pilares técnicos que definen cada lanzamiento de indumentaria y calzado.
          </p>
        </div>

        <div className="about-pillars-grid">
          {MATERIAL_PILLARS.map((pillar) => (
            <article key={pillar.code} className="about-pillar-card">
              <span className="about-pillar-code">{pillar.code}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
              <span className="about-pillar-spec">{pillar.spec}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="about-process-section" aria-labelledby="aboutProcessTitle">
        <div className="about-section-head">
          <h2 id="aboutProcessTitle" className="font-wide-left textured-black">
            DEL BOCETO AL ASFALTO
          </h2>
        </div>

        <div className="about-process-strip">
          {PROCESS_STEPS.map((item) => (
            <div key={item.step} className="about-process-item">
              <span className="about-process-num font-condensed">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <CautionTape />
    </main>
  )
}
