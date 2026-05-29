// ============================================================
// UserSetup.jsx — User Creation & Selection
// ============================================================
// Features:
//   • Form to create a new user (name, email, password)
//   • Fetches & lists all existing users on mount
//   • Allows selecting a user as the "current user"
//   • Toast-like success/error notifications
// API:
//   • POST /api/users — create user
//   • GET  /api/users — list all users
// ============================================================

import { useState, useEffect } from 'react';
import axios from 'axios';
import './UserSetup.css';

function UserSetup({ currentUser, setCurrentUser }) {
  // ── State ──
  const [users, setUsers] = useState([]);             // All users from API
  const [loading, setLoading] = useState(false);       // Loading state for fetching
  const [submitting, setSubmitting] = useState(false); // Loading state for creating

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Notification toast
  const [toast, setToast] = useState(null); // { type: 'success'|'error', message: string }

  // ── Fetch all users on component mount ──
  useEffect(() => {
    fetchUsers();
  }, []);

  // Auto-dismiss toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // ── API: Fetch all users ──
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setToast({ type: 'error', message: 'Failed to load users.' });
    } finally {
      setLoading(false);
    }
  };

  // ── API: Create a new user ──
  const handleCreateUser = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!name.trim() || !email.trim() || !password.trim()) {
      setToast({ type: 'error', message: 'All fields are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post('/api/users', {
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
      });

      setToast({ type: 'success', message: `User "${name}" created successfully! 🎉` });

      // Clear form fields
      setName('');
      setEmail('');
      setPassword('');

      // Refresh the user list
      fetchUsers();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create user.';
      setToast({ type: 'error', message: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Select a user as the current user ──
  const handleSelectUser = (user) => {
    setCurrentUser(user);
    setToast({ type: 'success', message: `Switched to "${user.name}" ✓` });
  };

  return (
    <div className="user-setup">
      {/* ── Page Header ── */}
      <div className="user-setup__header">
        <h2 className="user-setup__title">👤 User Setup</h2>
        <p className="user-setup__subtitle">
          Create a new account or select an existing user to get started.
        </p>
      </div>

      {/* ── Toast Notification ── */}
      {toast && (
        <div className={`toast toast--${toast.type}`}>
          <span className="toast__icon">
            {toast.type === 'success' ? '✓' : '✕'}
          </span>
          <span className="toast__message">{toast.message}</span>
        </div>
      )}

      <div className="user-setup__grid">
        {/* ── Create User Form ── */}
        <div className="user-setup__form-card">
          <h3 className="user-setup__card-title">Create New User</h3>

          <form className="user-setup__form" onSubmit={handleCreateUser}>
            {/* Name Input */}
            <div className="form-group">
              <label className="form-group__label" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                className="form-group__input"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            {/* Email Input */}
            <div className="form-group">
              <label className="form-group__label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="form-group__input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label className="form-group__label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-group__input"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn--primary user-setup__submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" />
                  Creating...
                </>
              ) : (
                'Create User'
              )}
            </button>
          </form>
        </div>

        {/* ── Existing Users List ── */}
        <div className="user-setup__users-card">
          <h3 className="user-setup__card-title">
            Existing Users
            <span className="user-setup__count">{users.length}</span>
          </h3>

          {loading ? (
            <div className="user-setup__loading">
              <span className="spinner spinner--lg" />
              <p>Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="user-setup__empty">
              <p>No users found. Create one to get started!</p>
            </div>
          ) : (
            <div className="user-setup__user-list">
              {users.map((user) => {
                const isSelected = currentUser?._id === user._id;
                return (
                  <div
                    key={user._id}
                    className={`user-card ${isSelected ? 'user-card--selected' : ''}`}
                  >
                    {/* User avatar */}
                    <div className="user-card__avatar">
                      {user.name.charAt(0).toUpperCase()}
                    </div>

                    {/* User info */}
                    <div className="user-card__info">
                      <p className="user-card__name">{user.name}</p>
                      <p className="user-card__email">{user.email}</p>
                    </div>

                    {/* Select / Selected button */}
                    {isSelected ? (
                      <span className="user-card__badge user-card__badge--active">
                        ✓ Active
                      </span>
                    ) : (
                      <button
                        className="btn btn--outline btn--sm"
                        onClick={() => handleSelectUser(user)}
                      >
                        Select
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserSetup;
