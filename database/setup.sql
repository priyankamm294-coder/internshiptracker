-- Run this once in MySQL to create the application database.
CREATE DATABASE IF NOT EXISTS student_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_tracker;

-- Spring Boot / Hibernate creates and updates the application tables
-- from the JPA entities when spring.jpa.hibernate.ddl-auto=update.
