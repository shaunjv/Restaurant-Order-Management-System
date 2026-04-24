-- ============================================================
--  Bella Vista Restaurant Management System - Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS bella_vista;
USE bella_vista;

-- ------------------------------------------------------------
--  Tables
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS menu_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)   NOT NULL,
    category    ENUM('Appetizer','Main Course','Dessert','Beverage','Side') NOT NULL,
    price       DECIMAL(10,2)  NOT NULL CHECK (price >= 0),
    available   TINYINT(1)     NOT NULL DEFAULT 1,
    created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `tables` (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    number      INT            NOT NULL UNIQUE,
    capacity    INT            NOT NULL CHECK (capacity > 0),
    status      ENUM('available','occupied','reserved') NOT NULL DEFAULT 'available'
);

CREATE TABLE IF NOT EXISTS orders (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    table_id     INT            NOT NULL,
    status       ENUM('pending','preparing','served','paid','cancelled') NOT NULL DEFAULT 'pending',
    total_amount DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
    created_at   DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_table FOREIGN KEY (table_id)
        REFERENCES `tables`(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    order_id     INT            NOT NULL,
    menu_item_id INT            NOT NULL,
    quantity     INT            NOT NULL CHECK (quantity > 0),
    price        DECIMAL(10,2)  NOT NULL CHECK (price >= 0),
    CONSTRAINT fk_oi_order     FOREIGN KEY (order_id)
        REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_oi_menu_item FOREIGN KEY (menu_item_id)
        REFERENCES menu_items(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
--  Indexes
-- ------------------------------------------------------------

CREATE INDEX idx_orders_table_id    ON orders(table_id);
CREATE INDEX idx_orders_status      ON orders(status);
CREATE INDEX idx_order_items_order  ON order_items(order_id);
CREATE INDEX idx_menu_category      ON menu_items(category);

-- ------------------------------------------------------------
--  Seed Data - Menu Items
-- ------------------------------------------------------------

INSERT INTO menu_items (name, category, price, available) VALUES
('Bruschetta',              'Appetizer',   6.99,  1),
('Calamari Fritti',         'Appetizer',   9.99,  1),
('Margherita Pizza',        'Main Course', 14.99, 1),
('Spaghetti Carbonara',     'Main Course', 16.99, 1),
('Grilled Salmon',          'Main Course', 22.99, 1),
('Tiramisu',                'Dessert',     7.99,  1),
('Panna Cotta',             'Dessert',     6.99,  1),
('Garlic Bread',            'Side',        4.99,  1),
('Sparkling Water (500ml)', 'Beverage',    2.99,  1),
('House Red Wine (glass)',  'Beverage',    8.99,  1);

-- ------------------------------------------------------------
--  Seed Data - Tables
-- ------------------------------------------------------------

INSERT INTO `tables` (number, capacity, status) VALUES
(1, 2, 'available'),
(2, 2, 'occupied'),
(3, 4, 'available'),
(4, 4, 'occupied'),
(5, 4, 'reserved'),
(6, 6, 'available'),
(7, 6, 'occupied'),
(8, 8, 'available');

-- ------------------------------------------------------------
--  Seed Data - Orders
-- ------------------------------------------------------------

INSERT INTO orders (table_id, status, total_amount, created_at) VALUES
(2,  'served',    38.97, NOW() - INTERVAL 45 MINUTE),
(4,  'pending',   31.98, NOW() - INTERVAL 10 MINUTE),
(7,  'preparing', 54.96, NOW() - INTERVAL 20 MINUTE),
(2,  'paid',      22.98, NOW() - INTERVAL 2 HOUR),
(4,  'cancelled',  9.99, NOW() - INTERVAL 3 HOUR);

-- ------------------------------------------------------------
--  Seed Data - Order Items
-- ------------------------------------------------------------

-- Order 1 (served, Table 2)
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(1, 1, 1, 6.99),
(1, 3, 1, 14.99),
(1, 9, 2, 2.99);

-- Order 2 (pending, Table 4)
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(2, 4, 1, 16.99),
(2, 8, 2, 4.99),
(2, 10, 1, 8.99);

-- Order 3 (preparing, Table 7)
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(3, 5, 2, 22.99),
(3, 8, 1, 4.99),
(3, 6, 1, 7.99);

-- Order 4 (paid, Table 2)
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(4, 2, 1, 9.99),
(4, 9, 2, 2.99),
(4, 7, 1, 6.99);

-- Order 5 (cancelled, Table 4)
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(5, 2, 1, 9.99);
