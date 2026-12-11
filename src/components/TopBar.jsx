import { Menu, Plus, LogIn, Search, CalendarDays, BellRing } from 'lucide-react';

const TAB_TITLES = {
  discover: 'Discover Activities',
  schedule: 'Events & Schedule',
  participation: 'My Participation',
  notifications: 'Alerts & Notifications',
};

export default function TopBar({
  activeTab,
  currentUser,
  searchQuery,
  onSearchChange,
  alertCount,
  onOpenMobileMenu,
  onOpenNewActivity,
  onOpenNewEvent,
  onQuickNavigateSchedule,
  onQuickNavigateAlerts,
  onOpenStudentLogin,
}) {
  const isAdmin = currentUser?.role === 'ADMIN';
  const title =
    isAdmin && activeTab === 'participation'
      ? 'Participation Roster'
      : TAB_TITLES[activeTab] || 'Discover Activities';

  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden text-slate-400 md:inline whitespace-nowrap">KL University</span>
          <span className="hidden text-slate-300 md:inline" aria-hidden="true">/</span>
          <h1 className="truncate font-display text-base font-semibold text-slate-900 sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {/* 1st: Activity Search Bar */}
        <div className="relative w-44 sm:w-56 md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <label htmlFor="topbar-activity-search" className="sr-only">
            Search activities
          </label>
          <input
            id="topbar-activity-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search activities..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={activeTab === 'schedule' ? onOpenNewEvent : onOpenNewActivity}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{activeTab === 'schedule' ? 'Schedule Event' : 'New Activity'}</span>
          </button>
        ) : currentUser ? (
          <>
            {/* 2nd: View Schedule */}
            <button
              type="button"
              onClick={onQuickNavigateSchedule}
              aria-current={activeTab === 'schedule' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'schedule'
                  ? 'bg-blue-800 text-white'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>View Schedule</span>
            </button>

            {/* 3rd: Alerts Tab */}
            <button
              type="button"
              onClick={onQuickNavigateAlerts}
              aria-current={activeTab === 'notifications' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'notifications'
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BellRing className={`h-3.5 w-3.5 ${alertCount > 0 ? 'text-amber-700' : 'text-slate-500'}`} />
              <span>Alerts</span>
              {alertCount > 0 && (
                <span className="font-mono-num text-amber-700">({alertCount})</span>
              )}
            </button>
          </>
        ) : (
          <>
            {/* 2nd: View Schedule for guests */}
            <button
              type="button"
              onClick={onQuickNavigateSchedule}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
              <span>View Schedule</span>
            </button>

            {/* 3rd: Student Login */}
            <button
              type="button"
              onClick={onOpenStudentLogin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Student Login</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
