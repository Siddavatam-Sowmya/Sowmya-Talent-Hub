-- ============================================================================
-- CampusPulse (KL University): Student Extracurricular Activities Platform
-- Target RDBMS: MySQL 8.0+ (Compatible with MySQL Workbench)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS campus_activities_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_activities_db;

DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS participation_records;
DROP TABLE IF EXISTS event_registrations;
DROP TABLE IF EXISTS activity_registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS users;

-- 1. Users (Single Admin + Registered Students)
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
  student_code VARCHAR(32) UNIQUE,
  department VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_users_role ON users(role);

-- 2. Extracurricular Activities
CREATE TABLE activities (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category ENUM('CLUB', 'SPORTS', 'ARTS', 'TECH', 'COMMUNITY') NOT NULL,
  description TEXT NOT NULL,
  coordinator_name VARCHAR(120) NOT NULL,
  venue VARCHAR(160) NOT NULL,
  meeting_schedule VARCHAR(160) NOT NULL,
  max_capacity INT NOT NULL DEFAULT 30,
  image_url VARCHAR(500),
  is_new BOOLEAN NOT NULL DEFAULT TRUE,
  status ENUM('ACTIVE', 'PAUSED', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  created_by BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_activity_capacity CHECK (max_capacity > 0),
  CONSTRAINT fk_activities_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_activities_category ON activities(category);
CREATE INDEX idx_activities_status ON activities(status);

-- 3. Scheduled Events
CREATE TABLE events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  activity_id BIGINT NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  venue VARCHAR(160) NOT NULL,
  max_participants INT NOT NULL DEFAULT 40,
  status ENUM('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_event_capacity CHECK (max_participants > 0),
  CONSTRAINT fk_events_activity
    FOREIGN KEY (activity_id) REFERENCES activities(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_events_activity_date ON events(activity_id, event_date);
CREATE INDEX idx_events_status ON events(status);

-- 4. Student Activity Registrations
CREATE TABLE activity_registrations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  activity_id BIGINT NOT NULL,
  status ENUM('REGISTERED', 'WAITLISTED', 'WITHDRAWN') NOT NULL DEFAULT 'REGISTERED',
  registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_student_activity UNIQUE (student_id, activity_id),
  CONSTRAINT fk_act_reg_student
    FOREIGN KEY (student_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_act_reg_activity
    FOREIGN KEY (activity_id) REFERENCES activities(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Event Registrations
CREATE TABLE event_registrations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  event_id BIGINT NOT NULL,
  registration_status ENUM('CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
  registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_student_event UNIQUE (student_id, event_id),
  CONSTRAINT fk_evt_reg_student
    FOREIGN KEY (student_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_evt_reg_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Participation Records
CREATE TABLE participation_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  event_id BIGINT NOT NULL,
  attendance_status ENUM('PRESENT', 'ABSENT', 'EXCUSED', 'PENDING') NOT NULL DEFAULT 'PENDING',
  hours_earned DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  remarks VARCHAR(400),
  recorded_by BIGINT,
  recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_student_event_participation UNIQUE (student_id, event_id),
  CONSTRAINT chk_hours_non_negative CHECK (hours_earned >= 0.00),
  CONSTRAINT fk_part_student
    FOREIGN KEY (student_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_part_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_part_recorded_by
    FOREIGN KEY (recorded_by) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Notifications
CREATE TABLE notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT NOT NULL,
  event_id BIGINT,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  notification_type ENUM('EVENT_UPDATE', 'REGISTRATION', 'REMINDER', 'PARTICIPATION', 'NEW_ACTIVITY') NOT NULL DEFAULT 'EVENT_UPDATE',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_recipient
    FOREIGN KEY (recipient_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_notif_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;
