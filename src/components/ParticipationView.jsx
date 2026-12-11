import { useEffect, useState } from 'react';
import { CheckCircle2, LogIn, UserPlus } from 'lucide-react';

const ATTENDANCE_STYLE = {
  PRESENT: 'text-emerald-700',
  ABSENT: 'text-red-700',
  EXCUSED: 'text-amber-700',
  PENDING: 'text-slate-600',
};

export default function ParticipationView({
  currentUser,
  students,
  events,
  eventRegistrations,
  participationRecords,
  onSaveParticipation,
  onOpenStudentAuth,
}) {
  const isAdmin = currentUser?.role === 'ADMIN';
  const [selectedEventId, setSelectedEventId] = useState(() => events[0]?.id || '');
  const [drafts, setDrafts] = useState({});
  const [savedNotice, setSavedNotice] = useState('');

  const activeEventId = Number(selectedEventId || events[0]?.id || 0);
  const selectedEvent = events.find((e) => e.id === activeEventId);

  useEffect(() => {
    if (!activeEventId || !isAdmin) return;
    const nextDrafts = {};
    students.forEach((student) => {
      const existing = participationRecords.find(
        (p) => p.studentId === student.id && p.eventId === activeEventId
      );
      nextDrafts[student.id] = {
        attendanceStatus: existing?.attendanceStatus || 'PENDING',
        hoursEarned: existing ? String(existing.hoursEarned) : '0',
        remarks: existing?.remarks || '',
      };
    });
    setDrafts(nextDrafts);
  }, [activeEventId, participationRecords, students, isAdmin]);

  if (!currentUser) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Student Sign In Required
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Log in with your existing KL University student account or create a new student account to register for events and track verified participation hours.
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

  if (!isAdmin) {
    const myRecords = participationRecords.filter((p) => p.studentId === currentUser.id);
    const totalHours = myRecords.reduce((acc, r) => acc + Number(r.hoursEarned || 0), 0);
    const presentSessions = myRecords.filter((r) => r.attendanceStatus === 'PRESENT').length;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Hours Credited</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900">
              {totalHours.toFixed(2)} hrs
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Sessions Attended</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900">
              {presentSessions}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Logged Records</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900">
              {myRecords.length}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Personal Participation Ledger
            </h2>
          </div>
          {myRecords.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No participation entries recorded yet. RSVP for an upcoming event to begin tracking.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Attendance</th>
                    <th className="px-4 py-3.5 text-right">Hours</th>
                    <th className="px-6 py-3.5">Coordinator Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {myRecords.map((rec) => {
                    const ev = events.find((e) => e.id === rec.eventId);
                    return (
                      <tr key={rec.id}>
                        <td className="px-6 py-4">
                          <div className="text-xs text-slate-500">{ev?.activityTitle || 'Activity'}</div>
                          <div className="font-semibold text-slate-900">{ev?.title || `Event #${rec.eventId}`}</div>
                        </td>
                        <td className="px-4 py-4 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                          {ev?.eventDate || '—'}
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold whitespace-nowrap">
                          <span className={ATTENDANCE_STYLE[rec.attendanceStatus] || 'text-slate-600'}>
                            {rec.attendanceStatus}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right font-mono-num text-xs font-semibold text-slate-900 whitespace-nowrap">
                          {Number(rec.hoursEarned || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {rec.remarks || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  const registeredStudentIds = new Set(
    eventRegistrations
      .filter((r) => r.eventId === activeEventId && r.registrationStatus === 'CONFIRMED')
      .map((r) => r.studentId)
  );

  const handleSaveStudent = async (student) => {
    const draft = drafts[student.id];
    if (!draft) return;
    await onSaveParticipation({
      studentId: student.id,
      eventId: activeEventId,
      attendanceStatus: draft.attendanceStatus,
      hoursEarned: Number(draft.hoursEarned || 0),
      remarks: draft.remarks,
    });
    setSavedNotice(`Saved attendance for ${student.fullName}.`);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 max-w-xl">
          <label
            htmlFor="participation-event-select"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Select Event Roster
          </label>
          <select
            id="participation-event-select"
            value={activeEventId}
            onChange={(e) => setSelectedEventId(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.eventDate} · {ev.title} ({ev.activityTitle})
              </option>
            ))}
          </select>
        </div>

        {selectedEvent && (
          <div className="text-xs text-slate-500">
            <span>{selectedEvent.venue}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono-num">{selectedEvent.startTime}–{selectedEvent.endTime}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-slate-700">{selectedEvent.status}</span>
          </div>
        )}
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="space-y-3 md:hidden">
        {students.map((student) => {
          const draft = drafts[student.id] || {
            attendanceStatus: 'PENDING',
            hoursEarned: '0',
            remarks: '',
          };
          const hasRsvp = registeredStudentIds.has(student.id);
          return (
            <div key={student.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{student.fullName}</div>
                  <div className="text-xs text-slate-500">
                    {student.studentCode} · {student.department}
                  </div>
                </div>
                <span className={`text-xs font-semibold ${hasRsvp ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {hasRsvp ? 'Confirmed' : 'Walk-in'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`m-att-${student.id}`} className="block text-xs font-medium text-slate-600 mb-1">
                    Attendance
                  </label>
                  <select
                    id={`m-att-${student.id}`}
                    value={draft.attendanceStatus}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [student.id]: { ...draft, attendanceStatus: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PRESENT">PRESENT</option>
                    <option value="EXCUSED">EXCUSED</option>
                    <option value="ABSENT">ABSENT</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`m-hrs-${student.id}`} className="block text-xs font-medium text-slate-600 mb-1">
                    Hours
                  </label>
                  <input
                    id={`m-hrs-${student.id}`}
                    type="number"
                    step="0.25"
                    min="0"
                    max="24"
                    value={draft.hoursEarned}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [student.id]: { ...draft, hoursEarned: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono-num text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`m-rem-${student.id}`} className="block text-xs font-medium text-slate-600 mb-1">
                  Remarks
                </label>
                <input
                  id={`m-rem-${student.id}`}
                  type="text"
                  value={draft.remarks}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [student.id]: { ...draft, remarks: e.target.value },
                    }))
                  }
                  placeholder="Session notes..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => handleSaveStudent(student)}
                className="w-full rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Save Record for {student.fullName}
              </button>
            </div>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-6 py-3.5">Student</th>
                <th className="px-4 py-3.5">RSVP</th>
                <th className="px-4 py-3.5">Attendance</th>
                <th className="px-4 py-3.5">Hours</th>
                <th className="px-4 py-3.5">Remarks</th>
                <th className="px-6 py-3.5 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {students.map((student) => {
                const draft = drafts[student.id] || {
                  attendanceStatus: 'PENDING',
                  hoursEarned: '0',
                  remarks: '',
                };
                const hasRsvp = registeredStudentIds.has(student.id);
                return (
                  <tr key={student.id}>
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{student.fullName}</div>
                      <div className="text-xs text-slate-500">
                        {student.studentCode} · {student.department}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap">
                      <span className={hasRsvp ? 'text-emerald-700' : 'text-slate-400'}>
                        {hasRsvp ? 'Confirmed' : 'Walk-in'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <label htmlFor={`att-${student.id}`} className="sr-only">
                        Attendance status for {student.fullName}
                      </label>
                      <select
                        id={`att-${student.id}`}
                        value={draft.attendanceStatus}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [student.id]: { ...draft, attendanceStatus: e.target.value },
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PRESENT">PRESENT</option>
                        <option value="EXCUSED">EXCUSED</option>
                        <option value="ABSENT">ABSENT</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <label htmlFor={`hrs-${student.id}`} className="sr-only">
                        Hours earned for {student.fullName}
                      </label>
                      <input
                        id={`hrs-${student.id}`}
                        type="number"
                        step="0.25"
                        min="0"
                        max="24"
                        value={draft.hoursEarned}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [student.id]: { ...draft, hoursEarned: e.target.value },
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono-num text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <label htmlFor={`rem-${student.id}`} className="sr-only">
                        Remarks for {student.fullName}
                      </label>
                      <input
                        id={`rem-${student.id}`}
                        type="text"
                        value={draft.remarks}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [student.id]: { ...draft, remarks: e.target.value },
                          }))
                        }
                        placeholder="Session notes..."
                        className="w-full min-w-56 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSaveStudent(student)}
                        aria-label={`Record participation for ${student.fullName}`}
                        className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
