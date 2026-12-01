# L&D™ Streetwear & Footwear

Aplicación web **Full Stack** unificada de comercio electrónico orientada a indumentaria urbana, calzado y accesorios, desarrollada como Trabajo Final Integrador del **Curso de Desarrollo Full Stack — Fundación CILSA**.

## Equipo

- **Fernández, Damián Ezequiel** ([@Leiazel](https://github.com/Leiazel)) — Backend (Node.js / Express 5), API REST, tests automatizados y diseño conjunto de Base de Datos (MySQL).
- **Ramírez, Ludmila Belén** ([@ludmirz](https://github.com/ludmirz)) — Frontend (React 19, Vite, Bootstrap 5, CSS), diseño UI streetwear y diseño conjunto de Base de Datos (MySQL).

## Stack Tecnológico

| Capa | Tecnologías |
| --- | --- |
| **Frontend** | React 19, Vite 6, Bootstrap 5, CSS3 (diseño editorial brutalista + Modo Urbano) |
| **Backend** | Node.js (ESM), Express 5, Helmet, CORS, bcryptjs, JWT |
| **Base de Datos** | MySQL 8.0 (9 tablas relacionales + seed), Docker Compose + phpMyAdmin |
| **Testing** | `node --test` (28 tests en 6 suites: API, auth, órdenes, productos y validación SQL) |

## Estructura del Repositorio

```text
tienda-curso-full-stack/
├── src/                     # Frontend React (páginas, componentes, API client, estilos)
│   ├── api/                 # Cliente HTTP (fetch), helpers de catálogo y filtros
│   ├── components/          # Navbar, Footer, CartDrawer, QuickViewModal, CheckoutModal, AuthModal
│   ├── data/                # Catálogo fallback local (14 productos)
│   ├── pages/               # HomePage, CatalogPage, AboutPage, LookbookPage, ContactPage
│   └── styles/              # Hoja de estilos principal (dich.css) con soporte Modo Urbano
├── server/                  # Backend Express 5 modular (routes, controllers, services, middlewares, db)
├── database/                # schema.sql (9 tablas) y seed.sql (datos iniciales + variantes + cupones)
├── public/images/products/  # Imágenes locales propias de todos los productos
├── tests/                   # Tests automatizados con node --test y validación SQL
├── docker-compose.yml       # Servicios MySQL 8.0 + phpMyAdmin
└── vite.config.js           # Configuración Vite con proxy /api e /images hacia :3000
```

## Funcionalidades Principales

- **Catálogo dinámico desde MySQL:** 14 productos (indumentaria, sneakers y accesorios) con imágenes 100% locales, filtros por categoría/tipo/talle/precio/stock, ordenamiento y búsqueda tolerante a acentos, plurales y categorías.
- **Vista rápida (`QuickViewModal`):** galería multi-ángulo con miniaturas, selector de color y talle con stock en tiempo real y **Guía de Talles** interactiva (US/AR/EU/CM y S–XL).
- **Carrito persistente y Checkout transaccional:** control de stock máximo por variante, validación de códigos promocionales (`FIRST15`, `URBAN10`, `SNEAKER20`), registro de orden en MySQL con descuento atómico de stock y comprobante con número de orden (`LD-XXXXXX`).
- **Autenticación y Cuenta:** registro/login con JWT, soporte para Google Sign-In e historial de compras (**Mis órdenes**).
- **Páginas editoriales y comunidad:** Inicio, Catálogo, Nosotros (manifiesto y materiales), Lookbooks interactivo (con acceso directo a Vista Rápida), Contacto conectado a MySQL y suscripción al Drop List (Newsletter).

## Cómo levantar el proyecto localmente

### 1. Instalar dependencias y configurar entorno

```bash
npm install
cp .env.example .env
```

### 2. Levantar MySQL 8.0 (con Docker) e inicializar tablas + seed

```bash
docker compose up -d
npm run db:setup
```

*(También podés usar una instancia local de MySQL 8.0 configurando `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` en `.env`).*

### 3. Ejecutar en desarrollo (2 terminales)

```bash
# Terminal 1 — API REST en http://localhost:3000
npm run dev:api

# Terminal 2 — Frontend Vite en http://localhost:5173 (con proxy a /api)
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

## Endpoints principales de la API (`/api`)

| Recurso | Endpoints |
| --- | --- |
| **Salud** | `GET /api/health`, `GET /api/health?strict=true` |
| **Autenticación** | `GET /api/auth/config`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me` |
| **Catálogo** | `GET /api/categories`, `GET /api/products`, `GET /api/products/:slug` (+ CRUD admin) |
| **Cupones** | `GET /api/promo-codes`, `POST /api/promo-codes/validate` |
| **Órdenes** | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:idOrNumber` |
| **Comunidad** | `POST /api/newsletter/subscribe`, `POST /api/contacts` |
