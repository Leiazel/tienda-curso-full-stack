# Documentación del Proyecto — L&D™ Streetwear & Footwear

> **Nota:** proyecto académico sin fines comerciales. L&D™, sus productos y precios son ficticios y no están a la venta. Las fotos de personas son solo ilustrativas: no implican vínculo, patrocinio ni respaldo de quienes aparecen.

Documentación de planificación, arquitectura, alcance y trazabilidad del **Trabajo Final Integrador** del **Curso de Desarrollo Full Stack — Fundación CILSA**.

| Campo | Detalle |
| --- | --- |
| **Proyecto** | L&D™ Streetwear & Footwear (Tienda de Indumentaria Urbana y Calzado) |
| **Curso / Institución** | Curso de Desarrollo Full Stack — Fundación CILSA |
| **Docente** | Chirinos, Jesús |
| **Período de desarrollo** | 17/11/2026 – 09/12/2026 |
| **Repositorio unificado** | [Leiazel/tienda-curso-full-stack](https://github.com/Leiazel/tienda-curso-full-stack) |

---

## 1. Datos del Equipo

El proyecto fue desarrollado por un equipo de dos integrantes, con división principal entre Backend y Frontend y trabajo conjunto en el modelado de la base de datos, integración y pruebas.

| Integrante | Rol Principal | GitHub |
| --- | --- | --- |
| **Fernández, Damián Ezequiel** | Backend (Node.js / Express 5), API REST, Panel Admin, tests automatizados y diseño conjunto de Base de Datos (MySQL) | [@Leiazel](https://github.com/Leiazel) |
| **Ramírez, Ludmila Belén** | Frontend (React 19, Vite, Bootstrap 5, CSS), diseño UI/UX streetwear, accesibilidad y diseño conjunto de Base de Datos (MySQL) | [@ludmirz](https://github.com/ludmirz) |

**Estructura unificada:** el backend (originalmente desarrollado por separado) fue consolidado junto al frontend dentro de este único repositorio (`src/` para el frontend en React 19 + Vite 6 compilado en `dist/`, `public/images/products/` para los assets propios de marca, y `server/` + `database/` para la API REST en Express 5 y MySQL 8.0), permitiendo levantar la aplicación completa en producción con `npm run build && npm start` (o en desarrollo con `npm run dev:api` y `npm run dev`).

---

## 2. Descripción, Alcance y Guía de la Tienda

### 2.1 Descripción general

**L&D™ Streetwear & Footwear** es una aplicación web full-stack de comercio electrónico orientada a indumentaria urbana, calzado y accesorios. La tienda permite explorar un catálogo organizado por categorías y completamente localizado al español, consultar descripciones, precios y disponibilidad de stock por talle/color, gestionar un carrito de compras interactivo y confirmar compras ficticias que quedan registradas en MySQL con actualización atómica del stock.

### 2.2 Objetivo de la aplicación

Integrar los conocimientos de desarrollo frontend, backend y bases de datos relacionales adquiridos durante el curso, construyendo una solución cliente-servidor desacoplada, funcional, accesible (WCAG AA), visualmente cuidada y alineada a los tiempos de entrega y defensa final.

### 2.3 Alcance implementado

En el marco de 3 semanas de desarrollo (`17/11` al `09/12`) con un equipo de 2 integrantes, se completó el 100% de las funcionalidades obligatorias junto con mejoras opcionales y funcionalidades adicionales de producción:

- **Catálogo de productos (Obligatorio):** listado dinámico desde MySQL con nombre, precio, descripción, material, calce, imágenes 100% locales, categoría y stock disponible por talle/variante, completamente localizado al español (`database/seed.sql`, `src/data/products.js` y mocks de test).
- **Carrito de compras (Obligatorio):** panel deslizable (`CartDrawer`) sincronizado con el stock real de MySQL y `localStorage`, con Focus Trap accesible (`useFocusTrap`), botón `"VER CARRITO →"` en notificaciones, indicador de stock disponible, precio unitario, vaciado rápido, chips clicables de cupones (`FIRST15`, `URBAN10`, `SNEAKER20`), botón para quitar cupón y revalidación reactiva del monto mínimo de compra.
- **Confirmación de compra (Obligatorio):** resumen detallado de ítems antes de confirmar, formularios accesibles (`autoComplete`, `aria-invalid`, `aria-describedby` y `fieldset`), instrucciones dinámicas por método de pago (`Mercado Pago`, `Tarjeta`, `Transferencia` o `Efectivo`), transacción atómica en MySQL (`FOR UPDATE`) con descuento automático de stock y comprobante con número de orden (`#LD-XXXXXX`) diferenciado para usuarios autenticados e invitados.
- **Mejoras de UX, accesibilidad y rendimiento (Opcionales incluidas):**
  - Rediseño interactivo del Home (`Home.jsx` con palabra rotativa animada), Lookbook editorial 4:5 y Footer renovado (`ELEGÍ L&D`), con easter egg *"¡ROMPÉ LA GRIETA!"* en Destacados que desbloquea el cupón `FIRST15` (15% OFF).
  - Accesibilidad integral **WCAG AA**: `useFocusTrap` en modales y drawers, skip link (`#main-content`), contraste AA (`--pink-ink`), anillo `:focus-visible`, targets táctiles mínimos de `44x44px` en mobile y soporte global de `prefers-reduced-motion`.
  - Filtros avanzados y búsqueda inteligente tolerante a acentos, plurales y categorías.
  - Arquitectura responsive mobile en 3 capas y botón flotante `BackToTopButton`.
  - **Modo Urbano** (dark mode) persistente en `localStorage` (`ld_urban_mode_v1`) con detección inicial de `prefers-color-scheme: dark`.
  - Code-splitting por vista (`React.lazy` + `Suspense`) y CSS modularizado (`Home.css`, `Catalog.css`, `About.css`, `Contact.css`, `Admin.css`).
  - Formulario de **Contacto** conectado a MySQL (`contacto@ldstore.com`) con validación por campo y suscripción al **Drop List** (newsletter).
- **Funcionalidades adicionales implementadas:**
  - Autenticación completa con **JWT** (registro con confirmación de contraseña y ver/ocultar clave) + **Google Sign-In** (`/api/auth/google` con política COOP `same-origin-allow-popups`).
  - **Reclamo de órdenes de invitado (`Guest Order Claim`):** permite iniciar sesión o registrarse desde el comprobante para asociar automáticamente un pedido `#LD-XXXXXX` mediante `POST /api/orders/:orderNumber/claim`.
  - Historial expandible **Mis órdenes** (`GET /api/orders/my-orders`).
  - **Panel Administrador en vivo (`#admin`):** exclusivo para rol `admin`, con métricas reales desde MySQL (`GET /api/orders/metrics`) con barras semánticas `<progress>`, auto-refresh periódico, gestión de estados de órdenes (con reposición automática de stock al cancelar) y CRUD completo de productos, precios y stock por variante.

### 2.4 Guía de pantallas y funcionamiento visual

- **Navegación principal, accesibilidad y arquitectura mobile:** skip link (*"Saltar al contenido principal"*), títulos de pestaña dinámicos (`document.title`) por vista, barra superior fija con logo **L&D**, enlaces **Nosotros · Catálogo · Contacto** (+ acceso **Admin** para cuentas con rol `admin`), selector de Modo Urbano persistente (`aria-pressed`), cuenta y carrito. En mobile (`<= 768px`) adopta 3 capas: barra superior limpia de 3 slots, drawer lateral full-height (`100dvh`) con Focus Trap y barra inferior fija (`MobileBottomNav`), más botón flotante `BackToTopButton`.
- **Inicio y Footer:** hero con copete *"ELEGÍ TU"* y palabra rotativa animada (*LIBERTAD, ESPÍRITU, ESTILO, RITMO*) respetando `prefers-reduced-motion`; bloque Lookbook editorial 4:5 con overlay degradado legible y CTA *"COMPRAR"*; sección Destacados con disparador interactivo *"¡ROMPÉ LA GRIETA!"* que revela la tarjeta del cupón `FIRST15` con copia al portapapeles; y Footer reorganizado con suscripción al newsletter.
- **Catálogo y Vista Rápida:** grilla de 14 productos localizados al español con imágenes 100% locales, swatches de color en `<svg>`, buscador inteligente, filtros combinables por tipo, categoría, talle, precio y stock, y modal `QuickViewModal` con galería multi-ángulo, selector de color/talle con stock real y **Guía de Talles** interactiva (`US / AR / EU / CM` y `S–XL`).
- **Carrito de Compras:** drawer lateral accesible (`role="dialog"`, Focus Trap e `inert` cuando está cerrado) disponible desde cualquier sección para revisar ítems, ajustar cantidades, aplicar/quitar cupones y avanzar al checkout.
- **Checkout, Comprobante y Panel Administrador:** checkout con vista previa de prendas, enlace rápido para editar el carrito e instrucciones por medio de pago; comprobante con código `#LD-XXXXXX` y opción de reclamo de orden para invitados; y Panel Administrador (`#admin`) sincronizado en vivo con MySQL para seguimiento de ventas, estados de pedidos y control de inventario.
- **Nosotros y Contacto:** página **Nosotros** con identidad de marca, materiales y proceso; y página **Contacto** con validación accesible por campo (`aria-invalid` / `aria-describedby`), correo `contacto@ldstore.com` y persistencia en MySQL.

---

## 3. Arquitectura, Tecnologías y Modelo de Datos

### 3.1 Funcionamiento general

La aplicación opera bajo una **arquitectura cliente-servidor en tres capas** unificada en un monorepo:

1. **Presentación (Frontend):** React 19 con carga diferida (`React.lazy` + `Suspense`), Vite 6, Bootstrap 5 y hojas de estilo modulares en `src/`. En producción se compila en `dist/` generando chunks separados por página.
2. **Lógica de negocio (Backend):** servidor HTTP unificado en `server/` con Node.js (ESM) y Express 5, que sirve la SPA compilada (`dist/`), los assets estáticos (`/images`) y la API REST modular en `/api`.
3. **Persistencia (Base de datos):** MySQL 8.0 ejecutado vía Docker Compose. El backend valida las peticiones entrantes, aplica reglas de negocio y ejecuta transacciones seguras con bloqueo `FOR UPDATE` al confirmar compras para evitar inconsistencias de stock.

### 3.2 Tecnologías y herramientas utilizadas

| Capa / Área | Tecnologías | Propósito |
| --- | --- | --- |
| **Frontend** | React 19 (`React.lazy` / `Suspense`), Vite 6, Bootstrap 5, CSS3 modular | Interfaz responsive mobile-first accesible (WCAG AA), Home interactivo con easter egg `FIRST15`, Modo Urbano persistente, catálogo localizado con filtros colapsables, `QuickViewModal`, carrito sincronizado, checkout, Panel Admin y estilos por vista (`Home.css`, `Catalog.css`, `About.css`, `Contact.css`, `Admin.css`). |
| **Backend** | Node.js (ESM), Express 5, Helmet, CORS, bcryptjs, JWT | Servidor unificado (`server/`) que sirve `dist/`, `/images` y la API REST en `/api` (productos, variantes/stock, órdenes transaccionales, reclamo de órdenes, métricas reales, cupones con monto mínimo, auth JWT + Google Sign-In con COOP, newsletter y contacto). |
| **Base de datos** | MySQL 8.0, Docker Compose, phpMyAdmin | Persistencia relacional de productos (`database/seed.sql` en español), variantes/stock, órdenes, ítems, usuarios, cupones, suscriptores y mensajes de contacto. |
| **Herramientas y pruebas** | VS Code, Git / GitHub, Postman, Antigravity, Gemini, `node --test`, `vite build` | Flujo colaborativo con ramas y Pull Requests, recarga automática (`node --watch`), generación de assets propios, pruebas de API, 30 casos de prueba automatizados en 6 suites (`node --test`) y build de producción limpio con code-splitting. |

### 3.3 Modelo de datos (MySQL — Definición conjunta)

El esquema definido en `database/schema.sql` soporta variantes, talles y operación completa de e-commerce mediante **9 tablas relacionales** (pobladas en español mediante `database/seed.sql`):

- **Catálogo y stock:** `products` (nombre, subtítulo, descripción, material, calce, precio, imagen, categoría) y `product_variants` (talle, color, SKU y stock individual por variante).
- **Compras y detalle:** `orders` (número de orden, fecha, cliente, subtotal, descuento, total, método de pago, estado) y `order_items` (relación con cada producto/variante, cantidad y precio unitario).
- **Soporte y comunidad:** `categories`, `promo_codes`, `users`, `newsletter_subscribers` y `contact_messages`.

---

## 4. Organización, Cronograma y Trazabilidad en GitHub

### 4.1 Distribución de responsabilidades

| Área / Responsable | Responsabilidades y Tareas |
| --- | --- |
| **Base de Datos** *(Ambos integrantes)* | Definición conjunta del modelo entidad-relación en MySQL, categorías, catálogo de indumentaria y calzado localizado al español (`seed.sql`), talles y stock inicial. |
| **Backend y API REST** *(Damián Ezequiel)* | Arquitectura del servidor con Node.js y Express 5; Docker + MySQL 8.0; endpoints REST de productos, variantes/stock, categorías, cupones (`minOrderAmount`), órdenes transaccionales (baja y reposición de stock), reclamo de órdenes de invitado, métricas reales (`/api/orders/metrics`), auth JWT + Google Sign-In (COOP), contacto, newsletter y tests automatizados con `node --test`. |
| **Frontend e Interfaz** *(Ludmila Belén)* | Diseño visual streetwear, rediseño interactivo de Home/Lookbook/Footer y easter egg `FIRST15`; arquitectura responsive mobile en 3 capas y Modo Urbano persistente; mejoras integrales de accesibilidad WCAG AA (`useFocusTrap`, skip link, contraste, targets `44x44px`, formularios accesibles); code-splitting con `React.lazy` y CSS modular por vista; pantallas de Inicio, Catálogo, Nosotros, Contacto y Panel Admin. |
| **Integración, Pruebas y Documentación** *(Ambos integrantes)* | Conexión Frontend ↔ Backend vía `fetch()`, localización integral al español, pruebas punta a punta del flujo de compra y descuento de stock, verificación de `vite build` y tests automatizados, documentación y preparación de la defensa final. |

### 4.2 Cronograma de trabajo (17/11 al 09/12)

| Etapa / Fechas | Actividades Principales | Responsable | Estado |
| --- | --- | --- | --- |
| **Etapa 1** (`17/11 – 20/11`) | Definición de marca (**L&D**), esquema MySQL (9 tablas + seed), desarrollo base de la API REST (Express 5 + tests) y prototipo visual del Frontend. | Ambos / Backend / Frontend | Completado |
| **Etapa 2** (`21/11 – 24/11`) | Entrega de documentación inicial; rebranding del Frontend a L&D, limpieza de pantallas base y revisión de la 2.ª parte de la consigna en clase. | Frontend y Ambos | Completado |
| **Etapa 3** (`25/11 – 28/11`) | Unificación de Frontend y Backend en monorepo (`tienda-curso-full-stack`); integración completa vía `fetch()` (catálogo dinámico, stock real por talle, cupones, checkout contra `POST /api/orders`, newsletter y contacto); generación de imágenes propias. | Ambos | Completado |
| **Etapa 4** (`29/11 – 01/12`) | Incorporación del 100% de imágenes locales de marca en catálogo y seed de MySQL; mejoras UX en Nosotros y `QuickViewModal` (galería + guía de talles); pruebas punta a punta contra MySQL 8.0 real; arquitectura responsive mobile y Modo Urbano. | Ambos | Completado |
| **Etapa 5** (`02/12 – 09/12`, Defensa Final) | Panel Administrador en vivo con métricas MySQL y CRUD; blindaje de carrito/checkout/auth (cupones reactivos, Google Sign-In con COOP, Mis Órdenes y Guest Order Claim); rediseño interactivo de Home/Lookbook/Footer con easter egg `FIRST15`; accesibilidad integral WCAG AA, localización al español, code-splitting (`React.lazy`) y CSS modular por vista; suite de tests y `vite build` verificados. | Ambos | Completado |

### 4.3 Trazabilidad en GitHub — Pull Requests

| PR | Fecha de merge | Etapa | Rama | Resumen de cambios incluidos |
| --- | --- | --- | --- | --- |
| **#1** | 26/11/2026 | Etapa 3 | `feat/unify-fullstack-connect-api` | Unificación de frontend y backend en un único repositorio (monorepo) y primera integración completa con la API REST. |
| **#2** | 27/11/2026 | Etapa 4 | `fix-ld-ready-front` | Buscador inteligente del catálogo: búsqueda por categoría, soporte de plurales y acentos, eliminación de falsos positivos en descripciones y tests unitarios. |
| **#3** | 01/12/2026 | Etapa 4–5 | `feat/ld-ready-front` | Arquitectura responsive mobile en 3 capas (header de 3 slots, drawer lateral full-height, bottom tab bar y filtros colapsables); consolidación en `main` del catálogo conectado a MySQL, imágenes 100% locales, página Nosotros y guía de talles. |
| **#4** | 06/12/2026 | Etapa 5 | `feat/admin-panel-and-pre-defense-polish` | Panel Administrador en vivo (`#admin`) con métricas reales desde MySQL (`/api/orders/metrics`), órdenes precargadas, gestión de estados y CRUD de productos/stock; blindaje de carrito/checkout/auth (cupones reactivos, Google Sign-In COOP, Mis Órdenes) y limpieza de assets pesados. |
| **#5** | 06/12/2026 | Etapa 5 | `feat/nav-guest-order-claim` | Reordenamiento de navegación (**Nosotros · Catálogo · Contacto**), eliminación de la página independiente de Lookbooks, **reclamo de órdenes de invitado** (`POST /api/orders/:orderNumber/claim`) al iniciar sesión o registrarse, y actualización del drop editorial. |
| **#7** | 08/12/2026 | Etapa 5 | `feat/ui-responsive-polish` | Pulido integral responsive y de accesibilidad en CSS por vista, localización completa del catálogo y seed al español (`seed.sql`, `products.js`, `mockDb.js`) y correo de contacto `contacto@ldstore.com`. |
| **#6** | 09/12/2026 | Etapa 5 | `feat/home-updates` | Rediseño interactivo del Home (`Home.jsx` con palabra rotativa), Lookbook editorial 4:5 con overlay degradado, Footer renovado (`ELEGÍ L&D`) y easter egg *"¡ROMPÉ LA GRIETA!"* (`FIRST15`); accesibilidad integral WCAG AA (`useFocusTrap`, skip link, `BackToTopButton`, contraste `--pink-ink`, `:focus-visible`, targets `44x44px`, `prefers-reduced-motion`, `<progress>` y swatches `<svg>`); Modo Urbano persistente (`ld_urban_mode_v1`); code-splitting (`React.lazy` + `Suspense`) y CSS modularizado por vista. |

> *Nota sobre Etapas 1 y 2:* la definición inicial de marca, el primer esquema MySQL/Express y el maquetado base en React se desarrollaron en los repositorios previos a la unificación y quedaron consolidados en el historial del monorepo a partir del PR #1.
