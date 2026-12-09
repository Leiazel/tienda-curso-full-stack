-- ============================================================================
-- L&D STREETWEAR & FOOTWEAR — DATOS INICIALES (SEED)
-- Incluye indumentaria urbana, calzado urbano (precios en Pesos Argentinos ARS),
-- variantes por talle y color, códigos promocionales y usuarios de prueba.
-- ============================================================================

USE ld_store_db;

SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. CATEGORÍAS
-- ----------------------------------------------------------------------------
INSERT INTO categories (slug, name, product_type, description, display_order, is_active)
VALUES
  ('hoodies', 'Hoodies & Buzos', 'apparel', 'Buzos y hoodies heavyweight 480GSM de corte boxy urbano', 1, 1),
  ('pants', 'Pantalones & Cargos', 'apparel', 'Pantalones parachute cargo, utility y denim raw de calce relajado', 2, 1),
  ('tees', 'Remeras & Graphic Tees', 'apparel', 'Remeras oversized 300GSM con lavado ácido y estampas brutalistas', 3, 1),
  ('outerwear', 'Camperas & Outerwear', 'apparel', 'Camperas bomber, chaquetas técnicas y equipamiento de abrigo', 4, 1),
  ('sneakers', 'Zapatillas & Calzado Urbano', 'footwear', 'Zapatillas low-top, runners técnicos, sneakers y botas urbanas de suela esculpida', 5, 1),
  ('accessories', 'Accesorios Urbanos', 'accessory', 'Gorras técnicas, bolsos Cordura y beanies de punto pesado', 6, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  product_type = VALUES(product_type),
  description = VALUES(description),
  display_order = VALUES(display_order),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 2. PRODUCTOS (Indumentaria urbana + Calzado urbano + Accesorios — Precios en ARS)
-- ----------------------------------------------------------------------------
INSERT INTO products (
  slug, sku_prefix, category_id, product_type, name, subtitle, description,
  brand, gender, material, fit, price, compare_at_price, badge,
  image_url, gallery_urls, default_size, is_featured, is_active
)
VALUES
  (
    'ld-hoodie-01',
    'LD-HD-01',
    (SELECT id FROM categories WHERE slug = 'hoodies' LIMIT 1),
    'apparel',
    'L&D BOXY HEAVYWEIGHT HOODIE "NOCTURNE"',
    'Algodón Rústico 480GSM Carbón Lavado · Hombro Caído',
    'Buzo ancho y corto confeccionado en algodón rústico orgánico de 480GSM con lavado enzimático tono carbón, capucha de doble capa y estampa L&D en relieve sobre el pecho.',
    'L&D',
    'unisex',
    'Algodón orgánico rústico de 480GSM',
    'Calce cuadrado urbano',
    118000.00,
    138000.00,
    'CÁPSULA 01 · 28/250',
    '/images/products/ld-hoodie-01-depaul.jpg',
    JSON_ARRAY('/images/products/ld-hoodie-01-depaul.jpg'),
    'L',
    1,
    1
  ),
  (
    'ld-cargo-02',
    'LD-CG-02',
    (SELECT id FROM categories WHERE slug = 'pants' LIMIT 1),
    'apparel',
    'PARACHUTE CARGO PANTS V2 "UNDERPASS"',
    'Tejido Antidesgarro Oliva Técnico · 8 Bolsillos Utilitarios',
    'Pantalón cargo paracaídas con pinzas articuladas en las rodillas, ajuste elástico regulable en los tobillos y herrajes negros mate de alta resistencia, diseñado para caer con volumen sobre zapatillas robustas.',
    'L&D',
    'unisex',
    'Tejido técnico antidesgarro de algodón y nailon',
    'Calce holgado con caída amplia',
    142000.00,
    165000.00,
    'CÁPSULA 01 · 19/250',
    '/images/products/ld-cargo-02-depaul.jpg',
    JSON_ARRAY('/images/products/ld-cargo-02-depaul.jpg'),
    'M',
    1,
    1
  ),
  (
    'ld-tee-03',
    'LD-TE-03',
    (SELECT id FROM categories WHERE slug = 'tees' LIMIT 1),
    'apparel',
    'BRUTALIST ARCHIVE ACID TEE 07',
    'Algodón Pesado 300GSM · Serigrafía Rosa Neón',
    'Remera pesada de algodón peinado de 300GSM con lavado ácido desgastado, cuello grueso acanalado y serigrafía brutalista de archivo en rosa neón y blanco en frente y espalda.',
    'L&D',
    'unisex',
    'Algodón peinado pesado de 300GSM',
    'Calce holgado de hombro caído',
    64000.00,
    NULL,
    'CÁPSULA 01 · 42/250',
    '/images/products/ld-tee-03-depaul.jpg',
    JSON_ARRAY('/images/products/ld-tee-03-depaul.jpg'),
    'L',
    1,
    1
  ),
  (
    'ld-bomber-04',
    'LD-BM-04',
    (SELECT id FROM categories WHERE slug = 'outerwear' LIMIT 1),
    'apparel',
    'L&D DISTRESSED VARSITY BOMBER "ROOFTOP"',
    'Sarga Pesada y Parches de Felpilla L&D · Forro Matelaseado',
    'Campera universitaria amplia y corta con puños acanalados desgastados a mano, emblemas L&D en felpilla bordada, cierre metálico YKK® de doble vía y forrería interior satinada con costura romboidal.',
    'L&D',
    'unisex',
    'Sarga pesada de algodón y forro satinado matelaseado',
    'Calce holgado corto',
    225000.00,
    260000.00,
    'CÁPSULA 01 · 12/250',
    '/images/products/ld-bomber-04-depaul.jpg',
    JSON_ARRAY('/images/products/ld-bomber-04-depaul.jpg'),
    'L',
    1,
    1
  ),
  (
    'ld-sneaker-05',
    'LD-SN-05',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D LOW-TOP SNEAKER "CONCRETE DP7" (CÁPSULA 01)',
    'Primer Lanzamiento Cápsula · Cuero Vacuno y Gamuza',
    'Primera zapatilla del lanzamiento cápsula de L&D. Silueta urbana de caña baja en cuero vacuno blanco hueso, paneles de gamuza gris y detalles carmesí con lengüeta acolchada y suela de caucho esculpida.',
    'L&D',
    'unisex',
    'Cuero vacuno flor, gamuza y suela de caucho cosida',
    'Calce fiel al talle',
    189000.00,
    215000.00,
    'LANZAMIENTO CÁPSULA · 15/150',
    '/images/products/ld-sneaker-05-depaul.jpg',
    JSON_ARRAY('/images/products/ld-sneaker-05-depaul.jpg', '/images/products/shoe-concrete.jpg'),
    'US 9.5',
    1,
    1
  ),
  (
    'ld-utility-06',
    'LD-UT-06',
    (SELECT id FROM categories WHERE slug = 'accessories' LIMIT 1),
    'accessory',
    'UTILITY CROSSBODY BAG & BEANIE SET',
    'Bandolera Balística Cordura® + Gorro Tejido Acanalado',
    'Conjunto urbano táctico de dos piezas: bandolera cruzada en tejido Cordura® 1000D resistente al agua con correa regulable, acompañada de un gorro de punto grueso acanalado con etiqueta tejida L&D.',
    'L&D',
    'unisex',
    'Cordura® balística 1000D y tejido de punto grueso acanalado',
    'Talle único regulable',
    65000.00,
    NULL,
    'DISPONIBLE 34/250',
    '/images/products/ld-utility-06-set.jpg',
    JSON_ARRAY('/images/products/ld-utility-06-set.jpg'),
    'ONE SIZE',
    1,
    1
  ),
  (
    'ld-runner-07',
    'LD-RN-07',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D ASPHALT CHUNKY RUNNER',
    'Malla Antidesgarro Pizarra y Gamuza · Talón Rosa Neón',
    'Zapatilla urbana de suela voluminosa en tonos gris pizarra y carbón con paneles de gamuza cepillada, malla antidesgarro respirable, tirador trasero en rosa neón y entresuela de doble densidad.',
    'L&D',
    'unisex',
    'Gamuza cepillada, malla balística antidesgarro y EVA de doble densidad',
    'Calce fiel al talle',
    178000.00,
    NULL,
    'NUEVA CÁPSULA 04',
    '/images/products/ld-runner-asphalt.jpg',
    JSON_ARRAY('/images/products/ld-runner-asphalt.jpg', '/images/products/shoe-xperks.jpg'),
    'US 10',
    1,
    1
  ),
  (
    'ld-boot-08',
    'LD-BT-08',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D MONOLITH HIGH-TOP',
    'Cuero Negro Mate y Suela Dentada · Cierre Lateral',
    'Bota urbana de caña alta y silueta arquitectónica confeccionada en cuero vacuno mate granulado y nailon balístico, con cierre lateral metálico y suela dentada de máxima tracción.',
    'L&D',
    'unisex',
    'Cuero vacuno mate granulado, nailon balístico y caucho',
    'Horma cómoda de puntera amplia',
    230000.00,
    260000.00,
    'EDICIÓN LIMITADA 10/100',
    '/images/products/ld-monolith-hightop.jpg',
    JSON_ARRAY('/images/products/ld-monolith-hightop.jpg', '/images/products/shoe-mostro.jpg'),
    'US 10',
    1,
    1
  ),
  (
    'ld-denim-09',
    'LD-DN-09',
    (SELECT id FROM categories WHERE slug = 'pants' LIMIT 1),
    'apparel',
    'RAW SELVEDGE CARPENTER DENIM',
    'Mezclilla Índigo 14 oz · Costura Triple y Bolsillos Utilitarios',
    'Pantalón carpintero de corte ancho confeccionado en mezclilla cruda de 14 onzas con doble rodilla reforzada, costuras triples en contraste, presilla portaherramientas y herrajes metálicos grabados.',
    'L&D',
    'unisex',
    'Mezclilla cruda 100% algodón de 14 onzas',
    'Calce ancho holgado',
    145000.00,
    NULL,
    'PIEZA DE ARCHIVO',
    '/images/products/ld-denim-09-carpenter.jpg',
    JSON_ARRAY('/images/products/ld-denim-09-carpenter.jpg'),
    'M',
    0,
    1
  ),
  (
    'ld-cap-10',
    'LD-CP-10',
    (SELECT id FROM categories WHERE slug = 'accessories' LIMIT 1),
    'accessory',
    'L&D TECHNICAL 6-PANEL CAP',
    'Nailon Técnico Repelente al Agua · Logo Frontal Bordado',
    'Gorra urbana de seis paneles confeccionada en nailon técnico repelente al agua, con visera curva estructurada, bordado frontal L&D de alta densidad y correa trasera con hebilla metálica.',
    'L&D',
    'unisex',
    '100% nailon técnico repelente al agua',
    'Talle único regulable',
    42000.00,
    NULL,
    'EN STOCK',
    '/images/products/ld-cap-10-tech.jpg',
    JSON_ARRAY('/images/products/ld-cap-10-tech.jpg'),
    'ONE SIZE',
    0,
    1
  ),
  (
    'ld-sneaker-11',
    'LD-SN-11',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D CHALK COURT LOW',
    'Cuero Tiza y Puntera de Gamuza Arena · Suela Clásica',
    'Zapatilla minimalista de caña baja inspirada en el skate urbano, confeccionada en cuero vacuno color tiza, puntera reforzada de gamuza arena, lengüeta acolchada y suela cosida color crema.',
    'L&D',
    'unisex',
    'Cuero vacuno abatanado, gamuza arena y caucho clásico',
    'Calce fiel al talle',
    162000.00,
    NULL,
    'NUEVA CÁPSULA 04',
    '/images/products/ld-chalk-court.jpg',
    JSON_ARRAY('/images/products/ld-chalk-court.jpg', '/images/products/sneakers-topdown.jpg'),
    'US 9.5',
    1,
    1
  ),
  (
    'ld-sneaker-12',
    'LD-SN-12',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D NEON PULSE TECH',
    'Malla Obsidiana y Estructura Plateada · Rosa Neón / Azul Neón',
    'Zapatilla deportiva futurista con malla negra respirable, estructura lateral plateada, cordones rápidos reflectivos y estabilizador esculpido, disponible en dos variantes: Rosa Neón y Azul Neón.',
    'L&D',
    'unisex',
    'Malla técnica respirable, estructura metálica de TPU y suela EVA esculpida',
    'Calce fiel al talle',
    195000.00,
    220000.00,
    '2 COLORES · CÁPSULA 04',
    '/images/products/ld-neon-pulse-pink.jpg',
    JSON_ARRAY('/images/products/ld-neon-pulse-pink.jpg', '/images/products/ld-neon-pulse-blue.jpg'),
    'US 10',
    1,
    1
  ),
  (
    'ld-sneaker-13',
    'LD-SN-13',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D MOSS TERRAIN LOW',
    'Tejido Antidesgarro Oliva y Nobuk Arena · Suela Moteada',
    'Zapatilla urbana todoterreno en tejido antidesgarro verde musgo y nobuk arena, con puntera engomada negra de protección, sistema de ajuste rápido con tanca y suela moteada tono cemento.',
    'L&D',
    'unisex',
    'Nailon antidesgarro, nobuk arena y puntera engomada',
    'Calce fiel al talle',
    175000.00,
    NULL,
    'NUEVA CÁPSULA 04',
    '/images/products/ld-moss-terrain.jpg',
    JSON_ARRAY('/images/products/ld-moss-terrain.jpg'),
    'US 9.5',
    1,
    1
  ),
  (
    'ld-sneaker-14',
    'LD-SN-14',
    (SELECT id FROM categories WHERE slug = 'sneakers' LIMIT 1),
    'footwear',
    'L&D NEON PULSE TECH "NEON BLUE"',
    'Malla Obsidiana y Estructura Plateada · Edición Azul Neón',
    'Zapatilla deportiva futurista edición Azul Neón de L&D con malla negra respirable, estructura lateral plateada, cordones rápidos reflectivos y estabilizador esculpido en azul eléctrico.',
    'L&D',
    'unisex',
    'Malla técnica respirable, estructura metálica de TPU y suela EVA esculpida',
    'Calce fiel al talle',
    195000.00,
    220000.00,
    'NUEVA CÁPSULA 04 · AZUL NEÓN',
    '/images/products/ld-neon-pulse-blue.jpg',
    JSON_ARRAY('/images/products/ld-neon-pulse-blue.jpg', '/images/products/ld-neon-pulse-pink.jpg'),
    'US 10',
    1,
    1
  )
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  product_type = VALUES(product_type),
  name = VALUES(name),
  subtitle = VALUES(subtitle),
  description = VALUES(description),
  brand = VALUES(brand),
  material = VALUES(material),
  fit = VALUES(fit),
  price = VALUES(price),
  compare_at_price = VALUES(compare_at_price),
  badge = VALUES(badge),
  image_url = VALUES(image_url),
  gallery_urls = VALUES(gallery_urls),
  default_size = VALUES(default_size),
  is_featured = VALUES(is_featured),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 3. VARIANTES Y STOCK POR TALLE Y COLOR
-- ----------------------------------------------------------------------------
INSERT INTO product_variants (product_id, sku, size, color, color_hex, stock, is_active)
VALUES
  -- Hoodie 01 (S, M, L, XL)
  ((SELECT id FROM products WHERE slug = 'ld-hoodie-01' LIMIT 1), 'LD-HD-01-BLK-S',  'S',  'Washed Black', '#141414', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-hoodie-01' LIMIT 1), 'LD-HD-01-BLK-M',  'M',  'Washed Black', '#141414', 8, 1),
  ((SELECT id FROM products WHERE slug = 'ld-hoodie-01' LIMIT 1), 'LD-HD-01-BLK-L',  'L',  'Washed Black', '#141414', 9, 1),
  ((SELECT id FROM products WHERE slug = 'ld-hoodie-01' LIMIT 1), 'LD-HD-01-BLK-XL', 'XL', 'Washed Black', '#141414', 5, 1),

  -- Cargo Pants 02 (S, M, L, XL)
  ((SELECT id FROM products WHERE slug = 'ld-cargo-02' LIMIT 1), 'LD-CG-02-OLI-S',  'S',  'Olive Charcoal', '#2F332D', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-cargo-02' LIMIT 1), 'LD-CG-02-OLI-M',  'M',  'Olive Charcoal', '#2F332D', 7, 1),
  ((SELECT id FROM products WHERE slug = 'ld-cargo-02' LIMIT 1), 'LD-CG-02-OLI-L',  'L',  'Olive Charcoal', '#2F332D', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-cargo-02' LIMIT 1), 'LD-CG-02-OLI-XL', 'XL', 'Olive Charcoal', '#2F332D', 3, 1),

  -- Graphic Tee 03 (S, M, L, XL)
  ((SELECT id FROM products WHERE slug = 'ld-tee-03' LIMIT 1), 'LD-TE-03-ACD-S',  'S',  'Acid Charcoal', '#262626', 10, 1),
  ((SELECT id FROM products WHERE slug = 'ld-tee-03' LIMIT 1), 'LD-TE-03-ACD-M',  'M',  'Acid Charcoal', '#262626', 12, 1),
  ((SELECT id FROM products WHERE slug = 'ld-tee-03' LIMIT 1), 'LD-TE-03-ACD-L',  'L',  'Acid Charcoal', '#262626', 12, 1),
  ((SELECT id FROM products WHERE slug = 'ld-tee-03' LIMIT 1), 'LD-TE-03-ACD-XL', 'XL', 'Acid Charcoal', '#262626', 8, 1),

  -- Varsity Bomber 04 (S, M, L, XL)
  ((SELECT id FROM products WHERE slug = 'ld-bomber-04' LIMIT 1), 'LD-BM-04-BLK-S',  'S',  'Distressed Black', '#111111', 2, 1),
  ((SELECT id FROM products WHERE slug = 'ld-bomber-04' LIMIT 1), 'LD-BM-04-BLK-M',  'M',  'Distressed Black', '#111111', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-bomber-04' LIMIT 1), 'LD-BM-04-BLK-L',  'L',  'Distressed Black', '#111111', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-bomber-04' LIMIT 1), 'LD-BM-04-BLK-XL', 'XL', 'Distressed Black', '#111111', 2, 1),

  -- Low-Top Sneaker "Concrete DP7" 05 (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-80',  'US 8',   'Concrete Crimson', '#D92B2B', 2, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-90',  'US 9',   'Concrete Crimson', '#D92B2B', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-95',  'US 9.5', 'Concrete Crimson', '#D92B2B', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-100', 'US 10',  'Concrete Crimson', '#D92B2B', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-110', 'US 11',  'Concrete Crimson', '#D92B2B', 2, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1), 'LD-SN-05-CON-120', 'US 12',  'Concrete Crimson', '#D92B2B', 1, 1),

  -- Utility Bag & Beanie Set 06 (ONE SIZE)
  ((SELECT id FROM products WHERE slug = 'ld-utility-06' LIMIT 1), 'LD-UT-06-BLK-OS', 'ONE SIZE', 'Tactical Black', '#0A0A0A', 34, 1),

  -- Asphalt Chunky Runner 07 (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-80',  'US 8',   'Asphalt Grey', '#6E7275', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-90',  'US 9',   'Asphalt Grey', '#6E7275', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-95',  'US 9.5', 'Asphalt Grey', '#6E7275', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-100', 'US 10',  'Asphalt Grey', '#6E7275', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-110', 'US 11',  'Asphalt Grey', '#6E7275', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1), 'LD-RN-07-ASP-120', 'US 12',  'Asphalt Grey', '#6E7275', 2, 1),

  -- Monolith High-Top 08 (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1), 'LD-BT-08-BLK-80',  'US 8',  'Matte Black', '#0D0D0D', 2, 1),
  ((SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1), 'LD-BT-08-BLK-90',  'US 9',  'Matte Black', '#0D0D0D', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1), 'LD-BT-08-BLK-100', 'US 10', 'Matte Black', '#0D0D0D', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1), 'LD-BT-08-BLK-110', 'US 11', 'Matte Black', '#0D0D0D', 2, 1),
  ((SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1), 'LD-BT-08-BLK-120', 'US 12', 'Matte Black', '#0D0D0D', 1, 1),

  -- Raw Carpenter Denim 09 (S, M, L, XL)
  ((SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1), 'LD-DN-09-IND-S',  'S',  'Raw Indigo', '#1D2939', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1), 'LD-DN-09-IND-M',  'M',  'Raw Indigo', '#1D2939', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1), 'LD-DN-09-IND-L',  'L',  'Raw Indigo', '#1D2939', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1), 'LD-DN-09-IND-XL', 'XL', 'Raw Indigo', '#1D2939', 3, 1),

  -- Technical 6-Panel Cap 10 (ONE SIZE)
  ((SELECT id FROM products WHERE slug = 'ld-cap-10' LIMIT 1), 'LD-CP-10-BLK-OS', 'ONE SIZE', 'Onyx Nylon', '#121212', 25, 1),

  -- Chalk Court Low 11 (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-80',  'US 8',   'Chalk White', '#F0ECE1', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-90',  'US 9',   'Chalk White', '#F0ECE1', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-95',  'US 9.5', 'Chalk White', '#F0ECE1', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-100', 'US 10',  'Chalk White', '#F0ECE1', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-110', 'US 11',  'Chalk White', '#F0ECE1', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-11' LIMIT 1), 'LD-SN-11-CHK-120', 'US 12',  'Chalk White', '#F0ECE1', 2, 1),

  -- Neon Pulse Tech 12 — Variante 1: Neon Pink (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-80',  'US 8',   'Neon Pink', '#FF2E93', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-90',  'US 9',   'Neon Pink', '#FF2E93', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-95',  'US 9.5', 'Neon Pink', '#FF2E93', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-100', 'US 10',  'Neon Pink', '#FF2E93', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-110', 'US 11',  'Neon Pink', '#FF2E93', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-PNK-120', 'US 12',  'Neon Pink', '#FF2E93', 2, 1),

  -- Neon Pulse Tech 12 — Variante 2: Neon Blue (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-80',  'US 8',   'Neon Blue', '#00D4FF', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-90',  'US 9',   'Neon Blue', '#00D4FF', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-95',  'US 9.5', 'Neon Blue', '#00D4FF', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-100', 'US 10',  'Neon Blue', '#00D4FF', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-110', 'US 11',  'Neon Blue', '#00D4FF', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1), 'LD-SN-12-BLU-120', 'US 12',  'Neon Blue', '#00D4FF', 2, 1),

  -- Moss Terrain Low 13 (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-80',  'US 8',   'Moss Olive', '#556B2F', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-90',  'US 9',   'Moss Olive', '#556B2F', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-95',  'US 9.5', 'Moss Olive', '#556B2F', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-100', 'US 10',  'Moss Olive', '#556B2F', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-110', 'US 11',  'Moss Olive', '#556B2F', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-13' LIMIT 1), 'LD-SN-13-MOS-120', 'US 12',  'Moss Olive', '#556B2F', 2, 1),

  -- Neon Pulse Tech 14 — Neon Blue Edition (US 8 - US 12)
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-80',  'US 8',   'Neon Blue', '#00D4FF', 3, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-90',  'US 9',   'Neon Blue', '#00D4FF', 5, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-95',  'US 9.5', 'Neon Blue', '#00D4FF', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-100', 'US 10',  'Neon Blue', '#00D4FF', 6, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-110', 'US 11',  'Neon Blue', '#00D4FF', 4, 1),
  ((SELECT id FROM products WHERE slug = 'ld-sneaker-14' LIMIT 1), 'LD-SN-14-BLU-120', 'US 12',  'Neon Blue', '#00D4FF', 2, 1)
ON DUPLICATE KEY UPDATE
  stock = VALUES(stock),
  color = VALUES(color),
  color_hex = VALUES(color_hex),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 4. CÓDIGOS PROMOCIONALES (Montos en Pesos Argentinos ARS)
-- ----------------------------------------------------------------------------
INSERT INTO promo_codes (code, description, discount_type, discount_value, min_order_amount, max_uses, is_active)
VALUES
  ('FIRST15', '15% de descuento en tu primera compra (L&D Drop 04)', 'percentage', 15.00, 0.00, NULL, 1),
  ('URBAN10', '10% de descuento en indumentaria urbana (mínimo $50.000)', 'percentage', 10.00, 50000.00, 500, 1),
  ('SNEAKER20', '$20.000 de descuento en compras superiores a $150.000', 'fixed', 20000.00, 150000.00, 200, 1)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  discount_type = VALUES(discount_type),
  discount_value = VALUES(discount_value),
  min_order_amount = VALUES(min_order_amount),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 5. USUARIOS INICIALES (Admin: Admin1234! / Cliente: Cliente1234!)
-- ----------------------------------------------------------------------------
INSERT INTO users (first_name, last_name, email, password_hash, phone, role, is_active)
VALUES
  (
    'Admin',
    'L&D',
    'admin@ldstore.com',
    '$2b$10$z1TOMuLkMMg1jwltpov3k.u0Tl9O/35Op4H7lleB2FglaT90EmZyO',
    '+54 11 5555-0100',
    'admin',
    1
  ),
  (
    'Lucas',
    'Urbano',
    'cliente@ldstore.com',
    '$2b$10$ZeCDsZawmvM5laAlltICV.FhVzVRpn9no5u5cgOIv/4oqQkKfNYjS',
    '+54 11 5555-0199',
    'customer',
    1
  )
ON DUPLICATE KEY UPDATE
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  role = VALUES(role),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 6. ÓRDENES REALES DE DEMOSTRACIÓN (PARA MÉTRICAS Y PANEL DE ADMINISTRADOR)
-- ----------------------------------------------------------------------------
INSERT INTO orders (
  order_number,
  user_id,
  customer_name,
  customer_email,
  customer_phone,
  shipping_address,
  shipping_city,
  shipping_postal_code,
  promo_code_id,
  promo_code,
  subtotal,
  discount_amount,
  shipping_cost,
  total,
  payment_method,
  status,
  notes,
  created_at
)
VALUES
  (
    'LD-202601',
    (SELECT id FROM users WHERE email = 'cliente@ldstore.com' LIMIT 1),
    'Lucas Urbano',
    'cliente@ldstore.com',
    '+54 11 5555-0199',
    'Av. Santa Fe 2840',
    'Buenos Aires',
    '1425',
    (SELECT id FROM promo_codes WHERE code = 'FIRST15' LIMIT 1),
    'FIRST15',
    307000.00,
    46050.00,
    0.00,
    260950.00,
    'mercadopago',
    'delivered',
    'Entregado en portería',
    '2026-11-29 14:20:00'
  ),
  (
    'LD-202602',
    NULL,
    'Martina Ferreyra',
    'martina.f@example.com',
    '+54 11 4820-9910',
    'Honduras 4920',
    'Palermo, CABA',
    '1414',
    (SELECT id FROM promo_codes WHERE code = 'SNEAKER20' LIMIT 1),
    'SNEAKER20',
    225000.00,
    20000.00,
    0.00,
    205000.00,
    'card',
    'delivered',
    '3 cuotas sin interés',
    '2026-11-30 18:15:00'
  ),
  (
    'LD-202603',
    NULL,
    'Valentín Quiroga',
    'valentin.q@example.com',
    '+54 351 601-2233',
    'Bv. San Juan 640',
    'Córdoba',
    '5000',
    (SELECT id FROM promo_codes WHERE code = 'URBAN10' LIMIT 1),
    'URBAN10',
    206000.00,
    20600.00,
    0.00,
    185400.00,
    'transfer',
    'shipped',
    'Despachado por Andreani',
    '2026-12-01 11:40:00'
  ),
  (
    'LD-202604',
    (SELECT id FROM users WHERE email = 'cliente@ldstore.com' LIMIT 1),
    'Lucas Urbano',
    'cliente@ldstore.com',
    '+54 11 5555-0199',
    'Av. Santa Fe 2840',
    'Buenos Aires',
    '1425',
    NULL,
    NULL,
    195000.00,
    0.00,
    0.00,
    195000.00,
    'mercadopago',
    'paid',
    'Listo para empaquetar',
    '2026-12-02 16:05:00'
  ),
  (
    'LD-202605',
    NULL,
    'Camila Soria',
    'camila.soria@example.com',
    '+54 341 590-8112',
    'Córdoba 1580',
    'Rosario',
    '2000',
    (SELECT id FROM promo_codes WHERE code = 'SNEAKER20' LIMIT 1),
    'SNEAKER20',
    272000.00,
    20000.00,
    0.00,
    252000.00,
    'card',
    'paid',
    'Pago acreditado con Visa',
    '2026-12-03 20:10:00'
  ),
  (
    'LD-202606',
    NULL,
    'Tomás Benítez',
    'tomas.b@example.com',
    '+54 11 6332-4410',
    'Av. Rivadavia 5120',
    'Caballito, CABA',
    '1424',
    NULL,
    NULL,
    178000.00,
    0.00,
    0.00,
    178000.00,
    'transfer',
    'pending',
    'Esperando comprobante de transferencia',
    '2026-12-04 13:25:00'
  ),
  (
    'LD-202607',
    NULL,
    'Sofía Alarcón',
    'sofia.alarcon@example.com',
    '+54 221 440-7788',
    'Calle 12 N° 845',
    'La Plata',
    '1900',
    (SELECT id FROM promo_codes WHERE code = 'FIRST15' LIMIT 1),
    'FIRST15',
    210000.00,
    31500.00,
    0.00,
    178500.00,
    'cash',
    'pending',
    'Retira y abona en showroom',
    '2026-12-05 19:50:00'
  ),
  (
    'LD-202608',
    NULL,
    'Nicolás Paredes',
    'nico.paredes@example.com',
    '+54 11 5109-3300',
    'Av. Cabildo 2150',
    'Belgrano, CABA',
    '1428',
    NULL,
    NULL,
    145000.00,
    0.00,
    0.00,
    145000.00,
    'card',
    'cancelled',
    'Cancelada por solicitud del cliente',
    '2026-12-05 10:15:00'
  )
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  total = VALUES(total);

DELETE FROM order_items
WHERE order_id IN (SELECT id FROM orders WHERE order_number LIKE 'LD-2026%');

INSERT INTO order_items (
  order_id,
  product_id,
  variant_id,
  product_name,
  sku,
  size,
  color,
  unit_price,
  quantity,
  line_total
)
VALUES
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202601' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-sneaker-05' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-SN-05-CON-95' LIMIT 1),
    'L&D LOW-TOP SNEAKER "CONCRETE DP7" (CÁPSULA 01)',
    'LD-SN-05-CON-95',
    'US 9.5',
    'Concrete Off-White',
    189000.00,
    1,
    189000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202601' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-hoodie-01' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-HD-01-CHR-L' LIMIT 1),
    'L&D BOXY HEAVYWEIGHT HOODIE "NOCTURNE"',
    'LD-HD-01-CHR-L',
    'L',
    'Washed Charcoal',
    118000.00,
    1,
    118000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202602' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-bomber-04' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-BM-04-BLK-L' LIMIT 1),
    'L&D DISTRESSED VARSITY BOMBER "ROOFTOP"',
    'LD-BM-04-BLK-L',
    'L',
    'Distressed Black',
    225000.00,
    1,
    225000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202603' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-cargo-02' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-CG-02-OLV-M' LIMIT 1),
    'PARACHUTE CARGO PANTS V2 "UNDERPASS"',
    'LD-CG-02-OLV-M',
    'M',
    'Technical Olive',
    142000.00,
    1,
    142000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202603' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-tee-03' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-TE-03-ACD-L' LIMIT 1),
    'BRUTALIST ARCHIVE ACID TEE 07',
    'LD-TE-03-ACD-L',
    'L',
    'Acid Black',
    64000.00,
    1,
    64000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202604' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-sneaker-12' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-SN-12-PNK-100' LIMIT 1),
    'L&D NEON PULSE TECH',
    'LD-SN-12-PNK-100',
    'US 10',
    'Neon Pink',
    195000.00,
    1,
    195000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202605' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-boot-08' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-BT-08-BLK-100' LIMIT 1),
    'L&D MONOLITH HIGH-TOP',
    'LD-BT-08-BLK-100',
    'US 10',
    'Matte Black',
    230000.00,
    1,
    230000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202605' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-cap-10' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-CP-10-BLK-OS' LIMIT 1),
    'L&D TECHNICAL 6-PANEL CAP',
    'LD-CP-10-BLK-OS',
    'ONE SIZE',
    'Stealth Black',
    42000.00,
    1,
    42000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202606' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-runner-07' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-RN-07-SLT-100' LIMIT 1),
    'L&D ASPHALT CHUNKY RUNNER',
    'LD-RN-07-SLT-100',
    'US 10',
    'Asphalt Slate',
    178000.00,
    1,
    178000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202607' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-DN-09-IND-M' LIMIT 1),
    'RAW SELVEDGE CARPENTER DENIM',
    'LD-DN-09-IND-M',
    'M',
    'Raw Indigo',
    145000.00,
    1,
    145000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202607' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-utility-06' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-UT-06-BLK-OS' LIMIT 1),
    'UTILITY CROSSBODY BAG & BEANIE SET',
    'LD-UT-06-BLK-OS',
    'ONE SIZE',
    'Tactical Black',
    65000.00,
    1,
    65000.00
  ),
  (
    (SELECT id FROM orders WHERE order_number = 'LD-202608' LIMIT 1),
    (SELECT id FROM products WHERE slug = 'ld-denim-09' LIMIT 1),
    (SELECT id FROM product_variants WHERE sku = 'LD-DN-09-IND-L' LIMIT 1),
    'RAW SELVEDGE CARPENTER DENIM',
    'LD-DN-09-IND-L',
    'L',
    'Raw Indigo',
    145000.00,
    1,
    145000.00
  );
