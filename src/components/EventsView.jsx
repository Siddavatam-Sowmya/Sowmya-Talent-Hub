import { useState } from 'react';
import { Search, Pencil } from 'lucide-react';
import { filterEvents, formatCategoryLabel } from '../utils/activityLogic.js';

const STATUS_FILTERS = ['ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'];

const STATUS_STYLE = {
  UPCOMING: 'text-blue-700',
  ONGOING: 'text-emerald-700',
  COMPLETED: 'text-slate-600',
  CANCELLED: 'text-red-700',
};

export default function EventsView({
  currentUser,
  events,
  eventRegistrations,
  onRegisterEvent,
  onCancelEvent,
  onEditEvent,
  onCreateEvent,
  onRequireAuth,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const isAdmin = currentUser?.role === 'ADMIN';
  const filtered = filterEvents(events, { status: statusFilter, query });

  const myConfirmedIds = new Set(
    eventRegistrations
      .filter((r) => r.studentId === currentUser?.id && r.registrationStatus === 'CONFIRMED')
      .map((r) => r.eventId)
  );

  const handleRsvpClick = (eventId) => {
    if (!currentUser) {
      onRequireAuth('Please log in or sign up as a student before registering for an event.');
      return;
    }
    onRegisterEvent(eventId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter events by status"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? 'All Events' : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>
          <input
            id="event-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events or venues..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No events match this view
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Adjust your filter or schedule a new campus event.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('ALL');
                setQuery('');
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onCreateEvent}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Schedule Event
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3.5">Event & Activity</th>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-4 py-3.5">Venue</th>
                  <th className="px-4 py-3.5 text-right">Seats</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((ev) => {
                  const isConfirmed = myConfirmedIds.has(ev.id);
                  const canRsvp = ev.status === 'UPCOMING';
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-500">
                          {formatCategoryLabel(ev.activityCategory)} · {ev.activityTitle}
                        </div>
                        <div className="mt-0.5 font-semibold text-slate-900">{ev.title}</div>
                        <div className="mt-0.5 max-w-md text-xs text-slate-500 line-clamp-1">
                          {ev.description}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono-num text-xs text-slate-700 whitespace-nowrap">
                        <div>{ev.eventDate}</div>
                        <div className="text-slate-500">
                          {ev.startTime}–{ev.endTime}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-700">{ev.venue}</td>
                      <td className="px-4 py-4 text-right font-mono-num text-xs text-slate-700 whitespace-nowrap">
                        {ev.registeredCount || 0} / {ev.maxParticipants}
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold whitespace-nowrap">
                        <span className={STATUS_STYLE[ev.status] || 'text-slate-600'}>
                          {ev.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => onEditEvent(ev)}
                            aria-label={`Edit ${ev.title}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Update Event</span>
                          </button>
                        ) : isConfirmed ? (
                          <button
                            type="button"
                            onClick={() => onCancelEvent(ev.id)}
                            aria-label={`Cancel RSVP for ${ev.title}`}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Confirmed · Cancel
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canRsvp}
                            onClick={() => handleRsvpClick(ev.id)}
                            aria-label={`RSVP for ${ev.title}`}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                              canRsvp
                                ? 'bg-blue-700 text-white hover:bg-blue-800'
                                : 'cursor-not-allowed bg-slate-100 text-slate-400'
                            }`}
                          >
                            {!canRsvp ? 'Closed' : currentUser ? 'RSVP to Event' : 'Log In to RSVP'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
