import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import OverviewView from './components/OverviewView.jsx';
import ActivitiesView from './components/ActivitiesView.jsx';
import EventsView from './components/EventsView.jsx';
import ParticipationView from './components/ParticipationView.jsx';
import NotificationsView from './components/NotificationsView.jsx';
import AuthModal from './components/AuthModal.jsx';
import { ActivityModal, EventModal } from './components/Modals.jsx';
import { countNewActivities } from './utils/activityLogic.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('discover');
  // Keep Bearer session token strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activitySearchQuery, setActivitySearchQuery] = useState('');

  const [activityModal, setActivityModal] = useState({ open: false, item: null });
  const [eventModal, setEventModal] = useState({ open: false, item: null });
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login', promptMessage: '' });

  const handleTopBarSearch = (value) => {
    setActivitySearchQuery(value);
    if (value.trim() && activeTab !== 'discover') {
      setActiveTab('discover');
    }
  };

  const loadBootstrap = useCallback(async (token) => {
    try {
      setError('');
      const payload = await api.getBootstrap(token);
      setData(payload);
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap(authToken);
  }, [authToken, loadBootstrap]);

  const openStudentAuth = (mode = 'login', promptMessage = '') => {
    setAuthModal({ open: true, mode, promptMessage });
  };

  const openAdminAuth = () => {
    setAuthModal({ open: true, mode: 'admin', promptMessage: '' });
  };

  const handleAuthenticated = async ({ token }) => {
    setAuthToken(token);
    await loadBootstrap(token);
  };

  const handleSignOut = async () => {
    setAuthToken(null);
    await loadBootstrap(null);
  };

  const handleRegisterActivity = async (activityId) => {
    if (!authToken || !data?.currentUser) {
      openStudentAuth('login', 'Please log in or sign up as a student to register for activities.');
      return;
    }
    try {
      setError('');
      await api.registerActivity(activityId, authToken);
      await loadBootstrap(authToken);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleWithdrawActivity = async (activityId) => {
    if (!authToken || !data?.currentUser) return;
    try {
      setError('');
      await api.withdrawActivity(data.currentUser.id, activityId, authToken);
      await loadBootstrap(authToken);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegisterEvent = async (eventId) => {
    if (!authToken || !data?.currentUser) {
      openStudentAuth('login', 'Please log in or sign up as a student before registering for an event.');
      return;
    }
    try {
      setError('');
      await api.registerEvent(eventId, authToken);
      await loadBootstrap(authToken);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelEvent = async (eventId) => {
    if (!authToken || !data?.currentUser) return;
    try {
      setError('');
      await api.cancelEventRegistration(data.currentUser.id, eventId, authToken);
      await loadBootstrap(authToken);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveActivity = async (formPayload) => {
    if (activityModal.item) {
      await api.updateActivity(activityModal.item.id, formPayload, authToken);
    } else {
      await api.createActivity(formPayload, authToken);
    }
    await loadBootstrap(authToken);
  };

  const handleSaveEvent = async (formPayload) => {
    if (eventModal.item) {
      await api.updateEvent(eventModal.item.id, formPayload, authToken);
    } else {
      await api.createEvent(formPayload, authToken);
    }
    await loadBootstrap(authToken);
  };

  const handleSaveParticipation = async (payload) => {
    await api.upsertParticipation(payload, authToken);
    await loadBootstrap(authToken);
  };

  const handleMarkNotificationRead = async (id) => {
    if (!authToken) return;
    await api.markNotificationRead(id, authToken);
    await loadBootstrap(authToken);
  };

  const handleMarkAllRead = async () => {
    if (!authToken) return;
    await api.markAllNotificationsRead(authToken);
    await loadBootstrap(authToken);
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <div className="hidden w-64 border-r border-slate-200 bg-white lg:block" />
        <div className="flex-1 p-8 space-y-6">
          <div className="h-10 w-64 rounded-lg bg-slate-200" />
          <div className="h-56 w-full rounded-xl bg-slate-200" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-slate-200" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="font-display text-lg font-semibold text-slate-900">
            Backend Connection Error
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => loadBootstrap(authToken)}
            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = (data?.notifications || []).filter((n) => !n.read).length;
  const newActivityCount = countNewActivities(data?.activities || []);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={data.currentUser}
        newActivityCount={newActivityCount}
        unreadCount={unreadCount}
        onOpenStudentAuth={(mode) => openStudentAuth(mode)}
        onOpenAdminAuth={openAdminAuth}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          currentUser={data.currentUser}
          searchQuery={activitySearchQuery}
          onSearchChange={handleTopBarSearch}
          alertCount={unreadCount + newActivityCount}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewActivity={() => setActivityModal({ open: true, item: null })}
          onOpenNewEvent={() => setEventModal({ open: true, item: null })}
          onQuickNavigateSchedule={() => setActiveTab('schedule')}
          onQuickNavigateAlerts={() => setActiveTab('notifications')}
          onOpenStudentLogin={() => openStudentAuth('login')}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {activeTab === 'discover' && (
            <div className="space-y-8">
              <OverviewView
                currentUser={data.currentUser}
                activities={data.activities}
                events={data.events}
                activityRegistrations={data.activityRegistrations}
                eventRegistrations={data.eventRegistrations}
                participationRecords={data.participationRecords}
                notifications={data.notifications}
              />

              <ActivitiesView
                currentUser={data.currentUser}
                activities={data.activities}
                activityRegistrations={data.activityRegistrations}
                searchQuery={activitySearchQuery}
                onSearchChange={setActivitySearchQuery}
                onRegisterActivity={handleRegisterActivity}
                onWithdrawActivity={handleWithdrawActivity}
                onEditActivity={(item) => setActivityModal({ open: true, item })}
                onCreateActivity={() => setActivityModal({ open: true, item: null })}
                onRequireAuth={(msg) => openStudentAuth('login', msg)}
              />
            </div>
          )}

          {activeTab === 'schedule' && (
            <EventsView
              currentUser={data.currentUser}
              events={data.events}
              eventRegistrations={data.eventRegistrations}
              onRegisterEvent={handleRegisterEvent}
              onCancelEvent={handleCancelEvent}
              onEditEvent={(item) => setEventModal({ open: true, item })}
              onCreateEvent={() => setEventModal({ open: true, item: null })}
              onRequireAuth={(msg) => openStudentAuth('login', msg)}
            />
          )}

          {activeTab === 'participation' && (
            <ParticipationView
              currentUser={data.currentUser}
              students={data.students || []}
              events={data.events}
              eventRegistrations={data.eventRegistrations}
              participationRecords={data.participationRecords}
              onSaveParticipation={handleSaveParticipation}
              onOpenStudentAuth={(mode) => openStudentAuth(mode)}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              currentUser={data.currentUser}
              activities={data.activities}
              notifications={data.notifications}
              onMarkRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllRead}
              onOpenStudentAuth={(mode) => openStudentAuth(mode)}
              onOpenDiscover={() => setActiveTab('discover')}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        promptMessage={authModal.promptMessage}
        onClose={() => setAuthModal({ open: false, mode: 'login', promptMessage: '' })}
        onAuthenticated={handleAuthenticated}
      />

      <ActivityModal
        isOpen={activityModal.open}
        initialData={activityModal.item}
        onClose={() => setActivityModal({ open: false, item: null })}
        onSubmit={handleSaveActivity}
      />

      <EventModal
        isOpen={eventModal.open}
        activities={data.activities}
        initialData={eventModal.item}
        onClose={() => setEventModal({ open: false, item: null })}
        onSubmit={handleSaveEvent}
      />
    </div>
  );
}
