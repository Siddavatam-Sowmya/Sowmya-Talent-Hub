import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterActivities,
  filterEvents,
  countNewActivities,
  computeStudentStats,
  computeAdminMetrics,
  validateActivityForm,
  validateEventForm,
  validateStudentSignupForm,
  validateStudentLoginForm,
} from './activityLogic.js';

const sampleActivities = [
  { id: 1, title: 'KL Coding & Problem Solving Club', category: 'TECH', coordinatorName: 'Prof. Rajeshwari', venue: 'C-Block Lab 304', description: 'Spring Boot and algorithms', isNew: true, status: 'ACTIVE' },
  { id: 2, title: 'KLEF Cricket & Athletics Academy', category: 'SPORTS', coordinatorName: 'Coach Venkat', venue: 'Main Cricket Ground', description: 'Morning cricket nets', isNew: false, status: 'ACTIVE' },
];

const sampleEvents = [
  { id: 1, title: 'Spring Boot Bootcamp', activityTitle: 'KL Coding & Problem Solving Club', venue: 'C-Block Lab 304', description: 'REST APIs', status: 'UPCOMING' },
  { id: 2, title: 'Coding Sprint', activityTitle: 'KL Coding & Problem Solving Club', venue: 'C-Block Lab 304', description: 'Contest', status: 'COMPLETED' },
];

test('filterActivities filters by category and search query', () => {
  assert.equal(filterActivities(sampleActivities, { category: 'ALL', query: '' }).length, 2);
  assert.equal(filterActivities(sampleActivities, { category: 'TECH', query: '' }).length, 1);
  assert.equal(filterActivities(sampleActivities, { category: 'ALL', query: 'cricket' }).length, 1);
  assert.equal(filterActivities(sampleActivities, { category: 'SPORTS', query: 'spring' }).length, 0);
});

test('countNewActivities counts only active new activities', () => {
  assert.equal(countNewActivities(sampleActivities), 1);
  assert.equal(countNewActivities([...sampleActivities, { id: 3, isNew: true, status: 'PAUSED' }]), 1);
});

test('filterEvents filters by status and search query', () => {
  assert.equal(filterEvents(sampleEvents, { status: 'UPCOMING', query: '' }).length, 1);
  assert.equal(filterEvents(sampleEvents, { status: 'COMPLETED', query: 'contest' }).length, 1);
});

test('computeStudentStats aggregates hours, registrations, and unread notifications', () => {
  const stats = computeStudentStats(2, {
    activityRegistrations: [
      { studentId: 2, activityId: 1, status: 'REGISTERED' },
      { studentId: 2, activityId: 2, status: 'WITHDRAWN' },
    ],
    eventRegistrations: [
      { studentId: 2, eventId: 1, registrationStatus: 'CONFIRMED' },
      { studentId: 2, eventId: 2, registrationStatus: 'CONFIRMED' },
    ],
    participationRecords: [
      { studentId: 2, eventId: 1, attendanceStatus: 'PRESENT', hoursEarned: 2.5 },
      { studentId: 2, eventId: 2, attendanceStatus: 'PRESENT', hoursEarned: 1.25 },
    ],
    notifications: [
      { recipientId: 2, read: false },
      { recipientId: 2, read: true },
    ],
    events: sampleEvents,
  });
  assert.deepEqual(stats, {
    joinedActivities: 1,
    confirmedEvents: 1,
    totalHours: 3.75,
    presentCount: 2,
    unreadNotifications: 1,
  });
});

test('computeStudentStats returns zeros when guest userId is null', () => {
  assert.deepEqual(
    computeStudentStats(null, {
      activityRegistrations: [],
      eventRegistrations: [],
      participationRecords: [],
      notifications: [],
    }),
    {
      joinedActivities: 0,
      confirmedEvents: 0,
      totalHours: 0,
      presentCount: 0,
      unreadNotifications: 0,
    }
  );
});

test('computeAdminMetrics calculates totals accurately', () => {
  const metrics = computeAdminMetrics({
    activities: sampleActivities,
    events: sampleEvents,
    activityRegistrations: [{ status: 'REGISTERED' }, { status: 'WITHDRAWN' }],
    participationRecords: [{ attendanceStatus: 'PRESENT', hoursEarned: 4.0 }],
  });
  assert.deepEqual(metrics, {
    activeActivities: 2,
    upcomingEvents: 1,
    activeEnrollments: 1,
    verifiedHours: 4,
  });
});

test('validateActivityForm and validateEventForm catch invalid inputs', () => {
  const actErrors = validateActivityForm({ title: '', maxCapacity: 0 });
  assert.ok(actErrors.title);
  assert.ok(actErrors.maxCapacity);

  const evtErrors = validateEventForm({
    activityId: 1,
    title: 'Workshop',
    eventDate: '2026-12-20',
    startTime: '16:00',
    endTime: '15:00',
    venue: 'Hall 1',
    description: 'Session',
    maxParticipants: 20,
  });
  assert.equal(evtErrors.endTime, 'End time must be after start time.');
});

test('validateStudentSignupForm and validateStudentLoginForm enforce required fields', () => {
  const signupErrors = validateStudentSignupForm({
    fullName: '',
    studentCode: '',
    email: 'invalid-email',
    department: '',
    password: '123',
    confirmPassword: '',
  });
  assert.ok(signupErrors.fullName);
  assert.ok(signupErrors.studentCode);
  assert.ok(signupErrors.email);
  assert.ok(signupErrors.department);
  assert.ok(signupErrors.password);
  assert.ok(signupErrors.confirmPassword);

  const mismatchErrors = validateStudentSignupForm({
    fullName: 'Aarav',
    studentCode: '2400030299',
    email: 'aarav@kluniversity.in',
    department: 'CSE · KL University',
    password: 'secret123',
    confirmPassword: 'different123',
  });
  assert.equal(mismatchErrors.confirmPassword, 'Passwords do not match.');

  const validSignup = validateStudentSignupForm({
    fullName: 'Aarav',
    studentCode: '2400030299',
    email: 'aarav@kluniversity.in',
    department: 'CSE · KL University',
    password: 'secret123',
    confirmPassword: 'secret123',
  });
  assert.deepEqual(validSignup, {});

  const loginErrors = validateStudentLoginForm({ email: 'sowmya@kluniversity.in', password: 'secret' });
  assert.deepEqual(loginErrors, {});
});
