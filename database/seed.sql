-- ============================================================================
-- CampusPulse (KL University): Sample Seed Data for MySQL Workbench
-- Single Admin + KL University Student Accounts
-- ============================================================================

USE campus_activities_db;

-- 1. Users (1 Admin + 5 Students)
INSERT INTO users (id, full_name, email, password_hash, role, student_code, department) VALUES
  (1, 'Dr. Srinivas Rao', 'admin@kluniversity.in', '$2a$10$configureViaEnvOrClaimOnFirstRun', 'ADMIN', NULL, 'Student Activity Center (SAC) · KL University'),
  (2, 'Siddavatam Sowmya', 'sowmya@kluniversity.in', '$2a$10$demoStudentHashPlaceholder002', 'STUDENT', '2400030101', 'CSE · KL University'),
  (3, 'Karthikeya Reddy', 'karthikeya@kluniversity.in', '$2a$10$demoStudentHashPlaceholder003', 'STUDENT', '2400030104', 'AI & DS · KL University'),
  (4, 'Ananya Sharma', 'ananya@kluniversity.in', '$2a$10$demoStudentHashPlaceholder004', 'STUDENT', '2400030118', 'ECE · KL University'),
  (5, 'Rohan Varma', 'rohan@kluniversity.in', '$2a$10$demoStudentHashPlaceholder005', 'STUDENT', '2400030142', 'CSE · KL University'),
  (6, 'Divya Lakshmi', 'divya@kluniversity.in', '$2a$10$demoStudentHashPlaceholder006', 'STUDENT', '2400030167', 'Mechanical · KL University');

-- 2. Activities (KL University SAC Clubs & Sports)
INSERT INTO activities (id, title, category, description, coordinator_name, venue, meeting_schedule, max_capacity, image_url, is_new, status, created_by) VALUES
  (1, 'KL Coding & Problem Solving Club', 'TECH', 'Hands-on programming workshops covering Java full-stack engineering, data structures, and competitive coding challenges.', 'Prof. Rajeshwari Devi', 'C-Block Lab 304', 'Wednesdays & Fridays · 15:30 – 17:15', 45, '/src/assets/images/klu_coding_club_1796980022828.jpg', TRUE, 'ACTIVE', 1),
  (2, 'KLEF Cricket & Athletics Academy', 'SPORTS', 'Morning nets, fitness conditioning, and inter-department cricket and track training at the KL University main stadium.', 'Coach Venkat Prasad', 'KL University Main Cricket Ground', 'Mon / Wed / Fri · 06:00 – 07:45', 36, '/src/assets/images/klu_sports_cricket_1796980024027.jpg', FALSE, 'ACTIVE', 1),
  (3, 'Swara & Nritya Cultural Club', 'ARTS', 'Vocal, classical instrumental, acoustic fusion, and group dance rehearsals for Surabhi cultural fest and campus showcases.', 'Dr. Padma Priya', 'Peacock Auditorium · R&D Block', 'Tuesdays & Thursdays · 16:45 – 18:30', 30, '/src/assets/images/klu_cultural_auditorium_1796980023256.jpg', TRUE, 'ACTIVE', 1),
  (4, 'KL NSS & Green Campus Cell', 'COMMUNITY', 'University NSS unit driving Vaddeswaram campus plantation, solar awareness, and community outreach programs.', 'Prof. Mahesh Babu', 'Rose Garden & Main Lawn', 'Saturdays · 08:30 – 11:30', 50, '/src/assets/images/klu_nss_green_campus_1796980023711.jpg', FALSE, 'ACTIVE', 1),
  (5, 'KL Toastmasters & Debate Forum', 'CLUB', 'Technical communication, group discussion, and parliamentary debate workshops across KL University departments.', 'Dr. Kavitha Menon', 'R&D Block Seminar Hall 202', 'Thursdays · 15:30 – 17:00', 40, NULL, FALSE, 'ACTIVE', 1),
  (6, 'KL Indoor Shuttle & Table Tennis Club', 'SPORTS', 'Structured evening badminton doubles ladders and table tennis coaching at the Student Activity Center indoor arena.', 'Coach Arjun Reddy', 'SAC Indoor Stadium · Ground Floor', 'Tuesdays & Saturdays · 17:00 – 19:00', 32, NULL, FALSE, 'ACTIVE', 1);

-- 3. Events (KL University Events & Workshops)
INSERT INTO events (id, activity_id, title, description, event_date, start_time, end_time, venue, max_participants, status) VALUES
  (1, 1, 'Spring Boot & MySQL REST API Bootcamp', 'Hands-on engineering workshop covering Java Spring Boot, Hibernate JPA, and MySQL Workbench schema design.', '2026-12-16', '15:30:00', '17:30:00', 'C-Block Lab 304', 45, 'UPCOMING'),
  (2, 2, 'KLEF Inter-Department Cricket Selection Trials', 'T10 practice trials across CSE, AI & DS, ECE, and Mechanical squads for the KLEF Sports Cup.', '2026-12-18', '06:15:00', '08:15:00', 'KL University Main Cricket Ground', 36, 'UPCOMING'),
  (3, 3, 'Surabhi Fest Acoustic & Music Auditions', 'Live stage auditions for vocalists, guitarists, and percussionists at Peacock Auditorium.', '2026-12-19', '16:45:00', '19:00:00', 'Peacock Auditorium · R&D Block', 60, 'UPCOMING'),
  (4, 4, 'Vaddeswaram Campus Sapling & NSS Drive', 'Saturday morning NSS field session on native tree plantation and campus rainwater sensor logging.', '2026-12-20', '08:30:00', '11:30:00', 'KL Main Gate & Rose Garden', 50, 'UPCOMING'),
  (5, 5, 'Samyak Technical Elocution & GD Open', 'Interactive communication skills round preparing students for technical symposiums and Samyak.', '2026-12-22', '15:30:00', '17:15:00', 'R&D Block Seminar Hall 202', 40, 'UPCOMING'),
  (6, 1, 'Samyak Algorithmic Coding Sprint', 'Completed university coding contest on data structures, dynamic programming, and complexity analysis.', '2026-12-04', '15:30:00', '17:30:00', 'C-Block Lab 304', 45, 'COMPLETED'),
  (7, 4, 'Zero-Plastic Campus Sustainability Audit', 'Completed NSS sustainability audit across KL University blocks and food courts.', '2026-12-06', '09:00:00', '12:00:00', 'Main Campus Courtyard', 50, 'COMPLETED'),
  (8, 6, 'SAC Badminton Ranking Ladder Matchday', 'Completed evening shuttle badminton qualifying rounds at the SAC Indoor Stadium.', '2026-12-08', '17:00:00', '19:00:00', 'SAC Indoor Stadium · Court 1 & 2', 32, 'COMPLETED');

-- 4. Activity Registrations
INSERT INTO activity_registrations (student_id, activity_id, status) VALUES
  (2, 1, 'REGISTERED'),
  (2, 5, 'REGISTERED'),
  (3, 1, 'REGISTERED'),
  (3, 2, 'REGISTERED'),
  (4, 2, 'REGISTERED'),
  (4, 6, 'REGISTERED'),
  (5, 4, 'REGISTERED'),
  (5, 5, 'REGISTERED'),
  (6, 3, 'REGISTERED'),
  (6, 4, 'REGISTERED');

-- 5. Event Registrations
INSERT INTO event_registrations (student_id, event_id, registration_status) VALUES
  (2, 1, 'CONFIRMED'),
  (2, 5, 'CONFIRMED'),
  (2, 6, 'CONFIRMED'),
  (3, 1, 'CONFIRMED'),
  (3, 2, 'CONFIRMED'),
  (3, 6, 'CONFIRMED'),
  (4, 2, 'CONFIRMED'),
  (4, 8, 'CONFIRMED'),
  (5, 4, 'CONFIRMED'),
  (5, 7, 'CONFIRMED'),
  (6, 3, 'CONFIRMED'),
  (6, 7, 'CONFIRMED');

-- 6. Participation Records
INSERT INTO participation_records (student_id, event_id, attendance_status, hours_earned, remarks, recorded_by) VALUES
  (2, 6, 'PRESENT', 2.00, 'Solved 4/5 algorithmic coding problems in C-Block lab.', 1),
  (3, 6, 'PRESENT', 2.00, 'Top score in graph and recursion challenge.', 1),
  (5, 7, 'PRESENT', 3.00, 'Coordinated corridor waste-sorting audit.', 1),
  (6, 7, 'PRESENT', 3.00, 'Managed campus recycling station inventory log.', 1),
  (4, 8, 'PRESENT', 2.00, 'Won two singles ladder matches on Court 1.', 1),
  (3, 8, 'EXCUSED', 0.00, 'Academic lab conflict approved.', 1),
  (2, 1, 'PENDING', 0.00, 'Seat confirmed for Spring Boot & MySQL bootcamp.', 1),
  (3, 1, 'PENDING', 0.00, 'Seat confirmed for Spring Boot & MySQL bootcamp.', 1);

-- 7. Notifications
INSERT INTO notifications (recipient_id, event_id, title, message, notification_type, is_read) VALUES
  (2, 1, 'New Activity Alert: KL Coding & Problem Solving Club', 'New session posted: Spring Boot & MySQL REST API Bootcamp at C-Block Lab 304 on Dec 16.', 'NEW_ACTIVITY', FALSE),
  (2, 6, 'SAC Participation Hours Credited (+2.0 hrs)', 'Your attendance for Samyak Algorithmic Coding Sprint has been marked PRESENT (2.00 hours).', 'PARTICIPATION', TRUE),
  (2, 5, 'Elocution & GD Topic List Released', 'Review the Samyak debate prompts ahead of Thursday''s session in R&D Block Seminar Hall 202.', 'REMINDER', FALSE),
  (3, 2, 'Reporting Time at KL Main Cricket Ground', 'KLEF Cricket Selection Trials start at 06:15 on Dec 18. Report in white athletic kit.', 'EVENT_UPDATE', FALSE),
  (5, 4, 'NSS Sapling Drive Assembly Point', 'Assemble near the KL Main Gate Rose Garden at 08:30 on Dec 20. Gardening tools are provided by SAC.', 'REMINDER', FALSE),
  (6, 3, 'Peacock Auditorium Soundcheck Schedule', 'Surabhi Fest Acoustic & Music Auditions soundcheck begins at 16:15 in R&D Block Peacock Auditorium.', 'EVENT_UPDATE', FALSE);
