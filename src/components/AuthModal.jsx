import { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, LogIn, Eye, EyeOff, X } from 'lucide-react';
import { api } from '../api/client.js';
import { validateStudentLoginForm, validateStudentSignupForm } from '../utils/activityLogic.js';

const DEPARTMENTS = [
  'CSE · KL University',
  'AI & DS · KL University',
  'ECE · KL University',
  'Mechanical · KL University',
  'Civil · KL University',
  'BBA · KL University',
];

function PasswordInput({ id, value, onChange, placeholder, show, onToggleShow, label }) {
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
      />
      <button
        type="button"
        onClick={onToggleShow}
        aria-label={show ? `Hide ${label}` : `Show ${label}`}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function AuthModal({ isOpen, initialMode = 'login', promptMessage = '', onClose, onAuthenticated }) {
  const [mode, setMode] = useState(initialMode);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    fullName: '',
    studentCode: '',
    email: '',
    department: DEPARTMENTS[0],
    password: '',
    confirmPassword: '',
  });
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminConfirmPasscode, setAdminConfirmPasscode] = useState('');
  const [adminStatus, setAdminStatus] = useState(null);
  const [needsActivation, setNeedsActivation] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [showAdminConfirm, setShowAdminConfirm] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setErrors({});
    setNeedsActivation(false);
    setAdminPasscode('');
    setAdminConfirmPasscode('');
    setShowLoginPass(false);
    setShowSignupPass(false);
    setShowSignupConfirm(false);
    setShowAdminPass(false);
    setShowAdminConfirm(false);
    if (initialMode === 'admin') {
      api.getAdminStatus().then(setAdminStatus).catch(() => setAdminStatus(null));
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (isOpen && mode === 'admin' && !adminStatus) {
      api.getAdminStatus().then(setAdminStatus).catch(() => setAdminStatus(null));
    }
  }, [isOpen, mode, adminStatus]);

  if (!isOpen) return null;

  const isAdminFirstClaim = Boolean(adminStatus && !adminStatus.envConfigured && !adminStatus.claimed);

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    const validation = validateStudentLoginForm(loginForm);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const result = await api.login(loginForm);
      onAuthenticated(result);
      onClose();
    } catch (err) {
      if (err.needsActivation) {
        setNeedsActivation(true);
      }
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivateStudent = async () => {
    const validation = validateStudentLoginForm(loginForm);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const result = await api.activateStudent(loginForm);
      onAuthenticated(result);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStudentSignup = async (e) => {
    e.preventDefault();
    const validation = validateStudentSignupForm(signupForm);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const { confirmPassword: _unused, ...payload } = signupForm;
      const result = await api.signup(payload);
      onAuthenticated(result);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (adminPasscode.length < 6) {
      setErrors({ passcode: 'Admin passcode must be at least 6 characters.' });
      return;
    }
    if (isAdminFirstClaim && adminPasscode !== adminConfirmPasscode) {
      setErrors({ confirmPasscode: 'Passcodes do not match.' });
      return;
    }
    setSubmitting(true);
    try {
      const result = isAdminFirstClaim
        ? await api.adminClaim(adminPasscode)
        : await api.adminLogin(adminPasscode);
      onAuthenticated(result);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {mode === 'admin' ? (
              <ShieldCheck className="h-5 w-5 text-blue-700" />
            ) : mode === 'signup' ? (
              <UserPlus className="h-5 w-5 text-blue-700" />
            ) : (
              <LogIn className="h-5 w-5 text-blue-700" />
            )}
            <h2 id="auth-modal-title" className="font-display text-lg font-semibold text-slate-900">
              {mode === 'admin'
                ? isAdminFirstClaim
                  ? 'Configure Single Admin Access'
                  : 'Admin Sign In'
                : mode === 'signup'
                ? 'New Student Sign Up'
                : 'Student Login'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {promptMessage && mode !== 'admin' && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-blue-900">
              {promptMessage}
            </div>
          )}

          {mode !== 'admin' && (
            <div
              role="tablist"
              aria-label="Student authentication mode"
              className="grid grid-cols-2 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setErrors({});
                  setNeedsActivation(false);
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Existing Student Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setErrors({});
                  setNeedsActivation(false);
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                New Student Sign Up
              </button>
            </div>
          )}

          {errors.submit && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {errors.submit}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  University Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="student@kluniversity.in"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <PasswordInput
                  id="login-password"
                  label="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  show={showLoginPass}
                  onToggleShow={() => setShowLoginPass((v) => !v)}
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>

              {needsActivation && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2">
                  <p className="text-xs text-amber-900">
                    This KL University student directory record has not set a password yet. Click below to set this password and activate your account.
                  </p>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleActivateStudent}
                    className="w-full rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                  >
                    Activate & Set Password
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Log In as Student'}
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleStudentSignup} className="space-y-3.5">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  value={signupForm.fullName}
                  onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })}
                  placeholder="e.g. Aarav Krishna"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-code" className="block text-xs font-semibold text-slate-700 mb-1">
                    Student ID
                  </label>
                  <input
                    id="signup-code"
                    type="text"
                    value={signupForm.studentCode}
                    onChange={(e) => setSignupForm({ ...signupForm, studentCode: e.target.value })}
                    placeholder="2400030210"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {errors.studentCode && <p className="mt-1 text-xs text-red-600">{errors.studentCode}</p>}
                </div>

                <div>
                  <label htmlFor="signup-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    id="signup-dept"
                    value={signupForm.department}
                    onChange={(e) => setSignupForm({ ...signupForm, department: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {errors.department && <p className="mt-1 text-xs text-red-600">{errors.department}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  University Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  placeholder="aarav@kluniversity.in"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Create Password
                </label>
                <PasswordInput
                  id="signup-password"
                  label="create password"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  show={showSignupPass}
                  onToggleShow={() => setShowSignupPass((v) => !v)}
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="signup-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Re-enter Password
                </label>
                <PasswordInput
                  id="signup-confirm-password"
                  label="re-entered password"
                  value={signupForm.confirmPassword}
                  onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                  placeholder="Re-enter your password"
                  show={showSignupConfirm}
                  onToggleShow={() => setShowSignupConfirm((v) => !v)}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
                )}
              </div>

              <p className="text-xs text-slate-500">
                New registrations create a Student account. Only one Admin account exists for CampusPulse.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Student Account'}
              </button>
            </form>
          )}

          {mode === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs">
                <p className="font-semibold text-slate-900">
                  {adminStatus?.adminName || 'Dr. Srinivas Rao'} (Single CampusPulse Admin)
                </p>
                <p className="mt-0.5 text-slate-500">
                  {adminStatus?.adminEmail || 'admin@kluniversity.in'}
                </p>
              </div>

              {isAdminFirstClaim && (
                <p className="text-xs text-slate-600">
                  No Admin passcode has been set yet. Set the single Admin passcode below to protect activity scheduling and attendance records.
                </p>
              )}

              <div>
                <label htmlFor="admin-passcode" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isAdminFirstClaim ? 'Create Admin Passcode' : 'Admin Passcode'}
                </label>
                <PasswordInput
                  id="admin-passcode"
                  label="admin passcode"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Minimum 6 characters"
                  show={showAdminPass}
                  onToggleShow={() => setShowAdminPass((v) => !v)}
                />
                {errors.passcode && <p className="mt-1 text-xs text-red-600">{errors.passcode}</p>}
              </div>

              {isAdminFirstClaim && (
                <div>
                  <label htmlFor="admin-passcode-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
                    Re-enter Admin Passcode
                  </label>
                  <PasswordInput
                    id="admin-passcode-confirm"
                    label="confirmed admin passcode"
                    value={adminConfirmPasscode}
                    onChange={(e) => setAdminConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    show={showAdminConfirm}
                    onToggleShow={() => setShowAdminConfirm((v) => !v)}
                  />
                  {errors.confirmPasscode && (
                    <p className="mt-1 text-xs text-red-600">{errors.confirmPasscode}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting
                  ? 'Verifying...'
                  : isAdminFirstClaim
                  ? 'Save Admin Passcode & Enter Console'
                  : 'Enter Admin Console'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
