export function filterActivities(activities, { category = 'ALL', query = '' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  return activities.filter((item) => {
    const matchesCategory = category === 'ALL' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = `${item.title} ${item.coordinatorName} ${item.venue} ${item.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function filterEvents(events, { status = 'ALL', query = '' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  return events.filter((item) => {
    const matchesStatus = status === 'ALL' || item.status === status;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    const haystack = `${item.title} ${item.activityTitle} ${item.venue} ${item.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function countNewActivities(activities = []) {
  return activities.filter((a) => Boolean(a.isNew) && a.status === 'ACTIVE').length;
}

export function computeStudentStats(studentId, { activityRegistrations, eventRegistrations, participationRecords, notifications, events = [] }) {
  if (!studentId) {
    return {
      joinedActivities: 0,
      confirmedEvents: 0,
      totalHours: 0,
      presentCount: 0,
      unreadNotifications: 0,
    };
  }
  const joinedActivities = activityRegistrations.filter(
    (r) => r.studentId === studentId && r.status === 'REGISTERED'
  ).length;
  const upcomingEventIds = events.length
    ? new Set(events.filter((e) => e.status === 'UPCOMING').map((e) => e.id))
    : null;
  const confirmedEvents = eventRegistrations.filter(
    (r) =>
      r.studentId === studentId &&
      r.registrationStatus === 'CONFIRMED' &&
      (!upcomingEventIds || upcomingEventIds.has(r.eventId))
  ).length;
  const studentRecords = participationRecords.filter((p) => p.studentId === studentId);
  const totalHours = studentRecords.reduce((sum, r) => sum + Number(r.hoursEarned || 0), 0);
  const presentCount = studentRecords.filter((r) => r.attendanceStatus === 'PRESENT').length;
  const unreadNotifications = notifications.filter((n) => n.recipientId === studentId && !n.read).length;

  return {
    joinedActivities,
    confirmedEvents,
    totalHours: Number(totalHours.toFixed(2)),
    presentCount,
    unreadNotifications,
  };
}

export function computeAdminMetrics({ activities, events, activityRegistrations, participationRecords }) {
  const activeActivities = activities.filter((a) => a.status === 'ACTIVE').length;
  const upcomingEvents = events.filter((e) => e.status === 'UPCOMING').length;
  const activeEnrollments = activityRegistrations.filter((r) => r.status === 'REGISTERED').length;
  const verifiedHours = participationRecords
    .filter((p) => p.attendanceStatus === 'PRESENT')
    .reduce((sum, p) => sum + Number(p.hoursEarned || 0), 0);

  return {
    activeActivities,
    upcomingEvents,
    activeEnrollments,
    verifiedHours: Number(verifiedHours.toFixed(2)),
  };
}

export function validateActivityForm(form) {
  const errors = {};
  if (!form.title?.trim()) errors.title = 'Activity title is required.';
  if (!form.category?.trim()) errors.category = 'Category is required.';
  if (!form.coordinatorName?.trim()) errors.coordinatorName = 'Coordinator name is required.';
  if (!form.venue?.trim()) errors.venue = 'Venue is required.';
  if (!form.meetingSchedule?.trim()) errors.meetingSchedule = 'Meeting schedule is required.';
  if (!form.description?.trim()) errors.description = 'Description is required.';
  const cap = Number(form.maxCapacity);
  if (!Number.isFinite(cap) || cap < 1) errors.maxCapacity = 'Capacity must be at least 1.';
  return errors;
}

export function validateEventForm(form) {
  const errors = {};
  if (!form.activityId) errors.activityId = 'Parent activity is required.';
  if (!form.title?.trim()) errors.title = 'Event title is required.';
  if (!form.eventDate) errors.eventDate = 'Event date is required.';
  if (!form.startTime) errors.startTime = 'Start time is required.';
  if (!form.endTime) errors.endTime = 'End time is required.';
  if (form.startTime && form.endTime && form.endTime <= form.startTime) {
    errors.endTime = 'End time must be after start time.';
  }
  if (!form.venue?.trim()) errors.venue = 'Venue is required.';
  if (!form.description?.trim()) errors.description = 'Description is required.';
  const cap = Number(form.maxParticipants);
  if (!Number.isFinite(cap) || cap < 1) errors.maxParticipants = 'Participant cap must be at least 1.';
  return errors;
}

export function validateStudentSignupForm(form) {
  const errors = {};
  if (!form.fullName?.trim()) errors.fullName = 'Full name is required.';
  if (!form.studentCode?.trim()) errors.studentCode = 'University student ID is required.';
  const email = (form.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) errors.email = 'Valid university email is required.';
  if (!form.department?.trim()) errors.department = 'Department is required.';
  if (!form.password || form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = 'Please re-enter your password.';
  } else if (form.password && form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateStudentLoginForm(form) {
  const errors = {};
  const email = (form.email || '').trim();
  if (!email || !email.includes('@')) errors.email = 'Valid university email is required.';
  if (!form.password || form.password.length < 6) {
    errors.password = 'Enter your password (at least 6 characters).';
  }
  return errors;
}

export function formatCategoryLabel(category) {
  const labels = {
    TECH: 'Technology',
    SPORTS: 'Athletics',
    ARTS: 'Arts & Music',
    CLUB: 'Academic Clubs',
    COMMUNITY: 'Community',
  };
  return labels[category] || category;
}
