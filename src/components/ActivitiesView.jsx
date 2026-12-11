import { useState } from 'react';
import { Search, MapPin, Clock, Users, Pencil, Compass, BellRing } from 'lucide-react';
import { countNewActivities, filterActivities, formatCategoryLabel } from '../utils/activityLogic.js';

const CATEGORIES = ['ALL', 'TECH', 'SPORTS', 'ARTS', 'CLUB', 'COMMUNITY'];

export default function ActivitiesView({
  currentUser,
  activities,
  activityRegistrations,
  searchQuery,
  onSearchChange,
  onRegisterActivity,
  onWithdrawActivity,
  onEditActivity,
  onCreateActivity,
  onRequireAuth,
}) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [onlyNew, setOnlyNew] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const isAdmin = currentUser?.role === 'ADMIN';
  const newCount = countNewActivities(activities);

  const filtered = filterActivities(activities, {
    category: selectedCategory,
    query: searchQuery,
  }).filter((item) => (!onlyNew ? true : Boolean(item.isNew)));

  const registrationMap = new Map(
    activityRegistrations
      .filter((r) => r.studentId === currentUser?.id)
      .map((r) => [r.activityId, r.status])
  );

  const handleRegisterClick = (activityId) => {
    if (!currentUser) {
      onRequireAuth('Please log in or sign up as a student to register for activities.');
      return;
    }
    onRegisterActivity(activityId);
  };

  return (
    <div className="space-y-6">
      {newCount > 0 && (
        <div
          role="region"
          aria-label="New activity alerts"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2.5 text-sm text-amber-950">
            <BellRing className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong className="font-semibold">{newCount} New Activity {newCount === 1 ? 'Alert' : 'Alerts'}</strong>
              <span className="text-amber-900"> — newly posted KL University clubs are open for student registration.</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOnlyNew((prev) => !prev)}
            className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100/50 whitespace-nowrap w-fit"
          >
            {onlyNew ? 'Show All Activities' : 'Filter New Alerts'}
          </button>
        </div>
      )}

      {/* Toolbar: Filter Tabs + Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter activities by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'ALL' ? 'All' : formatCategoryLabel(cat)}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="activity-search" className="sr-only">
            Search activities
          </label>
          <input
            id="activity-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search activities or venues..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching activities found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filter or switch to another category.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                onSearchChange('');
                setOnlyNew(false);
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onCreateActivity}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                New Activity
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((activity) => {
            const regStatus = registrationMap.get(activity.id);
            const isRegistered = regStatus === 'REGISTERED';
            const isWaitlisted = regStatus === 'WAITLISTED';
            const pct = Math.min(
              100,
              Math.round(((activity.enrolledCount || 0) / Math.max(1, activity.maxCapacity)) * 100)
            );
            const showPhoto = activity.imageUrl && !failedImages[activity.id];

            return (
              <article
                key={activity.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {showPhoto ? (
                  <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                    <img
                      src={activity.imageUrl}
                      alt={`${activity.title} campus session`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activity.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-4/3 w-full flex-col justify-between bg-slate-100 p-6">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>{formatCategoryLabel(activity.category)}</span>
                      <span>{activity.status}</span>
                    </div>
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="font-display text-3xl font-bold tracking-tight text-slate-300">
                          {activity.title
                            .split(' ')
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {activity.upcomingEventCount || 0} upcoming{' '}
                          {activity.upcomingEventCount === 1 ? 'session' : 'sessions'}
                        </p>
                      </div>
                      <Compass className="h-7 w-7 text-slate-400 shrink-0" />
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">{formatCategoryLabel(activity.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{activity.coordinatorName}</span>
                    </div>
                    {activity.isNew && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0">
                        <BellRing className="h-3.5 w-3.5 shrink-0" />
                        New Activity Alert
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                    {activity.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {activity.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{activity.meetingSchedule}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{activity.venue}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1.5 font-mono-num text-slate-700">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {activity.enrolledCount || 0} / {activity.maxCapacity} enrolled
                      </span>
                      <span className="font-mono-num text-slate-500">{pct}% full</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-700 transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => onEditActivity(activity)}
                        aria-label={`Edit ${activity.title}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit Schedule & Capacity</span>
                      </button>
                    ) : isRegistered || isWaitlisted ? (
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-700">
                          {isRegistered ? 'Registered' : 'Waitlisted'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onWithdrawActivity(activity.id)}
                          aria-label={`Withdraw from ${activity.title}`}
                          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          Withdraw
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegisterClick(activity.id)}
                        aria-label={`Register for ${activity.title}`}
                        className="w-full rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                      >
                        {!currentUser
                          ? 'Log In to Register'
                          : (activity.enrolledCount || 0) >= activity.maxCapacity
                          ? 'Join Waitlist'
                          : 'Register for Activity'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
