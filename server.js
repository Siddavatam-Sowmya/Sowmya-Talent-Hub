import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SPRING_BOOT_API_URL = process.env.SPRING_BOOT_API_URL || '';
const DATA_DIR = path.join(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'campus-store.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      userId: user.id,
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    studentCode: user.studentCode,
    department: user.department,
  };
}

function createSeedStore() {
  return {
    nextIds: {
      users: 7,
      activities: 7,
      events: 9,
      activityRegistrations: 11,
      eventRegistrations: 13,
      participationRecords: 9,
      notifications: 7,
    },
    users: [
      { id: 1, fullName: 'Dr. Srinivas Rao', email: 'admin@kluniversity.in', passwordHash: null, role: 'ADMIN', studentCode: null, department: 'Student Activity Center · KL University' },
      { id: 2, fullName: 'Siddavatam Sowmya', email: 'sowmya@kluniversity.in', passwordHash: null, role: 'STUDENT', studentCode: '2400030101', department: 'CSE · KL University' },
      { id: 3, fullName: 'Karthikeya Reddy', email: 'karthikeya@kluniversity.in', passwordHash: null, role: 'STUDENT', studentCode: '2400030104', department: 'AI & DS · KL University' },
      { id: 4, fullName: 'Ananya Sharma', email: 'ananya@kluniversity.in', passwordHash: null, role: 'STUDENT', studentCode: '2400030118', department: 'ECE · KL University' },
      { id: 5, fullName: 'Rohan Varma', email: 'rohan@kluniversity.in', passwordHash: null, role: 'STUDENT', studentCode: '2400030142', department: 'CSE · KL University' },
      { id: 6, fullName: 'Divya Lakshmi', email: 'divya@kluniversity.in', passwordHash: null, role: 'STUDENT', studentCode: '2400030167', department: 'Mechanical · KL University' },
    ],
    activities: [
      {
        id: 1,
        title: 'KL Coding & Problem Solving Club',
        category: 'TECH',
        description: 'Hands-on programming workshops covering Java full-stack engineering, data structures, and competitive coding challenges.',
        coordinatorName: 'Prof. Rajeshwari Devi',
        venue: 'C-Block Lab 304',
        meetingSchedule: 'Wednesdays & Fridays · 15:30 – 17:15',
        maxCapacity: 45,
        imageUrl: '/src/assets/images/klu_coding_club_1796980022828.jpg',
        isNew: true,
        status: 'ACTIVE',
        createdById: 1,
      },
      {
        id: 2,
        title: 'KLEF Cricket & Athletics Academy',
        category: 'SPORTS',
        description: 'Morning nets, fitness conditioning, and inter-department cricket and track training at the KL University main stadium.',
        coordinatorName: 'Coach Venkat Prasad',
        venue: 'KL University Main Cricket Ground',
        meetingSchedule: 'Mon / Wed / Fri · 06:00 – 07:45',
        maxCapacity: 36,
        imageUrl: '/src/assets/images/klu_sports_cricket_1796980024027.jpg',
        isNew: false,
        status: 'ACTIVE',
        createdById: 1,
      },
      {
        id: 3,
        title: 'Swara & Nritya Cultural Club',
        category: 'ARTS',
        description: 'Vocal, classical instrumental, acoustic fusion, and group dance rehearsals for Surabhi cultural fest and campus showcases.',
        coordinatorName: 'Dr. Padma Priya',
        venue: 'Peacock Auditorium · R&D Block',
        meetingSchedule: 'Tuesdays & Thursdays · 16:45 – 18:30',
        maxCapacity: 30,
        imageUrl: '/src/assets/images/klu_cultural_auditorium_1796980023256.jpg',
        isNew: true,
        status: 'ACTIVE',
        createdById: 1,
      },
      {
        id: 4,
        title: 'KL NSS & Green Campus Cell',
        category: 'COMMUNITY',
        description: 'University NSS unit driving Vaddeswaram campus plantation, solar awareness, and community outreach programs.',
        coordinatorName: 'Prof. Mahesh Babu',
        venue: 'Rose Garden & Main Lawn',
        meetingSchedule: 'Saturdays · 08:30 – 11:30',
        maxCapacity: 50,
        imageUrl: '/src/assets/images/klu_nss_green_campus_1796980023711.jpg',
        isNew: false,
        status: 'ACTIVE',
        createdById: 1,
      },
      {
        id: 5,
        title: 'KL Toastmasters & Debate Forum',
        category: 'CLUB',
        description: 'Technical communication, group discussion, and parliamentary debate workshops across KL University departments.',
        coordinatorName: 'Dr. Kavitha Menon',
        venue: 'R&D Block Seminar Hall 202',
        meetingSchedule: 'Thursdays · 15:30 – 17:00',
        maxCapacity: 40,
        imageUrl: null,
        isNew: false,
        status: 'ACTIVE',
        createdById: 1,
      },
      {
        id: 6,
        title: 'KL Indoor Shuttle & Table Tennis Club',
        category: 'SPORTS',
        description: 'Structured evening badminton doubles ladders and table tennis coaching at the Student Activity Center indoor arena.',
        coordinatorName: 'Coach Arjun Reddy',
        venue: 'SAC Indoor Stadium · Ground Floor',
        meetingSchedule: 'Tuesdays & Saturdays · 17:00 – 19:00',
        maxCapacity: 32,
        imageUrl: null,
        isNew: false,
        status: 'ACTIVE',
        createdById: 1,
      },
    ],
    events: [
      { id: 1, activityId: 1, title: 'Spring Boot & MySQL REST API Bootcamp', description: 'Hands-on engineering workshop covering Java Spring Boot, Hibernate JPA, and MySQL Workbench schema design.', eventDate: '2026-12-16', startTime: '15:30', endTime: '17:30', venue: 'C-Block Lab 304', maxParticipants: 45, status: 'UPCOMING' },
      { id: 2, activityId: 2, title: 'KLEF Inter-Department Cricket Selection Trials', description: 'T10 practice trials across CSE, AI & DS, ECE, and Mechanical squads for the KLEF Sports Cup.', eventDate: '2026-12-18', startTime: '06:15', endTime: '08:15', venue: 'KL University Main Cricket Ground', maxParticipants: 36, status: 'UPCOMING' },
      { id: 3, activityId: 3, title: 'Surabhi Fest Acoustic & Music Auditions', description: 'Live stage auditions for vocalists, guitarists, and percussionists at Peacock Auditorium.', eventDate: '2026-12-19', startTime: '16:45', endTime: '19:00', venue: 'Peacock Auditorium · R&D Block', maxParticipants: 60, status: 'UPCOMING' },
      { id: 4, activityId: 4, title: 'Vaddeswaram Campus Sapling & NSS Drive', description: 'Saturday morning NSS field session on native tree plantation and campus rainwater sensor logging.', eventDate: '2026-12-20', startTime: '08:30', endTime: '11:30', venue: 'KL Main Gate & Rose Garden', maxParticipants: 50, status: 'UPCOMING' },
      { id: 5, activityId: 5, title: 'Samyak Technical Elocution & GD Open', description: 'Interactive communication skills round preparing students for technical symposiums and Samyak.', eventDate: '2026-12-22', startTime: '15:30', endTime: '17:15', venue: 'R&D Block Seminar Hall 202', maxParticipants: 40, status: 'UPCOMING' },
      { id: 6, activityId: 1, title: 'Samyak Algorithmic Coding Sprint', description: 'Completed university coding contest on data structures, dynamic programming, and complexity analysis.', eventDate: '2026-12-04', startTime: '15:30', endTime: '17:30', venue: 'C-Block Lab 304', maxParticipants: 45, status: 'COMPLETED' },
      { id: 7, activityId: 4, title: 'Zero-Plastic Campus Sustainability Audit', description: 'Completed NSS sustainability audit across KL University blocks and food courts.', eventDate: '2026-12-06', startTime: '09:00', endTime: '12:00', venue: 'Main Campus Courtyard', maxParticipants: 50, status: 'COMPLETED' },
      { id: 8, activityId: 6, title: 'SAC Badminton Ranking Ladder Matchday', description: 'Completed evening shuttle badminton qualifying rounds at the SAC Indoor Stadium.', eventDate: '2026-12-08', startTime: '17:00', endTime: '19:00', venue: 'SAC Indoor Stadium · Court 1 & 2', maxParticipants: 32, status: 'COMPLETED' },
    ],
    activityRegistrations: [
      { id: 1, studentId: 2, activityId: 1, status: 'REGISTERED', registeredAt: '2026-11-12T10:15:00Z' },
      { id: 2, studentId: 2, activityId: 5, status: 'REGISTERED', registeredAt: '2026-11-14T14:20:00Z' },
      { id: 3, studentId: 3, activityId: 1, status: 'REGISTERED', registeredAt: '2026-11-12T11:05:00Z' },
      { id: 4, studentId: 3, activityId: 2, status: 'REGISTERED', registeredAt: '2026-11-15T09:00:00Z' },
      { id: 5, studentId: 4, activityId: 2, status: 'REGISTERED', registeredAt: '2026-11-16T08:45:00Z' },
      { id: 6, studentId: 4, activityId: 6, status: 'REGISTERED', registeredAt: '2026-11-18T16:10:00Z' },
      { id: 7, studentId: 5, activityId: 4, status: 'REGISTERED', registeredAt: '2026-11-19T12:30:00Z' },
      { id: 8, studentId: 5, activityId: 5, status: 'REGISTERED', registeredAt: '2026-11-20T15:00:00Z' },
      { id: 9, studentId: 6, activityId: 3, status: 'REGISTERED', registeredAt: '2026-11-21T17:40:00Z' },
      { id: 10, studentId: 6, activityId: 4, status: 'REGISTERED', registeredAt: '2026-11-22T11:25:00Z' },
    ],
    eventRegistrations: [
      { id: 1, studentId: 2, eventId: 1, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-01T09:00:00Z' },
      { id: 2, studentId: 2, eventId: 5, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-02T11:20:00Z' },
      { id: 3, studentId: 2, eventId: 6, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-01T13:15:00Z' },
      { id: 4, studentId: 3, eventId: 1, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-01T14:00:00Z' },
      { id: 5, studentId: 3, eventId: 2, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-02T15:30:00Z' },
      { id: 6, studentId: 3, eventId: 6, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-01T16:10:00Z' },
      { id: 7, studentId: 4, eventId: 2, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-03T09:40:00Z' },
      { id: 8, studentId: 4, eventId: 8, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-03T10:15:00Z' },
      { id: 9, studentId: 5, eventId: 4, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-04T12:00:00Z' },
      { id: 10, studentId: 5, eventId: 7, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-04T12:20:00Z' },
      { id: 11, studentId: 6, eventId: 3, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-05T14:50:00Z' },
      { id: 12, studentId: 6, eventId: 7, registrationStatus: 'CONFIRMED', registeredAt: '2026-12-05T15:10:00Z' },
    ],
    participationRecords: [
      { id: 1, studentId: 2, eventId: 6, attendanceStatus: 'PRESENT', hoursEarned: 2.0, remarks: 'Solved 4/5 algorithmic coding problems in C-Block lab.', recordedById: 1, recordedAt: '2026-12-04T19:00:00Z' },
      { id: 2, studentId: 3, eventId: 6, attendanceStatus: 'PRESENT', hoursEarned: 2.0, remarks: 'Top score in graph and recursion challenge.', recordedById: 1, recordedAt: '2026-12-04T19:05:00Z' },
      { id: 3, studentId: 5, eventId: 7, attendanceStatus: 'PRESENT', hoursEarned: 3.0, remarks: 'Coordinated corridor waste-sorting audit.', recordedById: 1, recordedAt: '2026-12-06T13:30:00Z' },
      { id: 4, studentId: 6, eventId: 7, attendanceStatus: 'PRESENT', hoursEarned: 3.0, remarks: 'Managed campus recycling station inventory log.', recordedById: 1, recordedAt: '2026-12-06T13:35:00Z' },
      { id: 5, studentId: 4, eventId: 8, attendanceStatus: 'PRESENT', hoursEarned: 2.0, remarks: 'Won two singles ladder matches on Court 1.', recordedById: 1, recordedAt: '2026-12-08T19:30:00Z' },
      { id: 6, studentId: 3, eventId: 8, attendanceStatus: 'EXCUSED', hoursEarned: 0.0, remarks: 'Academic lab conflict approved.', recordedById: 1, recordedAt: '2026-12-08T19:35:00Z' },
      { id: 7, studentId: 2, eventId: 1, attendanceStatus: 'PENDING', hoursEarned: 0.0, remarks: 'Seat confirmed for Spring Boot & MySQL bootcamp.', recordedById: 1, recordedAt: '2026-12-09T10:00:00Z' },
      { id: 8, studentId: 3, eventId: 1, attendanceStatus: 'PENDING', hoursEarned: 0.0, remarks: 'Seat confirmed for Spring Boot & MySQL bootcamp.', recordedById: 1, recordedAt: '2026-12-09T10:05:00Z' },
    ],
    notifications: [
      { id: 1, recipientId: 2, eventId: 1, title: 'New Activity Alert: KL Coding & Problem Solving Club', message: 'New session posted: Spring Boot & MySQL REST API Bootcamp at C-Block Lab 304 on Dec 16.', notificationType: 'NEW_ACTIVITY', read: false, createdAt: '2026-12-10T14:00:00Z' },
      { id: 2, recipientId: 2, eventId: 6, title: 'SAC Participation Hours Credited (+2.0 hrs)', message: 'Your attendance for Samyak Algorithmic Coding Sprint has been marked PRESENT (2.00 hours).', notificationType: 'PARTICIPATION', read: true, createdAt: '2026-12-04T19:15:00Z' },
      { id: 3, recipientId: 2, eventId: 5, title: 'Elocution & GD Topic List Released', message: "Review the Samyak debate prompts ahead of Thursday's session in R&D Block Seminar Hall 202.", notificationType: 'REMINDER', read: false, createdAt: '2026-12-09T16:45:00Z' },
      { id: 4, recipientId: 3, eventId: 2, title: 'Reporting Time at KL Main Cricket Ground', message: 'KLEF Cricket Selection Trials start at 06:15 on Dec 18. Report in white athletic kit.', notificationType: 'EVENT_UPDATE', read: false, createdAt: '2026-12-10T08:30:00Z' },
      { id: 5, recipientId: 5, eventId: 4, title: 'NSS Sapling Drive Assembly Point', message: 'Assemble near the KL Main Gate Rose Garden at 08:30 on Dec 20. Gardening tools are provided by SAC.', notificationType: 'REMINDER', read: false, createdAt: '2026-12-10T11:20:00Z' },
      { id: 6, recipientId: 6, eventId: 3, title: 'Peacock Auditorium Soundcheck Schedule', message: 'Surabhi Fest Acoustic & Music Auditions soundcheck begins at 16:15 in R&D Block Peacock Auditorium.', notificationType: 'EVENT_UPDATE', read: false, createdAt: '2026-12-10T15:10:00Z' },
    ],
  };
}

function loadStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    }
  } catch {
    // Fall back to fresh seed store if file is unreadable
  }
  const seeded = createSeedStore();
  saveStore(seeded);
  return seeded;
}

function saveStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function enrichActivities(store) {
  return store.activities.map((a) => {
    const enrolledCount = store.activityRegistrations.filter(
      (r) => r.activityId === a.id && r.status === 'REGISTERED'
    ).length;
    const upcomingEventCount = store.events.filter(
      (e) => e.activityId === a.id && e.status === 'UPCOMING'
    ).length;
    return { ...a, enrolledCount, upcomingEventCount };
  });
}

function enrichEvents(store) {
  const activityById = new Map(store.activities.map((a) => [a.id, a]));
  return [...store.events]
    .sort((a, b) => `${a.eventDate} ${a.startTime}`.localeCompare(`${b.eventDate} ${b.startTime}`))
    .map((e) => {
      const parent = activityById.get(e.activityId);
      const registeredCount = store.eventRegistrations.filter(
        (r) => r.eventId === e.id && r.registrationStatus === 'CONFIRMED'
      ).length;
      return {
        ...e,
        activityTitle: parent ? parent.title : 'Campus Activity',
        activityCategory: parent ? parent.category : 'CLUB',
        registeredCount,
      };
    });
}

function pushNotification(store, { recipientId, eventId = null, title, message, notificationType = 'EVENT_UPDATE' }) {
  const id = store.nextIds.notifications++;
  const item = {
    id,
    recipientId: Number(recipientId),
    eventId: eventId ? Number(eventId) : null,
    title,
    message,
    notificationType,
    read: false,
    createdAt: new Date().toISOString(),
  };
  store.notifications.unshift(item);
  return item;
}

function extractAuth(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return verifyToken(token);
}

function requireAuth(req, res, next) {
  const session = extractAuth(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please log in or sign up.' });
  }
  req.session = session;
  next();
}

function requireAdmin(req, res, next) {
  const session = extractAuth(req);
  if (!session) {
    return res.status(401).json({ error: 'Admin sign in is required.' });
  }
  if (session.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only the CampusPulse Admin can perform this action.' });
  }
  req.session = session;
  next();
}

async function tryProxyToSpringBoot(req, res) {
  if (!SPRING_BOOT_API_URL) return false;
  try {
    const targetUrl = `${SPRING_BOOT_API_URL.replace(/\/$/, '')}${req.originalUrl}`;
    const headers = { 'content-type': 'application/json' };
    if (req.headers.authorization) headers.authorization = req.headers.authorization;
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body || {}),
    });
    const text = await response.text();
    res.status(response.status);
    res.set('content-type', response.headers.get('content-type') || 'application/json');
    res.send(text);
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.use('/api', async (req, res, next) => {
    const proxied = await tryProxyToSpringBoot(req, res);
    if (!proxied) next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'OK', mode: SPRING_BOOT_API_URL ? 'spring-boot-proxy' : 'local-mysql-schema-mirror' });
  });

  // --------------------------------------------------------------------------
  // Authentication Routes (Single Admin + Student Sign Up / Login)
  // --------------------------------------------------------------------------
  app.get('/api/auth/admin-status', (_req, res) => {
    const store = loadStore();
    const admin = store.users.find((u) => u.id === 1 && u.role === 'ADMIN');
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim());
    res.json({
      envConfigured,
      claimed: Boolean(admin?.passwordHash),
      adminName: admin?.fullName || 'SAC Admin',
      adminEmail: admin?.email || 'admin@kluniversity.in',
    });
  });

  app.post('/api/auth/admin-claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      return res.status(403).json({ error: 'Admin passcode is configured via environment secret.' });
    }
    const store = loadStore();
    const admin = store.users.find((u) => u.id === 1 && u.role === 'ADMIN');
    if (!admin) return res.status(404).json({ error: 'Admin account missing.' });
    if (admin.passwordHash) {
      return res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
    }
    const passcode = String(req.body?.passcode || '');
    if (passcode.length < 6) {
      return res.status(400).json({ error: 'Admin passcode must be at least 6 characters.' });
    }
    admin.passwordHash = hashPassword(passcode);
    saveStore(store);
    const token = signToken(admin);
    res.json({ token, user: sanitizeUser(admin) });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const store = loadStore();
    const admin = store.users.find((u) => u.id === 1 && u.role === 'ADMIN');
    if (!admin) return res.status(404).json({ error: 'Admin account missing.' });

    const passcode = String(req.body?.passcode || '');
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: 'Invalid admin passcode.' });
      }
      return res.json({ token: signToken(admin), user: sanitizeUser(admin) });
    }

    if (!admin.passwordHash) {
      return res.status(409).json({ error: 'Set the single Admin passcode first.' });
    }
    if (!verifyPassword(passcode, admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }
    res.json({ token: signToken(admin), user: sanitizeUser(admin) });
  });

  app.post('/api/auth/signup', (req, res) => {
    const store = loadStore();
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const studentCode = String(req.body?.studentCode || '').trim().toUpperCase();
    const department = String(req.body?.department || '').trim();
    const password = String(req.body?.password || '');

    if (!fullName || !email || !studentCode || !department) {
      return res.status(400).json({ error: 'Full name, university ID, email, and department are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }
    if (store.users.some((u) => u.studentCode && u.studentCode.toUpperCase() === studentCode)) {
      return res.status(409).json({ error: 'This student ID is already registered. Please log in.' });
    }

    // Enforce single-admin rule: signups are always STUDENT
    const newStudent = {
      id: store.nextIds.users++,
      fullName,
      email,
      passwordHash: hashPassword(password),
      role: 'STUDENT',
      studentCode,
      department,
    };
    store.users.push(newStudent);

    pushNotification(store, {
      recipientId: newStudent.id,
      title: 'Welcome to CampusPulse',
      message: `Your student account (${studentCode}) is active. Explore KL University clubs and register for upcoming events.`,
      notificationType: 'REGISTRATION',
    });

    saveStore(store);
    const token = signToken(newStudent);
    res.status(201).json({ token, user: sanitizeUser(newStudent) });
  });

  app.post('/api/auth/login', (req, res) => {
    const store = loadStore();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return res.status(401).json({ error: 'No student account found for this email. Please sign up first.' });
    }
    if (user.role === 'ADMIN') {
      return res.status(403).json({ error: 'Use the Admin Preview Perspective toggle to sign in as Admin.' });
    }
    if (!user.passwordHash) {
      return res.status(409).json({
        error: 'This pre-registered student account does not have a password yet. Click "Activate & Set Password" to claim it.',
        needsActivation: true,
      });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    res.json({ token: signToken(user), user: sanitizeUser(user) });
  });

  app.post('/api/auth/activate-student', (req, res) => {
    const store = loadStore();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = store.users.find((u) => u.email.toLowerCase() === email && u.role === 'STUDENT');
    if (!user) {
      return res.status(404).json({ error: 'Pre-registered student email not found.' });
    }
    if (user.passwordHash) {
      return res.status(409).json({ error: 'Account already activated. Please sign in.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    user.passwordHash = hashPassword(password);
    saveStore(store);
    res.json({ token: signToken(user), user: sanitizeUser(user) });
  });

  // --------------------------------------------------------------------------
  // Application Data Routes
  // --------------------------------------------------------------------------
  app.get('/api/bootstrap', (req, res) => {
    const store = loadStore();
    const session = extractAuth(req);
    const currentUser = session ? store.users.find((u) => u.id === session.userId) || null : null;
    const isAdmin = currentUser?.role === 'ADMIN';

    const notifications = currentUser
      ? store.notifications
          .filter((n) => n.recipientId === currentUser.id)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];

    const studentDirectory = isAdmin
      ? store.users.filter((u) => u.role === 'STUDENT').map(sanitizeUser)
      : [];

    const visibleActivityRegistrations = currentUser
      ? isAdmin
        ? store.activityRegistrations
        : store.activityRegistrations.filter((r) => r.studentId === currentUser.id)
      : [];

    const visibleEventRegistrations = currentUser
      ? isAdmin
        ? store.eventRegistrations
        : store.eventRegistrations.filter((r) => r.studentId === currentUser.id)
      : [];

    const visibleParticipationRecords = currentUser
      ? isAdmin
        ? store.participationRecords
        : store.participationRecords.filter((p) => p.studentId === currentUser.id)
      : [];

    res.json({
      currentUser: sanitizeUser(currentUser),
      students: studentDirectory,
      activities: enrichActivities(store),
      events: enrichEvents(store),
      activityRegistrations: visibleActivityRegistrations,
      eventRegistrations: visibleEventRegistrations,
      participationRecords: visibleParticipationRecords,
      notifications,
    });
  });

  app.get('/api/activities', (_req, res) => {
    const store = loadStore();
    res.json(enrichActivities(store));
  });

  app.post('/api/activities', requireAdmin, (req, res) => {
    const store = loadStore();
    const { title, category, description, coordinatorName, venue, meetingSchedule, maxCapacity, imageUrl } = req.body || {};
    if (!title?.trim() || !category || !description?.trim() || !coordinatorName?.trim() || !venue?.trim() || !meetingSchedule?.trim()) {
      return res.status(400).json({ error: 'All required activity fields must be provided.' });
    }
    const capacity = Number(maxCapacity);
    if (!Number.isFinite(capacity) || capacity < 1) {
      return res.status(400).json({ error: 'Max capacity must be at least 1.' });
    }
    const newActivity = {
      id: store.nextIds.activities++,
      title: title.trim(),
      category: String(category).toUpperCase(),
      description: description.trim(),
      coordinatorName: coordinatorName.trim(),
      venue: venue.trim(),
      meetingSchedule: meetingSchedule.trim(),
      maxCapacity: capacity,
      imageUrl: imageUrl || null,
      isNew: true,
      status: 'ACTIVE',
      createdById: req.session.userId,
    };
    store.activities.unshift(newActivity);

    // Send New Activity Alert to all registered students
    const students = store.users.filter((u) => u.role === 'STUDENT');
    for (const s of students) {
      pushNotification(store, {
        recipientId: s.id,
        title: `New Activity Alert: ${newActivity.title}`,
        message: `${newActivity.title} (${newActivity.category}) is now open for registration · ${newActivity.meetingSchedule} at ${newActivity.venue}.`,
        notificationType: 'NEW_ACTIVITY',
      });
    }

    saveStore(store);
    res.status(201).json(newActivity);
  });

  app.put('/api/activities/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const activity = store.activities.find((a) => a.id === id);
    if (!activity) return res.status(404).json({ error: 'Activity not found.' });

    const { title, category, description, coordinatorName, venue, meetingSchedule, maxCapacity, status } = req.body || {};
    if (!title?.trim() || !venue?.trim() || !meetingSchedule?.trim()) {
      return res.status(400).json({ error: 'Title, venue, and schedule are required.' });
    }
    activity.title = title.trim();
    if (category) activity.category = String(category).toUpperCase();
    if (description !== undefined) activity.description = description.trim();
    if (coordinatorName !== undefined) activity.coordinatorName = coordinatorName.trim();
    activity.venue = venue.trim();
    activity.meetingSchedule = meetingSchedule.trim();
    if (maxCapacity) activity.maxCapacity = Math.max(1, Number(maxCapacity));
    if (status) activity.status = String(status).toUpperCase();

    saveStore(store);
    res.json(activity);
  });

  app.get('/api/events', (_req, res) => {
    const store = loadStore();
    res.json(enrichEvents(store));
  });

  app.post('/api/events', requireAdmin, (req, res) => {
    const store = loadStore();
    const { activityId, title, description, eventDate, startTime, endTime, venue, maxParticipants } = req.body || {};
    const parent = store.activities.find((a) => a.id === Number(activityId));
    if (!parent) return res.status(400).json({ error: 'Valid parent activity is required.' });
    if (!title?.trim() || !description?.trim() || !eventDate || !startTime || !endTime || !venue?.trim()) {
      return res.status(400).json({ error: 'All event fields are required.' });
    }
    const newEvent = {
      id: store.nextIds.events++,
      activityId: parent.id,
      title: title.trim(),
      description: description.trim(),
      eventDate,
      startTime,
      endTime,
      venue: venue.trim(),
      maxParticipants: Math.max(1, Number(maxParticipants || 30)),
      status: 'UPCOMING',
    };
    store.events.push(newEvent);

    const members = store.activityRegistrations.filter(
      (r) => r.activityId === parent.id && r.status === 'REGISTERED'
    );
    for (const m of members) {
      pushNotification(store, {
        recipientId: m.studentId,
        eventId: newEvent.id,
        title: `New Event: ${newEvent.title}`,
        message: `${parent.title} scheduled a session on ${newEvent.eventDate} (${newEvent.startTime}–${newEvent.endTime}) at ${newEvent.venue}.`,
        notificationType: 'EVENT_UPDATE',
      });
    }

    saveStore(store);
    res.status(201).json(newEvent);
  });

  app.put('/api/events/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const event = store.events.find((e) => e.id === id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });

    const { activityId, title, description, eventDate, startTime, endTime, venue, maxParticipants, status } = req.body || {};
    if (!title?.trim() || !eventDate || !startTime || !endTime || !venue?.trim()) {
      return res.status(400).json({ error: 'Title, date, times, and venue are required.' });
    }
    if (activityId) event.activityId = Number(activityId);
    event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    event.eventDate = eventDate;
    event.startTime = startTime;
    event.endTime = endTime;
    event.venue = venue.trim();
    if (maxParticipants) event.maxParticipants = Math.max(1, Number(maxParticipants));
    if (status) event.status = String(status).toUpperCase();

    const confirmedRegs = store.eventRegistrations.filter(
      (r) => r.eventId === event.id && r.registrationStatus === 'CONFIRMED'
    );
    for (const reg of confirmedRegs) {
      pushNotification(store, {
        recipientId: reg.studentId,
        eventId: event.id,
        title: `Event Updated: ${event.title}`,
        message: `Updated to ${event.eventDate} · ${event.startTime} at ${event.venue} (${event.status}).`,
        notificationType: 'EVENT_UPDATE',
      });
    }

    saveStore(store);
    res.json(event);
  });

  app.post('/api/activity-registrations', requireAuth, (req, res) => {
    if (req.session.role !== 'STUDENT') {
      return res.status(403).json({ error: 'Only student accounts can register for activities.' });
    }
    const store = loadStore();
    const studentId = req.session.userId;
    const activityId = Number(req.body?.activityId);
    const activity = store.activities.find((a) => a.id === activityId);
    const student = store.users.find((u) => u.id === studentId);
    if (!activity || !student) return res.status(404).json({ error: 'Student or activity not found.' });

    const enrolledCount = store.activityRegistrations.filter(
      (r) => r.activityId === activityId && r.status === 'REGISTERED'
    ).length;
    const status = enrolledCount >= activity.maxCapacity ? 'WAITLISTED' : 'REGISTERED';

    let reg = store.activityRegistrations.find(
      (r) => r.studentId === studentId && r.activityId === activityId
    );
    if (reg) {
      reg.status = status;
      reg.registeredAt = new Date().toISOString();
    } else {
      reg = {
        id: store.nextIds.activityRegistrations++,
        studentId,
        activityId,
        status,
        registeredAt: new Date().toISOString(),
      };
      store.activityRegistrations.push(reg);
    }

    pushNotification(store, {
      recipientId: studentId,
      title: status === 'REGISTERED' ? `Joined ${activity.title}` : `Waitlisted for ${activity.title}`,
      message: `Registration status: ${status}. Schedule: ${activity.meetingSchedule} at ${activity.venue}.`,
      notificationType: 'REGISTRATION',
    });

    saveStore(store);
    res.status(201).json(reg);
  });

  app.delete('/api/activity-registrations/:activityId/student/:studentId', requireAuth, (req, res) => {
    const store = loadStore();
    const activityId = Number(req.params.activityId);
    const studentId = Number(req.params.studentId);
    if (req.session.userId !== studentId && req.session.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Cannot modify another student registration.' });
    }
    const reg = store.activityRegistrations.find(
      (r) => r.studentId === studentId && r.activityId === activityId
    );
    if (reg) {
      reg.status = 'WITHDRAWN';
      saveStore(store);
    }
    res.status(204).send();
  });

  app.post('/api/event-registrations', requireAuth, (req, res) => {
    if (req.session.role !== 'STUDENT') {
      return res.status(403).json({ error: 'Only student accounts can register for events.' });
    }
    const store = loadStore();
    const studentId = req.session.userId;
    const eventId = Number(req.body?.eventId);
    const event = store.events.find((e) => e.id === eventId);
    const student = store.users.find((u) => u.id === studentId);
    if (!event || !student) return res.status(404).json({ error: 'Student or event not found.' });

    let reg = store.eventRegistrations.find(
      (r) => r.studentId === studentId && r.eventId === eventId
    );
    if (reg) {
      reg.registrationStatus = 'CONFIRMED';
      reg.registeredAt = new Date().toISOString();
    } else {
      reg = {
        id: store.nextIds.eventRegistrations++,
        studentId,
        eventId,
        registrationStatus: 'CONFIRMED',
        registeredAt: new Date().toISOString(),
      };
      store.eventRegistrations.push(reg);
    }

    const existingPart = store.participationRecords.find(
      (p) => p.studentId === studentId && p.eventId === eventId
    );
    if (!existingPart) {
      store.participationRecords.push({
        id: store.nextIds.participationRecords++,
        studentId,
        eventId,
        attendanceStatus: 'PENDING',
        hoursEarned: 0.0,
        remarks: 'RSVP confirmed by student.',
        recordedById: 1,
        recordedAt: new Date().toISOString(),
      });
    }

    pushNotification(store, {
      recipientId: studentId,
      eventId,
      title: `Event RSVP Confirmed: ${event.title}`,
      message: `Seat confirmed for ${event.eventDate} (${event.startTime}–${event.endTime}) at ${event.venue}.`,
      notificationType: 'REGISTRATION',
    });

    saveStore(store);
    res.status(201).json(reg);
  });

  app.delete('/api/event-registrations/:eventId/student/:studentId', requireAuth, (req, res) => {
    const store = loadStore();
    const eventId = Number(req.params.eventId);
    const studentId = Number(req.params.studentId);
    if (req.session.userId !== studentId && req.session.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Cannot cancel another student RSVP.' });
    }
    const reg = store.eventRegistrations.find(
      (r) => r.studentId === studentId && r.eventId === eventId
    );
    if (reg) {
      reg.registrationStatus = 'CANCELLED';
      saveStore(store);
    }
    res.status(204).send();
  });

  app.put('/api/participation', requireAdmin, (req, res) => {
    const store = loadStore();
    const studentId = Number(req.body?.studentId);
    const eventId = Number(req.body?.eventId);
    const attendanceStatus = String(req.body?.attendanceStatus || 'PENDING').toUpperCase();
    const hoursEarned = Math.max(0, Number(req.body?.hoursEarned || 0));
    const remarks = String(req.body?.remarks || '').trim();
    const recordedById = req.session.userId;

    const event = store.events.find((e) => e.id === eventId);
    const student = store.users.find((u) => u.id === studentId);
    if (!event || !student) return res.status(404).json({ error: 'Student or event not found.' });

    let record = store.participationRecords.find(
      (p) => p.studentId === studentId && p.eventId === eventId
    );
    if (record) {
      record.attendanceStatus = attendanceStatus;
      record.hoursEarned = hoursEarned;
      record.remarks = remarks;
      record.recordedById = recordedById;
      record.recordedAt = new Date().toISOString();
    } else {
      record = {
        id: store.nextIds.participationRecords++,
        studentId,
        eventId,
        attendanceStatus,
        hoursEarned,
        remarks,
        recordedById,
        recordedAt: new Date().toISOString(),
      };
      store.participationRecords.push(record);
    }

    pushNotification(store, {
      recipientId: studentId,
      eventId,
      title: `Participation Updated: ${event.title}`,
      message: `Attendance marked ${attendanceStatus} (${hoursEarned.toFixed(2)} hours credited).`,
      notificationType: 'PARTICIPATION',
    });

    saveStore(store);
    res.json(record);
  });

  app.patch('/api/notifications/:id/read', requireAuth, (req, res) => {
    const store = loadStore();
    const id = Number(req.params.id);
    const notif = store.notifications.find((n) => n.id === id);
    if (!notif) return res.status(404).json({ error: 'Notification not found.' });
    if (notif.recipientId !== req.session.userId && req.session.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Cannot access another user notification.' });
    }
    notif.read = true;
    saveStore(store);
    res.json(notif);
  });

  app.patch('/api/notifications/read-all', requireAuth, (req, res) => {
    const store = loadStore();
    store.notifications.forEach((n) => {
      if (n.recipientId === req.session.userId) n.read = true;
    });
    saveStore(store);
    res.status(204).send();
  });

  const distDir = path.join(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusPulse server running at http://localhost:${PORT}`);
  });
}

startServer();
