import {
  Compass,
  CalendarDays,
  Award,
  Bell,
  LogIn,
  UserPlus,
  LogOut,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'schedule', label: 'Schedule', icon: CalendarDays },
  { id: 'participation', label: 'My Participation', icon: Award },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  currentUser,
  newActivityCount,
  unreadCount,
  onOpenStudentAuth,
  onOpenAdminAuth,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) {
  const isAdmin = currentUser?.role === 'ADMIN';

  const handleSelectPerspective = (perspective) => {
    if (perspective === 'ADMIN') {
      if (!isAdmin) {
        onOpenAdminAuth();
      }
      return;
    }
    if (isAdmin) {
      onSignOut();
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <a
            href="#discover"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('discover');
              onCloseMobile();
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CampusPulse
          </a>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'discover' && newActivityCount > 0 && (
                  <span
                    aria-label={`${newActivityCount} new activity alerts`}
                    className="font-mono-num text-xs font-semibold text-amber-700"
                  >
                    {newActivityCount} new
                  </span>
                )}
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span
                    aria-label={`${unreadCount} unread notifications`}
                    className="font-mono-num text-xs font-semibold text-blue-700"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1.5">
              Preview Perspective
            </p>
            <div
              role="group"
              aria-label="Preview Perspective"
              className="grid grid-cols-2 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => handleSelectPerspective('STUDENT')}
                aria-pressed={!isAdmin}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  !isAdmin
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleSelectPerspective('ADMIN')}
                aria-pressed={isAdmin}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  isAdmin
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          {currentUser ? (
            <div className="space-y-2.5">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-slate-900">
                  {currentUser.fullName}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {currentUser.department}
                  {currentUser.studentCode ? ` · ${currentUser.studentCode}` : ' · Single Admin'}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div>
                <p className="font-display text-sm font-semibold text-slate-900">
                  Guest Visitor
                </p>
                <p className="text-xs text-slate-500">
                  Log in or sign up to register for clubs & events.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenStudentAuth('login');
                  onCloseMobile();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Student Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenStudentAuth('signup');
                  onCloseMobile();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>New Student Sign Up</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
