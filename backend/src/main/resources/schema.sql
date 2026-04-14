-- ============================================================
-- Smart Subscription Platform — Full Database Schema
-- Matches JPA entity definitions. Not executed at runtime
-- (Hibernate ddl-auto=update handles schema). Provided
-- for reference and manual DB setup.
-- ============================================================

CREATE DATABASE IF NOT EXISTS subscription_db;
USE subscription_db;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(100)    NOT NULL UNIQUE,
    password        VARCHAR(255)    NOT NULL,
    full_name       VARCHAR(100)    NOT NULL,
    phone           VARCHAR(15),
    address         TEXT,
    role            VARCHAR(255)    NOT NULL DEFAULT 'USER',
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL UNIQUE,
    description     TEXT
) ENGINE=InnoDB;

-- 3. Products
CREATE TABLE IF NOT EXISTS products (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200)    NOT NULL,
    description     TEXT,
    price           DECIMAL(10,2)   NOT NULL,
    stock_quantity  INT             NOT NULL DEFAULT 0,
    category_id     BIGINT          NOT NULL,
    image_url       VARCHAR(500),
    active          BOOLEAN         NOT NULL DEFAULT TRUE,
    type            VARCHAR(30)     NOT NULL DEFAULT 'GROCERY',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category_id),
    INDEX idx_active (active),
    FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

-- 4. Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT          NOT NULL,
    product_id      BIGINT          NOT NULL,
    quantity        INT             NOT NULL DEFAULT 1,
    frequency       VARCHAR(255)    NOT NULL DEFAULT 'MONTHLY',
    status          VARCHAR(255)    NOT NULL DEFAULT 'ACTIVE',
    start_date      DATE            NOT NULL,
    next_order_date DATE,
    last_order_date DATE,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_status (user_id, status),
    INDEX idx_next_order_date (next_order_date),
    INDEX idx_status (status),
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- 5. Orders
CREATE TABLE IF NOT EXISTS orders (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    order_number    VARCHAR(50)     NOT NULL UNIQUE,
    user_id         BIGINT          NOT NULL,
    subscription_id BIGINT,
    total_amount    DECIMAL(10,2)   NOT NULL,
    status          VARCHAR(255)    NOT NULL DEFAULT 'PENDING',
    auto_generated  BOOLEAN         NOT NULL DEFAULT FALSE,
    delivery_address TEXT,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_created (user_id, created_at),
    INDEX idx_subscription (subscription_id),
    INDEX idx_order_status (status),
    INDEX idx_order_created_at (created_at),
    FOREIGN KEY (user_id)         REFERENCES users(id),
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
) ENGINE=InnoDB;

-- 6. Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    order_id        BIGINT          NOT NULL,
    product_id      BIGINT          NOT NULL,
    quantity        INT             NOT NULL,
    price_at_time   DECIMAL(10,2)   NOT NULL,
    INDEX idx_order_item_order (order_id),
    INDEX idx_order_item_product (product_id),
    FOREIGN KEY (order_id)   REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- 7. Payments
CREATE TABLE IF NOT EXISTS payments (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    order_id        BIGINT          NOT NULL,
    amount          DECIMAL(10,2)   NOT NULL,
    status          VARCHAR(255)    NOT NULL DEFAULT 'PENDING',
    method          VARCHAR(255)    NOT NULL DEFAULT 'CREDIT_CARD',
    transaction_id  VARCHAR(100)    UNIQUE,
    failure_reason  TEXT,
    upi_id          VARCHAR(100),
    upi_collect_ref VARCHAR(100)    UNIQUE,
    retry_count     INT             NOT NULL DEFAULT 0,
    last_retry_at   TIMESTAMP       NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_payment_order (order_id),
    INDEX idx_payment_status (status),
    INDEX idx_transaction (transaction_id),
    FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB;

-- 8. Payment Retries
CREATE TABLE IF NOT EXISTS payment_retries (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    payment_id      BIGINT          NOT NULL,
    attempt_number  INT             NOT NULL,
    status          VARCHAR(255)    NOT NULL,
    error_message   TEXT,
    retry_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_payment (payment_id),
    INDEX idx_retry_at (retry_at),
    FOREIGN KEY (payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;

-- 9. Carts
CREATE TABLE IF NOT EXISTS carts (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT          NOT NULL UNIQUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cart_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 10. Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    cart_id         BIGINT          NOT NULL,
    product_id      BIGINT          NOT NULL,
    quantity        INT             NOT NULL,
    price_snapshot  DECIMAL(10,2)   NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cart_item_cart (cart_id),
    INDEX idx_cart_item_product (product_id),
    FOREIGN KEY (cart_id)    REFERENCES carts(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- 11. User Behavior (for recommendations)
CREATE TABLE IF NOT EXISTS user_behavior (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT          NOT NULL,
    product_id      BIGINT          NOT NULL,
    action_type     VARCHAR(255)    NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_product (user_id, product_id),
    INDEX idx_behavior_created_at (created_at),
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;