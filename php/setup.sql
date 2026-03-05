-- ============================================================
-- setup.sql
-- Run this script in MySQL to create the database and users table.
-- Usage (CLI):  mysql -u root -p < setup.sql
-- Usage (phpMyAdmin): paste and execute
-- ============================================================

CREATE DATABASE IF NOT EXISTS guvi_task
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE guvi_task;

CREATE TABLE IF NOT EXISTS users (
  id         INT          NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
