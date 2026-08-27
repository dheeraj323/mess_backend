-- =============================================================================
-- Database Schema: Hostel Mess Management System
-- Database Engine: MySQL / MariaDB
-- Timezone: Indian Standard Time (IST - UTC+05:30)
-- =============================================================================
CREATE DATABASE IF NOT EXISTS hostel_mess_management
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE hostel_mess_management;

-- Enforce strict Foreign Key checks & set session timezone to IST
SET FOREIGN_KEY_CHECKS = 1;
SET time_zone = '+05:30';

-- =============================================================================
-- 1. USERS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS users_table (
    user_id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name          VARCHAR(255)    NOT NULL,
    roll_number   VARCHAR(50)     DEFAULT NULL,
    auth_user_id  VARCHAR(255)    NOT NULL,
    email         VARCHAR(255)    DEFAULT NULL,
    phone_number  VARCHAR(20)     NOT NULL,
    photo_url     TEXT            DEFAULT NULL,
    hostel        VARCHAR(100)    DEFAULT NULL,
    room          VARCHAR(50)     DEFAULT NULL,
    role          ENUM('admin', 'staff', 'student') NOT NULL DEFAULT 'student',
    status        ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id),
    CONSTRAINT uk_users_roll_number UNIQUE (roll_number),
    CONSTRAINT uk_users_auth_user_id UNIQUE (auth_user_id),
    CONSTRAINT uk_users_phone_number UNIQUE (phone_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. MEAL SETTINGS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS meal_settings_table (
    meal_id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    meal_type        ENUM('breakfast', 'lunch', 'snacks', 'dinner') NOT NULL,
    price             DECIMAL(10, 2)  NOT NULL,
    meal_items       JSON NULL,
    booking_start_at DATETIME        NOT NULL,
    booking_end_at   DATETIME        NOT NULL,
    meal_start_at    DATETIME        NOT NULL,
    meal_end_at      DATETIME        NOT NULL,
    created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (meal_id),
    INDEX idx_meal_date_type (meal_date, meal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. PAYMENT TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS payment_table (
    payment_id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id            BIGINT UNSIGNED NOT NULL,
    meal_id            BIGINT UNSIGNED NOT NULL,
    amount             DECIMAL(10, 2)  NOT NULL,
    payment_method     ENUM('online', 'cash') NOT NULL,
    payment_status     ENUM('pending', 'success', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
    gateway_order_id   VARCHAR(255)    DEFAULT NULL,
    gateway_payment_id VARCHAR(255)    DEFAULT NULL,
    payment_date       TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (payment_id),
    CONSTRAINT uk_payment_gateway_order_id UNIQUE (gateway_order_id),

    -- Strict Foreign Key Constraints
    INDEX idx_payment_user_id (user_id),
    INDEX idx_payment_meal_id (meal_id),
    CONSTRAINT fk_payment_users_table
        FOREIGN KEY (user_id) REFERENCES users_table (user_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_payment_meal_settings_table
        FOREIGN KEY (meal_id) REFERENCES meal_settings_table (meal_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 4. MEAL BOOKING TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS meal_booking_table (
    meal_booking_id  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id          BIGINT UNSIGNED NOT NULL,
    meal_id          BIGINT UNSIGNED NOT NULL,
    payment_id       BIGINT UNSIGNED DEFAULT NULL,
    active_meal_date DATE            NOT NULL,
    token_qr         TEXT            DEFAULT NULL,
    token_hash       VARCHAR(255)    DEFAULT NULL,
    token_status     ENUM('used', 'unused', 'expired') NOT NULL DEFAULT 'unused',
    used_at          TIMESTAMP       NULL DEFAULT NULL,
    created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (meal_booking_id),

    -- Strict Foreign Key Constraints & Performance Indexes
    INDEX idx_booking_user_id (user_id),
    INDEX idx_booking_meal_id (meal_id),
    INDEX idx_booking_payment_id (payment_id),
    INDEX idx_booking_active_date (active_meal_date),
    INDEX idx_booking_lookup (user_id, meal_id, active_meal_date),
    CONSTRAINT uk_user_meal_date UNIQUE (user_id, meal_id, active_meal_date),
    CONSTRAINT fk_meal_booking_users_table
        FOREIGN KEY (user_id) REFERENCES users_table (user_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_meal_booking_meal_settings_table
        FOREIGN KEY (meal_id) REFERENCES meal_settings_table (meal_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_meal_booking_payment_table
        FOREIGN KEY (payment_id) REFERENCES payment_table (payment_id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 5. AUDIT LOG TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS audit_log_table (
    audit_log_id  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    actor_user_id BIGINT UNSIGNED DEFAULT NULL,
    action        VARCHAR(255)    NOT NULL,
    booking_id    BIGINT UNSIGNED DEFAULT NULL,
    ip_address    VARCHAR(45)     DEFAULT NULL,
    metadata      JSON            DEFAULT NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (audit_log_id),

    -- Strict Foreign Key Constraints & Performance Indexes
    INDEX idx_audit_actor_user_id (actor_user_id),
    INDEX idx_audit_booking_id (booking_id),
    CONSTRAINT fk_audit_log_users_table
        FOREIGN KEY (actor_user_id) REFERENCES users_table (user_id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_audit_log_meal_booking_table
        FOREIGN KEY (booking_id) REFERENCES meal_booking_table (meal_booking_id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;