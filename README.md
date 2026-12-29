# L&D™ Streetwear & Footwear

[![CI](https://github.com/Leiazel/tienda-curso-full-stack/actions/workflows/ci.yml/badge.svg)](https://github.com/Leiazel/tienda-curso-full-stack/actions/workflows/ci.yml)

Aplicación web **Full Stack** unificada de comercio electrónico orientada a indumentaria urbana, calzado y accesorios, desarrollada como Trabajo Final Integrador del **Curso de Desarrollo Full Stack — Fundación CILSA**.

> **Nota:** proyecto académico sin fines comerciales. L&D™, sus productos y precios son ficticios y no están a la venta. Las fotos de personas son solo ilustrativas: no implican vínculo, patrocinio ni respaldo de quienes aparecen.

📄 **Documentación del proyecto:** consultá el alcance completo, la arquitectura, la división de roles, el cronograma y la trazabilidad de Pull Requests en [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md).

## Vista Previa

| Inicio (Modo Claro) | Inicio (Modo Urbano + Destacados) |
| :---: | :---: |
| ![Inicio Modo Claro](docs/screenshots/home-claro.png) | ![Inicio Modo Urbano](docs/screenshots/home-urbano.png) |

| Vista Rápida y Stock por Talle | Panel Administrador en Vivo (MySQL) |
| :---: | :---: |
| ![QuickView Sneakers](docs/screenshots/quickview-sneakers.png) | ![Panel Administrador](docs/screenshots/panel-admin-metricas.png) |

<details>
<summary>📱 Ver captura de experiencia Mobile responsive en 3 capas</summary>
<p align="center">
  <img src="docs/screenshots/vista-mobile.png" alt="Vista mobile responsive L&D" width="280" />
</p>
</details>

## Equipo

- **Fernández, Damián Ezequiel** ([@Leiazel](https://github.com/Leiazel)) — Backend (Node.js / Express 5), API REST, Panel Admin, tests automatizados y diseño conjunto de Base de Datos (MySQL).
- **Ramírez, Ludmila Belén** ([@ludmirz](https://github.com/ludmirz)) — Frontend (React 19, Vite, Bootstrap 5, CSS), diseño UI streetwear y diseño conjunto de Base de Datos (MySQL).

## Stack Tecnológico

| Capa | Tecnologías |
| --- | --- |
| **Frontend** | React 19, Vite 6, Bootstrap 5, CSS3 (diseño editorial brutalista, Modo Claro/Urbano y navegación mobile en 3 capas) |
| **Backend** | Node.js (ESM), Express 5, Helmet (con COOP `same-origin-allow-popups`), CORS, bcryptjs, JWT |
| **Base de Datos** | MySQL 8.0 (9 tablas relacionales + seed), Docker Compose + phpMyAdmin |
| **Testing** | `node --test` (30 casos de prueba en 6 suites: API, auth, órdenes, reclamo de orden, productos y validación SQL) |

## Estructura del Repositorio

```text
tienda-curso-full-stack/
├── src/                     # Frontend React (páginas, componentes, API client, estilos)
│   ├── api/                 # Cliente HTTP (fetch), helpers de catálogo, variantes y filtros
│   ├── components/          # Navbar, MobileBottomNav, Footer, CartDrawer, QuickViewModal, CheckoutModal, AuthModal, etc.
│   ├── data/                # Catálogo fallback local (14 productos) y slides editoriales
│   ├── pages/               # HomePage, AboutPage, CatalogPage, ContactPage, AdminPage
│   └── styles/              # Hojas de estilo (dich.css + CSS modularizado por vista) con soporte Modo Urbano y responsive mobile
├── server/                  # Backend Express 5 modular (routes, controllers, services, middlewares, config, db)
├── database/                # schema.sql (9 tablas) y seed.sql (14 productos, variantes, cupones y usuarios)
├── docs/                    # Documentación del proyecto, capturas y trazabilidad de PRs
├── public/images/products/  # Imágenes locales propias de los 14 productos
├── images/dich/             # Assets editoriales (hero, lookbook y drop De Paul)
├── fonts/                   # Tipografías locales autoalojadas (Archivo Black, Anton, Inter, etc.)
├── tests/                   # Tests automatizados con node --test y validación sintáctica de SQL
├── docker-compose.yml       # Servicios MySQL 8.0 (:3306) + phpMyAdmin (:8081)
└── vite.config.js           # Configuración Vite con proxy /api hacia http://localhost:3000
```

## Funcionalidades Principales

- **Navegación unificada y arquitectura mobile en 3 capas:** barra superior fija con orden **Nosotros · Catálogo · Contacto** (+ acceso a **Admin** para cuentas con rol `admin`), Modo Urbano (dark mode), drawer lateral móvil, barra inferior fija (`MobileBottomNav`) y filtros colapsables touch-friendly.
- **Catálogo dinámico desde MySQL:** 14 productos (indumentaria, sneakers y accesorios) con imágenes 100% locales, filtros combinables por tipo, categoría, talle, rango de precios en ARS y stock disponible, ordenamiento, chips removibles, skeleton loaders, modo offline de respaldo y búsqueda inteligente tolerante a acentos, plurales y categorías.
- **Vista rápida (`QuickViewModal`):** galería multi-ángulo con miniaturas y flechas, selector de color y talle con stock en tiempo real por variante y **Guía de Talles** interactiva (`US / AR / EU / CM` y `S–XL`).
- **Carrito persistente y Checkout transaccional:**
  - Sincronización automática de precios y stock real por variante contra `/api/products`, control de tope máximo en UI y acción rápida `"VER CARRITO →"` en notificaciones.
  - Códigos promocionales con validación en servidor (`FIRST15`, `URBAN10`, `SNEAKER20`), chips rápidos, botón para quitar cupón y revalidación automática de monto mínimo al modificar cantidades.
  - Resumen detallado de prendas previo al pago, instrucciones dinámicas por método de pago (`Mercado Pago`, `Tarjeta`, `Transferencia`, `Efectivo`), registro en MySQL con transacción `FOR UPDATE`, descuento atómico de stock y comprobante con número de orden (`#LD-XXXXXX`).
- **Autenticación, Reclamo de Órdenes e Historial:**
  - Registro y login con JWT (con mostrar/ocultar y confirmación de contraseña) + soporte para **Google Sign-In** (`/api/auth/google`).
  - **Reclamo de órdenes de invitado (`Guest Order Claim`):** si un cliente compra sin iniciar sesión, puede iniciar sesión o crear cuenta desde el comprobante para asociar automáticamente su pedido `#LD-XXXXXX` mediante `POST /api/orders/:orderNumber/claim`.
  - Historial **Mis órdenes** con detalle expandible de productos, talles y estados.
- **Panel Administrador en vivo (`AdminPage`):** accesible para usuarios con rol `admin` (`#admin`), con métricas de ventas desde MySQL (`GET /api/orders/metrics`) y auto-sincronización periódica, gestión/filtrado de órdenes con cambio de estado (y reposición automática de stock al cancelar), más alta/edición de productos, precios y stock por variante.
- **Comunidad y Marca:** página **Nosotros** (manifiesto, materiales y proceso), bloque editorial en Inicio, **Contacto** conectado a MySQL (`POST /api/contacts`) y suscripción al Drop List (`POST /api/newsletter/subscribe`).

## Cómo levantar el proyecto localmente

### 1. Instalar dependencias y configurar entorno

```bash
npm install
cp .env.example .env
```

Variables opcionales destacadas en `.env`:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`: credenciales de MySQL (con Docker Compose son `ld_user` / `ld_password` / `ld_store_db`).
- `GOOGLE_CLIENT_ID`: habilita el botón de Google Sign-In en `AuthModal`.
- `PROTECT_ADMIN_ROUTES`: en `true` exige JWT con rol `admin` en endpoints de gestión.

### 2. Levantar MySQL 8.0 (con Docker) e inicializar tablas + seed

```bash
docker compose up -d
npm run db:setup
```

Esto deja disponible **MySQL 8.0** en `:3306` y **phpMyAdmin** en `http://localhost:8081`. *(También podés usar una instancia local de MySQL 8.0 ajustando las variables `DB_*` en `.env`).*

### 3. Ejecutar en desarrollo (2 terminales)

```bash
# Terminal 1 — API REST en http://localhost:3000
npm run dev:api

# Terminal 2 — Frontend Vite en http://localhost:5173 (con proxy /api -> :3000)
npm run dev
```

### 4. Ejecutar en modo producción unificado (1 terminal)

```bash
npm run build
npm start
```

La aplicación completa (Frontend compilado en `dist/` + imágenes + API `/api`) queda disponible en `http://localhost:3000`.

### 5. Ejecutar tests automatizados

```bash
npm test
```

## Datos de prueba (Seed)

- **Cuentas precargadas:**
  - **Admin:** `admin@ldstore.com` / `Admin1234!` (habilita la pestaña **ADMIN** en la barra de navegación)
  - **Cliente:** `cliente@ldstore.com` / `Cliente1234!`
- **Códigos promocionales activos:**
  - `FIRST15` — 15% OFF sin mínimo de compra
  - `URBAN10` — 10% OFF en compras desde \$50.000
  - `SNEAKER20` — \$20.000 OFF en compras desde \$150.000

## Endpoints principales de la API (`/api`)

| Recurso | Endpoints |
| --- | --- |
| **Salud e Índice** | `GET /api`, `GET /api/health`, `GET /api/health?strict=true` |
| **Autenticación** | `GET /api/auth/config`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me` |
| **Catálogo y Stock** | `GET /api/categories`, `GET /api/products`, `GET /api/products/:idOrSlug`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`, `PATCH /api/products/:id/variants/:variantId/stock` |
| **Cupones** | `GET /api/promo-codes`, `POST /api/promo-codes/validate`, `POST /api/promo-codes` |
| **Órdenes y Métricas** | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/metrics`, `GET /api/orders/my-orders`, `POST /api/orders/:orderNumber/claim`, `GET /api/orders/:idOrNumber`, `PATCH /api/orders/:id/status` |
| **Comunidad** | `POST /api/newsletter/subscribe`, `GET /api/newsletter`, `POST /api/contacts`, `GET /api/contacts`, `PATCH /api/contacts/:id/status` |
