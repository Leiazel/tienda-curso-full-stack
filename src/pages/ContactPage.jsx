import { useRef, useState } from 'react'
import { apiRequest, extractFieldErrors } from '../api/client.js'
import '../styles/Contact.css'

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [validated, setValidated] = useState(false)
  const submittingRef = useRef(false)

  function clearFieldError(name) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submittingRef.current || submitting) return

    const form = event.currentTarget
    setValidated(true)
    setErrorMsg('')
    setFieldErrors({})
    setSubmitted(false)

    const formData = new FormData(form)
    const fullName = String(formData.get('name') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const subject = String(formData.get('subject') || '').trim()
    const rawMessage = String(formData.get('message') || '').trim()

    const clientErrors = {}
    if (!fullName || fullName.length < 2) {
      clientErrors.name = 'Por favor ingresá tu nombre.'
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      clientErrors.email = 'Por favor ingresá un correo electrónico válido.'
    }
    if (!subject) {
      clientErrors.subject = 'Por favor seleccioná un tema.'
    }
    if (!rawMessage || rawMessage.length < 5) {
      clientErrors.message = 'Por favor escribinos un mensaje (mín. 5 caracteres).'
    }

    if (Object.keys(clientErrors).length > 0 || !form.checkValidity()) {
      setFieldErrors(clientErrors)
      return
    }

    const [firstName, ...rest] = fullName.split(/\s+/)
    const lastName = rest.join(' ') || firstName

    submittingRef.current = true
    setSubmitting(true)
    try {
      await apiRequest('/api/contacts', {
        method: 'POST',
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          message: subject ? `[${subject}] ${rawMessage}` : rawMessage,
        }),
      })
      setSubmitted(true)
      form.reset()
      setValidated(false)
    } catch (err) {
      const apiErrors = extractFieldErrors(err)
      if (apiErrors.firstName || apiErrors.lastName) {
        apiErrors.name = apiErrors.firstName || apiErrors.lastName
      }
      if (Object.keys(apiErrors).length > 0) setFieldErrors(apiErrors)
      setErrorMsg(err.message || 'No se pudo enviar tu mensaje. Intentá nuevamente.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="contact-page">
      <header className="contact-heading">
        <p className="catalog-eyebrow">L&amp;D™ / CONTACTO</p>
        <h1 className="font-wide-left textured-black">HABLEMOS</h1>
        <p className="editorial-caption">
          ¿DUDAS SOBRE UN LANZAMIENTO, TU PEDIDO O SOLO QUERÉS SALUDAR?
        </p>
      </header>
      <div className="container contact-layout">
        <div className="contact-aside">
          <h2 className="font-condensed">LAS BUENAS COSAS EMPIEZAN CON UNA CONVERSACIÓN.</h2>
          <p>
            Nuestro equipo está acá para ayudarte con talles, materiales, estado de pedidos y cualquier consulta.
          </p>
          <a href="mailto:contacto@ldstore.com" className="contact-email">
            CONTACTO@LDSTORE.COM
          </a>
        </div>
        <form
          className={`contact-form needs-validation${validated ? ' was-validated' : ''}`}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="contactName">
                NOMBRE Y APELLIDO
              </label>
              <input
                className={`form-control${fieldErrors.name ? ' is-invalid' : ''}`}
                type="text"
                id="contactName"
                name="name"
                autoComplete="name"
                required
                minLength={2}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'contactNameError' : undefined}
                onChange={() => clearFieldError('name')}
              />
              <div id="contactNameError" className="invalid-feedback">
                {fieldErrors.name || 'Por favor ingresá tu nombre.'}
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="contactEmail">
                EMAIL
              </label>
              <input
                className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                type="email"
                id="contactEmail"
                name="email"
                autoComplete="email"
                required
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'contactEmailError' : undefined}
                onChange={() => clearFieldError('email')}
              />
              <div id="contactEmailError" className="invalid-feedback">
                {fieldErrors.email || 'Por favor ingresá un correo electrónico válido.'}
              </div>
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="contactSubject">
                ASUNTO
              </label>
              <select
                className={`form-select${fieldErrors.subject ? ' is-invalid' : ''}`}
                id="contactSubject"
                name="subject"
                defaultValue=""
                required
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.subject)}
                aria-describedby={fieldErrors.subject ? 'contactSubjectError' : undefined}
                onChange={() => clearFieldError('subject')}
              >
                <option value="" disabled>
                  SELECCIONÁ UN TEMA
                </option>
                <option>Talles y productos</option>
                <option>Soporte de pedidos</option>
                <option>Prensa y colaboraciones</option>
                <option>Otro</option>
              </select>
              <div id="contactSubjectError" className="invalid-feedback">
                {fieldErrors.subject || 'Por favor seleccioná un tema.'}
              </div>
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="contactMessage">
                MENSAJE
              </label>
              <textarea
                className={`form-control${fieldErrors.message ? ' is-invalid' : ''}`}
                id="contactMessage"
                name="message"
                rows="5"
                minLength={5}
                maxLength={800}
                required
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'contactMessageError' : undefined}
                onChange={() => clearFieldError('message')}
              />
              <div id="contactMessageError" className="invalid-feedback">
                {fieldErrors.message || 'Por favor escribinos un mensaje (mín. 5 caracteres).'}
              </div>
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-dark contact-submit" disabled={submitting}>
                {submitting ? 'ENVIANDO...' : 'ENVIAR MENSAJE →'}
              </button>
            </div>
          </div>
          {errorMsg && (
            <div className="alert alert-danger mt-4" role="alert">
              {errorMsg}
            </div>
          )}
          {submitted && (
            <div className="alert alert-success mt-4" role="status">
              ¡Gracias por contactarnos! Tu mensaje fue guardado y te responderemos a la brevedad.
            </div>
          )}
        </form>
      </div>
    </main>
  )
}
