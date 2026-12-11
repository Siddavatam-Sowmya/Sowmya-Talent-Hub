import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { validateActivityForm, validateEventForm } from '../utils/activityLogic.js';

export function ActivityModal({ isOpen, initialData, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    category: 'CLUB',
    coordinatorName: '',
    venue: '',
    meetingSchedule: '',
    maxCapacity: '30',
    description: '',
    status: 'ACTIVE',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialData) {
      setForm({
        title: initialData.title || '',
        category: initialData.category || 'CLUB',
        coordinatorName: initialData.coordinatorName || '',
        venue: initialData.venue || '',
        meetingSchedule: initialData.meetingSchedule || '',
        maxCapacity: String(initialData.maxCapacity || 30),
        description: initialData.description || '',
        status: initialData.status || 'ACTIVE',
      });
    } else {
      setForm({
        title: '',
        category: 'CLUB',
        coordinatorName: '',
        venue: '',
        meetingSchedule: '',
        maxCapacity: '30',
        description: '',
        status: 'ACTIVE',
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateActivityForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        maxCapacity: Number(form.maxCapacity),
      });
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="activity-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {initialData ? 'Edit Activity Schedule' : 'Create Extracurricular Activity'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errors.submit && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {errors.submit}
            </p>
          )}

          <div>
            <label htmlFor="act-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Activity Title
            </label>
            <input
              id="act-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="act-category" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="act-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="CLUB">Academic Clubs</option>
                <option value="TECH">Technology</option>
                <option value="SPORTS">Athletics</option>
                <option value="ARTS">Arts & Music</option>
                <option value="COMMUNITY">Community</option>
              </select>
            </div>

            <div>
              <label htmlFor="act-capacity" className="block text-xs font-semibold text-slate-700 mb-1">
                Max Capacity
              </label>
              <input
                id="act-capacity"
                type="number"
                min="1"
                value={form.maxCapacity}
                onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.maxCapacity && <p className="mt-1 text-xs text-red-600">{errors.maxCapacity}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="act-coordinator" className="block text-xs font-semibold text-slate-700 mb-1">
                Coordinator
              </label>
              <input
                id="act-coordinator"
                type="text"
                value={form.coordinatorName}
                onChange={(e) => setForm({ ...form, coordinatorName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.coordinatorName && <p className="mt-1 text-xs text-red-600">{errors.coordinatorName}</p>}
            </div>

            <div>
              <label htmlFor="act-venue" className="block text-xs font-semibold text-slate-700 mb-1">
                Venue
              </label>
              <input
                id="act-venue"
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.venue && <p className="mt-1 text-xs text-red-600">{errors.venue}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="act-schedule" className="block text-xs font-semibold text-slate-700 mb-1">
              Meeting Schedule
            </label>
            <input
              id="act-schedule"
              type="text"
              placeholder="e.g. Wednesdays · 17:00 – 19:00"
              value={form.meetingSchedule}
              onChange={(e) => setForm({ ...form, meetingSchedule: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.meetingSchedule && <p className="mt-1 text-xs text-red-600">{errors.meetingSchedule}</p>}
          </div>

          <div>
            <label htmlFor="act-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="act-desc"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Create Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EventModal({ isOpen, activities, initialData, onClose, onSubmit }) {
  const [form, setForm] = useState({
    activityId: '',
    title: '',
    eventDate: '',
    startTime: '16:00',
    endTime: '18:00',
    venue: '',
    maxParticipants: '40',
    description: '',
    status: 'UPCOMING',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialData) {
      setForm({
        activityId: String(initialData.activityId || activities[0]?.id || ''),
        title: initialData.title || '',
        eventDate: initialData.eventDate || '',
        startTime: initialData.startTime || '16:00',
        endTime: initialData.endTime || '18:00',
        venue: initialData.venue || '',
        maxParticipants: String(initialData.maxParticipants || 40),
        description: initialData.description || '',
        status: initialData.status || 'UPCOMING',
      });
    } else {
      setForm({
        activityId: String(activities[0]?.id || ''),
        title: '',
        eventDate: '2026-12-23',
        startTime: '16:00',
        endTime: '18:00',
        venue: '',
        maxParticipants: '40',
        description: '',
        status: 'UPCOMING',
      });
    }
  }, [isOpen, initialData, activities]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEventForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        activityId: Number(form.activityId),
        maxParticipants: Number(form.maxParticipants),
      });
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="event-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {initialData ? 'Update Event & Notify Students' : 'Schedule New Campus Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errors.submit && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {errors.submit}
            </p>
          )}

          <div>
            <label htmlFor="evt-activity" className="block text-xs font-semibold text-slate-700 mb-1">
              Parent Activity
            </label>
            <select
              id="evt-activity"
              value={form.activityId}
              onChange={(e) => setForm({ ...form, activityId: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            {errors.activityId && <p className="mt-1 text-xs text-red-600">{errors.activityId}</p>}
          </div>

          <div>
            <label htmlFor="evt-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Event Title
            </label>
            <input
              id="evt-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="evt-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Date
              </label>
              <input
                id="evt-date"
                type="date"
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.eventDate && <p className="mt-1 text-xs text-red-600">{errors.eventDate}</p>}
            </div>

            <div>
              <label htmlFor="evt-start" className="block text-xs font-semibold text-slate-700 mb-1">
                Start Time
              </label>
              <input
                id="evt-start"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="evt-end" className="block text-xs font-semibold text-slate-700 mb-1">
                End Time
              </label>
              <input
                id="evt-end"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.endTime && <p className="mt-1 text-xs text-red-600">{errors.endTime}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="evt-venue" className="block text-xs font-semibold text-slate-700 mb-1">
                Venue
              </label>
              <input
                id="evt-venue"
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.venue && <p className="mt-1 text-xs text-red-600">{errors.venue}</p>}
            </div>

            <div>
              <label htmlFor="evt-cap" className="block text-xs font-semibold text-slate-700 mb-1">
                Seat Limit
              </label>
              <input
                id="evt-cap"
                type="number"
                min="1"
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.maxParticipants && <p className="mt-1 text-xs text-red-600">{errors.maxParticipants}</p>}
            </div>
          </div>

          {initialData && (
            <div>
              <label htmlFor="evt-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Event Status
              </label>
              <select
                id="evt-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="UPCOMING">UPCOMING</option>
                <option value="ONGOING">ONGOING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="evt-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="evt-desc"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialData ? 'Save & Notify' : 'Schedule Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
