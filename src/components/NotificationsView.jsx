import { useState } from 'react';
import { BellRing, CheckCheck, LogIn, UserPlus, ArrowRight } from 'lucide-react';
import { formatCategoryLabel } from '../utils/activityLogic.js';

export default function NotificationsView({
  currentUser,
  activities = [],
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenStudentAuth,
  onOpenDiscover,
}) {
  const [filter, setFilter] = useState('ALL');

  if (!currentUser) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Student Sign In Required
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Sign in or create a student account to view new activity alerts, registration confirmations, and schedule updates.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenStudentAuth('login')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Student Login</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenStudentAuth('signup')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>New Student Sign Up</span>
          </button>
        </div>
      </div>
    );
  }

  const newActivities = activities.filter((a) => Boolean(a.isNew) && a.status === 'ACTIVE');
  const unreadCount = notifications.filter((n) => !n.read).length;
  const visible =
    filter === 'UNREAD' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-6">
      {newActivities.length > 0 && (
        <section
          aria-label="Active New Activity Alerts"
          className="overflow-hidden rounded-xl border border-amber-200 bg-white"
        >
          <div className="flex items-center justify-between border-b border-amber-200 bg-amber-50/70 px-6 py-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
              <BellRing className="h-4 w-4 text-amber-700" />
              <span>New Activity Alerts ({newActivities.length})</span>
            </div>
            {onOpenDiscover && (
              <button
                type="button"
                onClick={onOpenDiscover}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <span>Open in Discover</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-200">
            {newActivities.map((act) => (
              <div
                key={act.id}
                className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-slate-500">
                    {formatCategoryLabel(act.category)} · {act.venue}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{act.title}</h3>
                  <p className="text-xs text-slate-600">{act.meetingSchedule}</p>
                </div>
                {onOpenDiscover && (
                  <button
                    type="button"
                    onClick={onOpenDiscover}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap w-fit"
                  >
                    View Activity
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'ALL'}
            onClick={() => setFilter('ALL')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'UNREAD'}
            onClick={() => setFilter('UNREAD')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'UNREAD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap w-fit"
          >
            <CheckCheck className="h-4 w-4 text-blue-700" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {visible.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              {filter === 'UNREAD' ? 'No unread notifications' : 'Inbox is empty'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {currentUser.role === 'ADMIN'
                ? 'New activity alerts and event updates are dispatched to registered students.'
                : 'New activity alerts, RSVP confirmations, and verified hours will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {visible.map((notif) => {
              const isNewActivityAlert = notif.notificationType === 'NEW_ACTIVITY';
              return (
                <div
                  key={notif.id}
                  className={`flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-start sm:justify-between ${
                    notif.read ? 'bg-white' : 'bg-blue-50/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isNewActivityAlert ? 'text-amber-700' : 'text-slate-700'
                        }`}
                      >
                        {isNewActivityAlert && <BellRing className="h-3.5 w-3.5 shrink-0" />}
                        {notif.notificationType.replace('_', ' ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={notif.read ? 'text-slate-500' : 'font-semibold text-blue-700'}>
                        {notif.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{notif.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{notif.message}</p>
                  </div>

                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      aria-label={`Mark "${notif.title}" as read`}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
