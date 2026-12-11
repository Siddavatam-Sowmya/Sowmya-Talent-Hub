import {
  computeAdminMetrics,
  computeStudentStats,
  countNewActivities,
} from '../utils/activityLogic.js';

export default function OverviewView({
  currentUser,
  activities,
  events,
  activityRegistrations,
  eventRegistrations,
  participationRecords,
  notifications,
}) {
  const isAdmin = currentUser?.role === 'ADMIN';
  const newActivityCount = countNewActivities(activities);
  const upcomingCount = events.filter((e) => e.status === 'UPCOMING').length;

  const studentStats = computeStudentStats(currentUser?.id, {
    activityRegistrations,
    eventRegistrations,
    participationRecords,
    notifications,
    events,
  });
  const adminMetrics = computeAdminMetrics({
    activities,
    events,
    activityRegistrations,
    participationRecords,
  });

  const kpis = isAdmin
    ? [
        { label: 'Active Activities', value: adminMetrics.activeActivities, sub: 'Clubs, sports, and arts' },
        { label: 'New Activity Alerts', value: newActivityCount, sub: 'Recently opened clubs' },
        { label: 'Upcoming Events', value: adminMetrics.upcomingEvents, sub: 'Scheduled this semester' },
        { label: 'Verified Hours Logged', value: `${adminMetrics.verifiedHours} hrs`, sub: 'Across all students' },
      ]
    : currentUser
    ? [
        { label: 'Joined Activities', value: studentStats.joinedActivities, sub: 'Active club memberships' },
        { label: 'Upcoming RSVPs', value: studentStats.confirmedEvents, sub: 'Confirmed event seats' },
        {
          label: 'Participation Hours',
          value: `${studentStats.totalHours} hrs`,
          sub: `${studentStats.presentCount} ${studentStats.presentCount === 1 ? 'session' : 'sessions'} attended`,
        },
        { label: 'Unread Updates', value: studentStats.unreadNotifications, sub: 'New alerts & reminders' },
      ]
    : [
        { label: 'Active Activities', value: activities.filter((a) => a.status === 'ACTIVE').length, sub: 'KL University clubs & sports' },
        { label: 'New Activity Alerts', value: newActivityCount, sub: 'Open for registration' },
        { label: 'Upcoming Events', value: upcomingCount, sub: 'Scheduled campus sessions' },
        { label: 'Registration Status', value: 'Sign In', sub: 'Student login required to RSVP' },
      ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
        <img
          src="/src/assets/images/klu_campus_hero_1796980023819.jpg"
          alt="KL University campus blocks and green lawns"
          referrerPolicy="no-referrer"
          className="h-48 w-full object-cover sm:h-56"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/55 to-slate-900/20"
          aria-hidden="true"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
          <p className="text-xs font-medium text-slate-200">
            KL University · Student Activity Center ·{' '}
            {isAdmin
              ? 'Admin Console'
              : currentUser
              ? `${currentUser.fullName} (${currentUser.studentCode})`
              : 'Guest Preview'}
          </p>
          <h2 className="mt-1.5 max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
            {isAdmin
              ? 'Manage KL University clubs, event schedules, and verified student participation.'
              : 'Explore KL University clubs, register for campus events, and track your participation.'}
          </h2>
        </div>
      </section>

      <section aria-label="Summary Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
