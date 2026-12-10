-- SIMRS IPS - Tahap 2
-- Jalankan file ini melalui phpMyAdmin atau MySQL Workbench.
-- MySQL 8.0+ direkomendasikan karena menggunakan tipe data JSON.

CREATE DATABASE IF NOT EXISTS simrs_ips
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE simrs_ips;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(150) NOT NULL,
  employee_id VARCHAR(60) NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  unit VARCHAR(120) NOT NULL,
  role ENUM('admin', 'teknisi', 'nakes') NOT NULL DEFAULT 'nakes',
  status ENUM('pending', 'active', 'suspended', 'rejected')NOT NULL DEFAULT 'pending',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_employee_id (employee_id),
  KEY idx_users_status_role (status, role)
) ENGINE=InnoDB;

-- Adapter kompatibilitas Tahap 2:
-- Data modul yang sebelumnya berupa array JavaScript disimpan sebagai JSON MySQL.
-- Struktur payload dipertahankan agar modul frontend tidak perlu ditulis ulang.
-- Normalisasi tabel per entitas dapat dilakukan bertahap setelah integrasi stabil.
CREATE TABLE IF NOT EXISTS module_collections (
  collection_key VARCHAR(40) NOT NULL,
  data_json JSON NOT NULL,
  version INT UNSIGNED NOT NULL DEFAULT 1,
  updated_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (collection_key),
  CONSTRAINT fk_module_collections_user
    FOREIGN KEY (updated_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Tabel sessions dibuat otomatis oleh express-mysql-session saat server pertama dijalankan.
