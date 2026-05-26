-- ============================================
-- SISTEMA DE PEDIDOS DE COMIDA ONLINE
-- Schema do Banco de Dados MySQL
-- ============================================

-- Criar banco de dados (se não existir)
CREATE DATABASE IF NOT EXISTS food_ordering_system;
USE food_ordering_system;

-- ============================================
-- TABELA: users (Usuários)
-- ============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    zip_code VARCHAR(10),
    user_type ENUM('customer', 'admin') DEFAULT 'customer',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_user_type (user_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: restaurants (Restaurantes)
-- ============================================
CREATE TABLE restaurants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    cuisine_type VARCHAR(50),
    address VARCHAR(200),
    city VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(100),
    image_url VARCHAR(255),
    rating DECIMAL(2,1) DEFAULT 0.0,
    delivery_time_min INT DEFAULT 30,
    delivery_time_max INT DEFAULT 60,
    delivery_fee DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('active', 'inactive', 'closed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: products (Produtos/Pratos)
-- ============================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    preparation_time INT DEFAULT 20,
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_spicy BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    INDEX idx_restaurant (restaurant_id),
    INDEX idx_category (category),
    INDEX idx_available (is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: orders (Pedidos)
-- ============================================
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    restaurant_id INT NOT NULL,
    order_number VARCHAR(20) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    delivery_address TEXT NOT NULL,
    city VARCHAR(50),
    subtotal DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(5,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'pix') DEFAULT 'cash',
    payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    order_status ENUM('pending', 'confirmed', 'preparing', 'delivering', 'delivered', 'cancelled') DEFAULT 'pending',
    special_instructions TEXT,
    estimated_delivery_time DATETIME,
    actual_delivery_time DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_restaurant (restaurant_id),
    INDEX idx_status (order_status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: order_items (Itens do Pedido)
-- ============================================
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: favorites (Favoritos dos usuários)
-- ============================================
CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    restaurant_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    UNIQUE KEY unique_favorite (user_id, restaurant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABELA: reviews (Avaliações)
-- ============================================
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    restaurant_id INT NOT NULL,
    order_id INT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
    INDEX idx_restaurant (restaurant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- INSERIR DADOS DE EXEMPLO
-- ============================================

-- Usuário Admin (senha: admin123 - hash gerado com password_hash)
INSERT INTO users (name, email, password, phone, address, city, user_type) VALUES
('Administrador', 'admin@foodorder.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '123456789', 'Rua Principal, 123', 'São Paulo', 'admin');

-- Usuário Cliente de Exemplo (senha: cliente123)
INSERT INTO users (name, email, password, phone, address, city, user_type) VALUES
('João Silva', 'joao.silva@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '987654321', 'Av. Paulista, 1000', 'São Paulo', 'customer');

-- Restaurantes de Exemplo
INSERT INTO restaurants (name, description, cuisine_type, address, city, phone, email, image_url, rating, delivery_time_min, delivery_time_max, delivery_fee, status) VALUES
('Pizza Paradise', 'A melhor pizza da cidade, feita com ingredientes frescos e massa artesanal.', 'Italiana', 'Rua das Flores, 123', 'São Paulo', '11-1234-5678', 'contato@pizzaparadise.com', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500', 4.5, 30, 45, 5.00, 'active'),
('Burger Kingdom', 'Hambúrgueres artesanais feitos na brasa com carnes selecionadas.', 'Americana', 'Av. Brasil, 456', 'São Paulo', '11-2345-6789', 'contato@burgerkingdom.com', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', 4.3, 25, 40, 4.50, 'active'),
('Sushi Master', 'Sushi e sashimi frescos preparados por chefs japoneses experientes.', 'Japonesa', 'Rua Augusta, 789', 'São Paulo', '11-3456-7890', 'contato@sushimaster.com', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500', 4.7, 40, 55, 6.00, 'active'),
('Salada Fresh', 'Opções saudáveis e refrescantes para quem busca alimentação balanceada.', 'Saudável', 'Rua Oscar Freire, 321', 'São Paulo', '11-4567-8901', 'contato@saladafresh.com', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500', 4.2, 20, 35, 3.00, 'active');

-- Produtos do Pizza Paradise
INSERT INTO products (restaurant_id, name, description, category, price, image_url, preparation_time, is_vegetarian, is_spicy, is_available) VALUES
(1, 'Pizza Margherita', 'Molho de tomate, mussarela, manjericão fresco e azeite', 'Pizzas', 35.00, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500', 25, 1, 0, 1),
(1, 'Pizza Pepperoni', 'Mussarela, pepperoni e molho de tomate especial', 'Pizzas', 42.00, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500', 25, 0, 1, 1),
(1, 'Pizza Quatro Queijos', 'Mussarela, provolone, parmesão e gorgonzola', 'Pizzas', 45.00, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500', 25, 1, 0, 1),
(1, 'Coca-Cola 500ml', 'Refrigerante Coca-Cola gelada', 'Bebidas', 6.00, 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500', 5, 0, 0, 1);

-- Produtos do Burger Kingdom
INSERT INTO products (restaurant_id, name, description, category, price, image_url, preparation_time, is_vegetarian, is_spicy, is_available) VALUES
(2, 'Burger Clássico', 'Hambúrguer artesanal, queijo, alface, tomate e molho especial', 'Hambúrgueres', 28.00, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', 20, 0, 0, 1),
(2, 'Burger Bacon', 'Hambúrguer artesanal, bacon crocante, queijo cheddar e barbecue', 'Hambúrgueres', 35.00, 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500', 20, 0, 0, 1),
(2, 'Batata Frita Grande', 'Batata frita crocante com sal e páprica', 'Acompanhamentos', 12.00, 'https://images.unsplash.com/photo-1573080496987-a199f8cd75ec?w=500', 15, 1, 0, 1),
(2, 'Milkshake de Chocolate', 'Milkshake cremoso de chocolate com chantilly', 'Bebidas', 15.00, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500', 10, 0, 0, 1);

-- Produtos do Sushi Master
INSERT INTO products (restaurant_id, name, description, category, price, image_url, preparation_time, is_vegetarian, is_spicy, is_available) VALUES
(3, 'Combo Sushi 20 peças', '20 peças de sushi variado com salmão, atum e camarão', 'Combos', 55.00, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500', 30, 0, 0, 1),
(3, 'Sashimi de Salmão', '10 fatias de salmão fresco', 'Sashimi', 40.00, 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=500', 20, 0, 0, 1),
(3, 'Rolo California', '8 peças com surimi, abacate e cream cheese', 'Rolos', 32.00, 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500', 25, 0, 0, 1),
(3, 'Miso Soup', 'Sopa tradicional japonesa com tofu e alga', 'Sopas', 8.00, 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500', 10, 1, 0, 1);

-- Produtos do Salada Fresh
INSERT INTO products (restaurant_id, name, description, category, price, image_url, preparation_time, is_vegetarian, is_spicy, is_available) VALUES
(4, 'Salada Caesar', 'Alface romana, frango grelhado, croutons e molho caesar', 'Saladas', 25.00, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500', 15, 0, 0, 1),
(4, 'Salada Greek', 'Alface, tomate, pepino, azeitona, feta e azeite', 'Saladas', 22.00, 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500', 15, 1, 0, 1),
(4, 'Wrap de Frango', 'Wrap integral com frango, alface, tomate e molho iogurte', 'Wraps', 20.00, 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500', 15, 0, 0, 1),
(4, 'Suco Verde', 'Suco de couve, limão, abacaxi e gengibre', 'Bebidas', 10.00, 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=500', 10, 1, 0, 1);

-- ============================================
-- VISUALIZAR DADOS INSERIDOS
-- ============================================
SELECT 'Usuários criados:' as info;
SELECT id, name, email, user_type FROM users;

SELECT 'Restaurantes cadastrados:' as info;
SELECT id, name, cuisine_type, rating, status FROM restaurants;

SELECT 'Produtos cadastrados:' as info;
SELECT p.id, p.name, p.category, p.price, r.name as restaurant 
FROM products p 
JOIN restaurants r ON p.restaurant_id = r.id 
LIMIT 10;
