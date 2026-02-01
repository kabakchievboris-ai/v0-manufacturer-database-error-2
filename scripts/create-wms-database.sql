-- WMS Database Schema for Multi-Warehouse Management System
-- Supports: Multi-location, Supplier Integration, Service Module, Drop-shipping

-- ============================================================================
-- 1. LOCATIONS (Складове и Локации)
-- ============================================================================

-- Таблица за складове (физически локации)
CREATE TABLE IF NOT EXISTS warehouses (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL, -- например 'MAIN', 'SAT-A', 'SAT-B', 'SHOP', 'SERVICE'
    name VARCHAR(255) NOT NULL, -- например 'Главен склад', 'Склад А', 'Магазин'
    type VARCHAR(50) NOT NULL, -- 'main', 'satellite', 'shop', 'service', 'virtual'
    address TEXT,
    manager_name VARCHAR(255),
    contact_phone VARCHAR(50),
    contact_email VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    is_virtual BOOLEAN DEFAULT false, -- За виртуални складове на доставчици
    supplier_id INTEGER REFERENCES suppliers(id), -- Ако е виртуален склад
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица за конкретни локации вътре в складовете (рафтове, зони)
CREATE TABLE IF NOT EXISTS warehouse_locations (
    id SERIAL PRIMARY KEY,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    location_code VARCHAR(50) NOT NULL, -- например 'A-12', 'Рафт-3', 'Зона-Б'
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(warehouse_id, location_code)
);

-- ============================================================================
-- 2. SUPPLIERS (Доставчици/Дистрибутори)
-- ============================================================================

CREATE TABLE IF NOT EXISTS suppliers (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL, -- например 'Husqvarna България', 'Андреас Щил'
    company_name VARCHAR(255),
    vat_number VARCHAR(50),
    address TEXT,
    contact_person VARCHAR(255),
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),
    
    -- Настройки за интеграция
    api_enabled BOOLEAN DEFAULT false,
    api_url TEXT,
    api_key TEXT,
    feed_type VARCHAR(50), -- 'api', 'xml', 'csv', 'manual'
    feed_url TEXT,
    feed_schedule VARCHAR(50), -- 'daily', 'hourly', 'realtime'
    last_sync_at TIMESTAMP,
    
    -- Условия за работа
    payment_terms INTEGER DEFAULT 30, -- дни
    min_order_amount DECIMAL(10,2) DEFAULT 0,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    
    -- Drop-shipping настройки
    supports_dropshipping BOOLEAN DEFAULT false,
    dropship_email VARCHAR(255), -- Имейл за изпращане на етикети
    
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 3. PRODUCTS (Продукти с пълна номенклатура)
-- ============================================================================

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    
    -- Идентификация
    sku VARCHAR(100) UNIQUE NOT NULL, -- Вашият вътрешен номер
    mpn VARCHAR(100), -- Manufacturer Part Number (оригинален номер)
    ean VARCHAR(50), -- Европейски баркод
    upc VARCHAR(50),
    isbn VARCHAR(50),
    jan VARCHAR(50),
    barcode VARCHAR(100), -- Допълнителен баркод
    
    -- Основна информация
    name VARCHAR(500) NOT NULL,
    name_en VARCHAR(500),
    description TEXT,
    description_en TEXT,
    
    -- Категоризация
    category_id INTEGER REFERENCES categories(id),
    brand VARCHAR(255), -- Марка: STIHL, Husqvarna, и т.н.
    model VARCHAR(255), -- Модел
    
    -- Снимки и файлове
    main_image VARCHAR(500), -- URL на основната снимка
    images JSONB, -- Масив с допълнителни снимки
    documents JSONB, -- Ръководства, сертификати и т.н.
    
    -- Ценообразуване
    purchase_price DECIMAL(10,2) DEFAULT 0, -- Доставна цена (без ДДС)
    rrp DECIMAL(10,2), -- Recommended Retail Price (препоръчителна)
    sell_price DECIMAL(10,2) NOT NULL, -- Вашата продажна цена
    margin_percent DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE 
            WHEN sell_price > 0 THEN ((sell_price - purchase_price) / sell_price * 100)
            ELSE 0
        END
    ) STORED,
    
    -- Доставчик
    primary_supplier_id INTEGER REFERENCES suppliers(id),
    supplier_sku VARCHAR(100), -- SKU при доставчика
    
    -- Складова информация
    unit VARCHAR(50) DEFAULT 'бр', -- Мерна единица
    weight DECIMAL(10,3), -- kg
    dimensions VARCHAR(100), -- ДхШхВ в см
    
    -- Проследяване
    track_serial_numbers BOOLEAN DEFAULT false, -- За машини
    is_service_part BOOLEAN DEFAULT false, -- Дали е резервна част за сервиз
    warranty_months INTEGER DEFAULT 24,
    
    -- Статус
    is_active BOOLEAN DEFAULT true,
    is_available_online BOOLEAN DEFAULT true,
    
    -- SEO и мета данни
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords TEXT,
    
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индекси за бързо търсене по баркодове
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_mpn ON products(mpn);
CREATE INDEX idx_products_ean ON products(ean);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_brand ON products(brand);

-- ============================================================================
-- 4. PRODUCT STOCK (Наличности по складове и локации)
-- ============================================================================

CREATE TABLE IF NOT EXISTS product_stock (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    location_id INTEGER REFERENCES warehouse_locations(id), -- Конкретна локация
    
    quantity INTEGER DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0, -- Резервирано за поръчки
    available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
    
    min_stock_level INTEGER DEFAULT 0, -- Минимално ниво за препоръка
    max_stock_level INTEGER DEFAULT 0,
    reorder_point INTEGER DEFAULT 0, -- Точка за повторна поръчка
    
    last_stock_check TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(product_id, warehouse_id, location_id)
);

-- Индекси
CREATE INDEX idx_product_stock_product ON product_stock(product_id);
CREATE INDEX idx_product_stock_warehouse ON product_stock(warehouse_id);

-- ============================================================================
-- 5. SERIAL NUMBERS (Проследяване на серийни номера за машини)
-- ============================================================================

CREATE TABLE IF NOT EXISTS product_serial_numbers (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    serial_number VARCHAR(255) UNIQUE NOT NULL,
    
    -- Текуща локация
    current_warehouse_id INTEGER REFERENCES warehouses(id),
    current_location_id INTEGER REFERENCES warehouse_locations(id),
    
    -- Статус
    status VARCHAR(50) DEFAULT 'in_stock', -- 'in_stock', 'sold', 'in_service', 'defective'
    
    -- Данни за продажба
    sold_to_customer_id INTEGER,
    sold_at TIMESTAMP,
    warranty_expires_at TIMESTAMP,
    
    purchase_date TIMESTAMP,
    purchase_price DECIMAL(10,2),
    
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_serial_numbers_product ON product_serial_numbers(product_id);
CREATE INDEX idx_serial_numbers_serial ON product_serial_numbers(serial_number);

-- ============================================================================
-- 6. STOCK MOVEMENTS (Складови движения)
-- ============================================================================

CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id),
    serial_number_id INTEGER REFERENCES product_serial_numbers(id),
    
    -- Откъде/Накъде
    from_warehouse_id INTEGER REFERENCES warehouses(id),
    from_location_id INTEGER REFERENCES warehouse_locations(id),
    to_warehouse_id INTEGER REFERENCES warehouses(id),
    to_location_id INTEGER REFERENCES warehouse_locations(id),
    
    quantity INTEGER NOT NULL,
    
    -- Тип движение
    movement_type VARCHAR(50) NOT NULL, 
    -- 'receive' (получаване), 'transfer' (трансфер), 'adjustment' (корекция),
    -- 'sale' (продажба), 'service' (изписване за сервиз), 'return' (връщане)
    
    -- Референции
    reference_type VARCHAR(50), -- 'purchase_order', 'sales_order', 'service_ticket', 'manual'
    reference_id INTEGER,
    reference_number VARCHAR(100),
    
    -- Детайли
    reason TEXT,
    notes TEXT,
    
    -- Кой е направил движението
    performed_by_user_id INTEGER,
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_date ON stock_movements(performed_at);

-- ============================================================================
-- 7. PURCHASE ORDERS (Поръчки към доставчици)
-- ============================================================================

CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    po_number VARCHAR(100) UNIQUE NOT NULL,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    
    -- Адрес за доставка
    delivery_warehouse_id INTEGER REFERENCES warehouses(id),
    delivery_address TEXT,
    
    -- Статус
    status VARCHAR(50) DEFAULT 'draft', 
    -- 'draft', 'sent', 'confirmed', 'partially_received', 'received', 'cancelled'
    
    -- Суми
    subtotal DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) DEFAULT 0,
    
    -- Дати
    order_date DATE NOT NULL,
    expected_delivery_date DATE,
    actual_delivery_date DATE,
    
    -- Drop-shipping
    is_dropship BOOLEAN DEFAULT false,
    dropship_customer_address TEXT,
    dropship_tracking_number VARCHAR(255),
    
    notes TEXT,
    created_by_user_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
    id SERIAL PRIMARY KEY,
    po_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    
    quantity INTEGER NOT NULL,
    received_quantity INTEGER DEFAULT 0,
    
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 8. SERVICE MODULE (Сервизни заявки)
-- ============================================================================

CREATE TABLE IF NOT EXISTS service_tickets (
    id SERIAL PRIMARY KEY,
    ticket_number VARCHAR(100) UNIQUE NOT NULL,
    
    -- Клиент
    customer_id INTEGER,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(50),
    customer_email VARCHAR(255),
    
    -- Машина
    product_id INTEGER REFERENCES products(id),
    serial_number VARCHAR(255),
    brand VARCHAR(255),
    model VARCHAR(255),
    purchase_date DATE,
    warranty_status VARCHAR(50), -- 'in_warranty', 'out_of_warranty'
    
    -- Проблем
    problem_description TEXT NOT NULL,
    technician_notes TEXT,
    
    -- Статус
    status VARCHAR(50) DEFAULT 'received',
    -- 'received', 'diagnosed', 'waiting_parts', 'in_repair', 'ready', 'delivered', 'cancelled'
    
    -- Дати
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    diagnosed_at TIMESTAMP,
    repair_started_at TIMESTAMP,
    completed_at TIMESTAMP,
    delivered_at TIMESTAMP,
    
    -- Финанси
    estimated_cost DECIMAL(10,2),
    final_cost DECIMAL(10,2),
    labor_cost DECIMAL(10,2),
    parts_cost DECIMAL(10,2),
    
    -- Техник
    assigned_technician_id INTEGER,
    
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Части използвани в сервиза
CREATE TABLE IF NOT EXISTS service_parts_used (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES service_tickets(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2),
    
    -- Откъде е взета частта
    from_warehouse_id INTEGER REFERENCES warehouses(id),
    from_location_id INTEGER REFERENCES warehouse_locations(id),
    
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    issued_by_user_id INTEGER
);

-- ============================================================================
-- 9. SUPPLIER STOCK FEED (Виртуален склад от доставчици)
-- ============================================================================

CREATE TABLE IF NOT EXISTS supplier_stock (
    id SERIAL PRIMARY KEY,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    
    -- Идентификация на продукта при доставчика
    supplier_sku VARCHAR(100) NOT NULL,
    supplier_product_name VARCHAR(500),
    
    -- Мапване към нашия продукт (ако съществува)
    our_product_id INTEGER REFERENCES products(id),
    mpn VARCHAR(100), -- За търсене
    ean VARCHAR(50),
    
    -- Наличност
    quantity INTEGER DEFAULT 0,
    price DECIMAL(10,2),
    availability_status VARCHAR(50), -- 'in_stock', 'low_stock', 'out_of_stock', 'discontinued'
    
    delivery_days INTEGER, -- Дни за доставка
    
    -- Синхронизация
    last_synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(supplier_id, supplier_sku)
);

CREATE INDEX idx_supplier_stock_supplier ON supplier_stock(supplier_id);
CREATE INDEX idx_supplier_stock_product ON supplier_stock(our_product_id);
CREATE INDEX idx_supplier_stock_mpn ON supplier_stock(mpn);

-- ============================================================================
-- 10. USERS & ROLES (Потребители и права за достъп)
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_roles (
    id SERIAL PRIMARY KEY,
    role_code VARCHAR(50) UNIQUE NOT NULL, -- 'admin', 'warehouse_worker', 'sales', 'technician'
    role_name VARCHAR(255) NOT NULL,
    
    -- Права
    can_view_purchase_prices BOOLEAN DEFAULT false,
    can_view_financial_reports BOOLEAN DEFAULT false,
    can_edit_prices BOOLEAN DEFAULT false,
    can_manage_warehouses BOOLEAN DEFAULT false,
    can_manage_users BOOLEAN DEFAULT false,
    can_create_purchase_orders BOOLEAN DEFAULT false,
    can_manage_service BOOLEAN DEFAULT false,
    
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Предефинирани роли
INSERT INTO user_roles (role_code, role_name, can_view_purchase_prices, can_view_financial_reports, can_edit_prices, can_manage_warehouses, can_manage_users, can_create_purchase_orders, can_manage_service)
VALUES 
    ('admin', 'Администратор', true, true, true, true, true, true, true),
    ('warehouse_worker', 'Складов работник', false, false, false, false, false, false, false),
    ('sales', 'Търговец', false, false, false, false, false, false, false),
    ('technician', 'Техник', false, false, false, false, false, false, true)
ON CONFLICT (role_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    phone VARCHAR(50),
    
    role_id INTEGER REFERENCES user_roles(id),
    
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- VIEWS за често използвани справки
-- ============================================================================

-- Обща наличност на продукт във всички складове
CREATE OR REPLACE VIEW product_total_stock AS
SELECT 
    p.id as product_id,
    p.sku,
    p.name,
    COALESCE(SUM(ps.quantity), 0) as total_quantity,
    COALESCE(SUM(ps.reserved_quantity), 0) as total_reserved,
    COALESCE(SUM(ps.available_quantity), 0) as total_available
FROM products p
LEFT JOIN product_stock ps ON p.id = ps.product_id
WHERE ps.warehouse_id IN (SELECT id FROM warehouses WHERE is_virtual = false)
GROUP BY p.id, p.sku, p.name;

-- Остойностяване на склада (само за админ)
CREATE OR REPLACE VIEW warehouse_valuation AS
SELECT 
    w.id as warehouse_id,
    w.name as warehouse_name,
    p.id as product_id,
    p.sku,
    p.name as product_name,
    ps.quantity,
    p.purchase_price,
    (ps.quantity * p.purchase_price) as stock_value
FROM product_stock ps
JOIN products p ON ps.product_id = p.id
JOIN warehouses w ON ps.warehouse_id = w.id
WHERE w.is_virtual = false AND ps.quantity > 0;

-- Наличност от виртуални складове (доставчици)
CREATE OR REPLACE VIEW supplier_available_stock AS
SELECT 
    s.id as supplier_id,
    s.name as supplier_name,
    ss.supplier_sku,
    ss.quantity,
    ss.price,
    ss.availability_status,
    ss.delivery_days,
    p.id as our_product_id,
    p.sku as our_sku,
    p.name as our_product_name
FROM supplier_stock ss
JOIN suppliers s ON ss.supplier_id = s.id
LEFT JOIN products p ON ss.our_product_id = p.id
WHERE ss.quantity > 0 AND s.is_active = true;
