CREATE DATABASE IF NOT EXISTS vuelos_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vuelos_db;

DROP TABLE IF EXISTS vuelos;

CREATE TABLE vuelos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  numero_vuelo  VARCHAR(6)  NOT NULL UNIQUE,
  aerolinea     VARCHAR(60) NOT NULL,
  origen        CHAR(3)     NOT NULL,
  destino       CHAR(3)     NOT NULL,
  fecha_salida  DATETIME    NOT NULL,
  fecha_llegada DATETIME    NOT NULL,
  estado        ENUM('programado','en_vuelo','aterrizado','cancelado') NOT NULL DEFAULT 'programado',
  capacidad     INT         NOT NULL,
  precio_base   DECIMAL(10,2) NOT NULL DEFAULT 0,
  creado_en     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_origen_destino CHECK (origen <> destino),
  CONSTRAINT chk_fechas         CHECK (fecha_llegada > fecha_salida),
  CONSTRAINT chk_capacidad      CHECK (capacidad > 0),
  CONSTRAINT chk_precio         CHECK (precio_base >= 0)
);

CREATE INDEX idx_fecha_salida ON vuelos (fecha_salida);

INSERT INTO vuelos (numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base) VALUES
('LA1420', 'LATAM Airlines', 'UIO', 'GYE', '2026-12-22 07:00:00', '2026-12-22 07:55:00', 'programado', 174, 89.90),
('AV7381', 'Avianca',        'GYE', 'BOG', '2026-12-22 09:30:00', '2026-12-22 11:20:00', 'programado', 180, 245.00),
('CM0216', 'Copa Airlines',  'UIO', 'PTY', '2026-12-21 06:15:00', '2026-12-21 08:10:00', 'aterrizado', 160, 310.50),
('LA2531', 'LATAM Airlines', 'GYE', 'LIM', '2026-12-21 13:00:00', '2026-12-21 15:05:00', 'en_vuelo',   186, 199.99),
('AA0938', 'American Airlines', 'UIO', 'MIA', '2026-12-23 23:50:00', '2026-12-24 05:10:00', 'programado', 172, 520.00),
('IB6452', 'Iberia',         'UIO', 'MAD', '2026-12-24 19:40:00', '2026-12-25 13:25:00', 'programado', 288, 890.00),
('AV7303', 'Avianca',        'GPS', 'GYE', '2026-12-20 11:00:00', '2026-12-20 12:50:00', 'aterrizado', 150, 175.00),
('LA1471', 'LATAM Airlines', 'CUE', 'UIO', '2026-12-22 16:20:00', '2026-12-22 17:05:00', 'cancelado',  144, 79.50),
('CM0412', 'Copa Airlines',  'GYE', 'PTY', '2026-12-25 05:45:00', '2026-12-25 07:40:00', 'programado', 160, 289.00),
('AV7495', 'Avianca',        'BOG', 'UIO', '2026-12-26 14:10:00', '2026-12-26 15:45:00', 'programado', 180, 230.00);