-- Smart Hotel Reservation Database
-- Run this in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS hotel_reservation;
USE hotel_reservation;

-- Users table (both hosts and customers)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('host', 'user') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hotels table
CREATE TABLE IF NOT EXISTS hotels (
    id INT PRIMARY KEY AUTO_INCREMENT,
    host_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    location VARCHAR(200) NOT NULL,
    description TEXT,
    address VARCHAR(300),
    rating DECIMAL(3,2) DEFAULT 0,
    image_url VARCHAR(300),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    capacity INT NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    amenities TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    UNIQUE KEY unique_room (hotel_id, room_number)
);

-- Reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Sample data - insert a sample host
INSERT INTO users (name, email, password, phone, role) 
VALUES ('Demo Host', 'host@hotel.com', '$2a$10$X7Q1K3jLk9pR2mX5vH5.cO3xH5K3jLk9pR2mX5vH5.cO3xH5K3jLk9p', '9876543210', 'host');

-- Sample hotel
INSERT INTO hotels (host_id, name, location, description, address, rating) 
VALUES (1, 'Grand Palace Hotel', 'Mumbai', 'Luxury 5-star hotel with all amenities', 'Marine Drive, Mumbai', 4.5), (2, 'Tanmay Palace Hotel', 'Banglore', 'Luxury 5-star hotel with all amenities', 'Clubbing, Banglore', 4.5);

-- Sample rooms
INSERT INTO rooms (hotel_id, room_number, room_type, capacity, price_per_night, amenities) VALUES
(1, '101', 'Standard', 2, 2500, 'WiFi, AC, TV'),
(1, '102', 'Standard', 2, 2500, 'WiFi, AC, TV'),
(1, '201', 'Deluxe', 3, 4500, 'WiFi, AC, TV, Mini Bar'),
(1, '202', 'Deluxe', 3, 4500, 'WiFi, AC, TV, Mini Bar'),
(1, '301', 'Suite', 4, 8000, 'WiFi, AC, TV, Mini Bar, Balcony');