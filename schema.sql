CREATE DATABASE IF NOT EXISTS rto_management;
USE rto_management;

CREATE TABLE IF NOT EXISTS officer (
    officer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    designation VARCHAR(100),
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    contact VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS owner (
    owner_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    date_of_birth DATE,
    contact_number VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS vehicle (
    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(100),
    model VARCHAR(100),
    owner_id INT,
    FOREIGN KEY (owner_id) REFERENCES owner(owner_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicle_registration (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    registration_date DATE,
    expiry_date DATE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicle(vehicle_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS driving_license (
    license_number VARCHAR(50) PRIMARY KEY,
    owner_id INT,
    issue_date DATE,
    expiry_date DATE,
    license_type VARCHAR(50),
    issued_by INT,
    issued_by_officer_name VARCHAR(255),
    FOREIGN KEY (owner_id) REFERENCES owner(owner_id) ON DELETE CASCADE,
    FOREIGN KEY (issued_by) REFERENCES officer(officer_id) ON DELETE SET NULL
);
    
CREATE TABLE IF NOT EXISTS driving_test (
    test_id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT,
    test_date DATE,
    result VARCHAR(20),
    officer_id INT,
    FOREIGN KEY (owner_id) REFERENCES owner(owner_id) ON DELETE CASCADE,
    FOREIGN KEY (officer_id) REFERENCES officer(officer_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS challan (
    challan_id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    officer_id INT,
    amount DECIMAL(10,2),
    reason TEXT,
    date DATE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicle(vehicle_id) ON DELETE CASCADE,
    FOREIGN KEY (officer_id) REFERENCES officer(officer_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    challan_id INT,
    payment_date DATE,
    payment_mode VARCHAR(50),
    status VARCHAR(20),
    FOREIGN KEY (challan_id) REFERENCES challan(challan_id) ON DELETE CASCADE
);
