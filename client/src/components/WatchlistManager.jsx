// ============================================================
// WatchlistManager.jsx — Movie Watchlist Management
// ============================================================
// Features:
//   • Add movies with title + genre to a subscription's watchlist
//   • Dropdown to select which subscription to add to
//   • Color-coded genre badges
//   • Progress bar: used / total watchlist slots
//   • Total movie count with animated display
//   • Grid display of all watchlist movies
//   • Error handling for slot limit exceeded
//
// API Endpoints:
//   • POST /api/watchlist/add — add a movie
//   • GET  /api/watchlist/:userId — fetch user's watchlist
//   • GET  /api/subscriptions/:userId — fetch subs (for dropdown)
// ============================================================

import { useState, useEffect } from 'react';
import axios from 'axios';
import './WatchlistManager.css';

// ── Genre options with associated colors ──
const GENRES = [
  { value: 'Action', color: '#ef4444' },
  { value: 'Comedy', color: '#f59e0b' },
  { value: 'Drama', color: '#8b5cf6' },
  { value: 'Thriller', color: '#06b6d4' },
  { value: 'Sci-Fi', color: '#10b981' },
  { value: 'Horror', color: '#dc2626' },
  { value: 'Romance', color: '#ec4899' },
];

// ── Map of plan name to max watchlist slots ──
const PLAN_SLOTS = {
  Mini: 5,
  Family: 15,
  Ultra: 30,
};

function WatchlistManager({ currentUser }) {
  // ── State ──
  const [watchlist, setWatchlist] = useState([]);          // Movies array
  const [subscriptions, setSubscriptions] = useState([]);  // User's subscriptions
  const [loading, setLoading] = useState(false);           // Fetching
  const [submitting, setSubmitting] = useState(false);     // Adding a movie

  // Form fields
  const [movieTitle, setMovieTitle] = useState('');
  const [movieGenre, setMovieGenre] = useState('');
  const [selectedSubId, setSelectedSubId] = useState('');  // Which subscription

  // Notifications
  const [toast, setToast] = useState(null);

  // ── Fetch watchlist + subscriptions on user change ──
  useEffect(() => {
    if (currentUser?._id) {
      fetchWatchlist();
      fetchSubscriptions();
    } else {
      setWatchlist([]);
      setSubscriptions([]);
    }
  }, [currentUser]);

  // ── Auto-dismiss toast ──
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // ── API: Fetch user's watchlist ──
  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/watchlist/${currentUser._id}`);
      // Backend returns array of watchlist documents, each with a 'movies' array.
      // Flatten all movies into a single list for display.
      const watchlistDocs = res.data.data || [];
      const allMovies = watchlistDocs.flatMap((doc) =>
        (doc.movies || []).map((m) => ({ ...m, subscriptionId: doc.subscriptionId }))
      );
      setWatchlist(allMovies);
    } catch (err) {
      // 404 means no watchlist yet — that's fine, not an error
      if (err.response?.status !== 404) {
        console.error('Failed to fetch watchlist:', err);
        setToast({ type: 'error', message: 'Could not load watchlist.' });
      }
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  };

  // ── API: Fetch user's subscriptions (for the dropdown) ──
  const fetchSubscriptions = async () => {
    try {
      const res = await axios.get(`/api/subscriptions/${currentUser._id}`);
      const subs = res.data.data || [];
      setSubscriptions(subs);

      // Auto-select the first subscription if available
      if (subs.length > 0 && !selectedSubId) {
        setSelectedSubId(subs[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
    }
  };

  // ── API: Add a movie to watchlist ──
  const handleAddMovie = async (e) => {
    e.preventDefault();

    // Validation
    if (!movieTitle.trim()) {
      setToast({ type: 'error', message: 'Please enter a movie title.' });
      return;
    }
    if (!movieGenre) {
      setToast({ type: 'error', message: 'Please select a genre.' });
      return;
    }
    if (!selectedSubId) {
      setToast({ type: 'error', message: 'Please select a subscription.' });
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/watchlist/add', {
        userId: currentUser._id,
        subscriptionId: selectedSubId,
        movieTitle: movieTitle.trim(),
        movieGenre,
      });

      setToast({ type: 'success', message: `"${movieTitle}" added to watchlist! 🍿` });

      // Clear form & refresh list
      setMovieTitle('');
      setMovieGenre('');
      fetchWatchlist();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add movie.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Helper: Get genre color ──
  const getGenreColor = (genre) => {
    const found = GENRES.find((g) => g.value === genre);
    return found ? found.color : '#64748b';
  };

  // ── Helper: Format date ──
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // ── Calculate watchlist slot usage ──
  const selectedSub = subscriptions.find((s) => s._id === selectedSubId);
  const planName = selectedSub?.planName || selectedSub?.plan || '';
  const maxSlots = PLAN_SLOTS[planName] || 0;
  const usedSlots = watchlist.length;
  const progressPercent = maxSlots > 0 ? Math.min((usedSlots / maxSlots) * 100, 100) : 0;

  // Determine progress bar color based on usage
  const getProgressColor = () => {
    if (progressPercent >= 90) return 'var(--error)';
    if (progressPercent >= 70) return 'var(--warning)';
    return 'var(--success)';
  };

  return (
    <div className="watchlist">
      {/* ── Page Header ── */}
      <div className="watchlist__header">
        <h2 className="watchlist__title">🎬 My Watchlist</h2>
        <p className="watchlist__subtitle">
          Manage your movie watchlist across your subscriptions.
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

      {/* ── Guard: No user selected ── */}
      {!currentUser ? (
        <div className="watchlist__empty-state">
          <p>Please select a user in the Setup tab to manage your watchlist.</p>
        </div>
      ) : (
        <>
          {/* ══════════════════════════════════════════
              TOP SECTION: Add Movie + Stats
              ══════════════════════════════════════════ */}
          <div className="watchlist__top-grid">
            {/* ── Add Movie Form ── */}
            <div className="watchlist__form-card">
              <h3 className="watchlist__card-title">Add to Watchlist</h3>

              <form className="watchlist__form" onSubmit={handleAddMovie}>
                {/* Movie Title */}
                <div className="form-group">
                  <label className="form-group__label" htmlFor="movieTitle">
                    Movie Title
                  </label>
                  <input
                    id="movieTitle"
                    type="text"
                    className="form-group__input"
                    placeholder="e.g. Interstellar"
                    value={movieTitle}
                    onChange={(e) => setMovieTitle(e.target.value)}
                  />
                </div>

                {/* Genre Dropdown */}
                <div className="form-group">
                  <label className="form-group__label" htmlFor="movieGenre">
                    Genre
                  </label>
                  <select
                    id="movieGenre"
                    className="form-group__select"
                    value={movieGenre}
                    onChange={(e) => setMovieGenre(e.target.value)}
                  >
                    <option value="">Select a genre...</option>
                    {GENRES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.value}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subscription Dropdown */}
                <div className="form-group">
                  <label className="form-group__label" htmlFor="subSelect">
                    Add to Subscription
                  </label>
                  <select
                    id="subSelect"
                    className="form-group__select"
                    value={selectedSubId}
                    onChange={(e) => setSelectedSubId(e.target.value)}
                  >
                    <option value="">Select subscription...</option>
                    {subscriptions.map((sub) => (
                      <option key={sub._id} value={sub._id}>
                        {sub.planName || sub.plan} Plan
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn--primary watchlist__submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner" />
                      Adding...
                    </>
                  ) : (
                    '🎬 Add Movie'
                  )}
                </button>
              </form>
            </div>

            {/* ── Stats Card ── */}
            <div className="watchlist__stats-card">
              <h3 className="watchlist__card-title">Watchlist Stats</h3>

              {/* Animated total count */}
              <div className="watchlist__total">
                <span className="watchlist__total-number">{usedSlots}</span>
                <span className="watchlist__total-label">
                  Total Movies
                </span>
              </div>

              {/* Progress bar: used / max slots */}
              {maxSlots > 0 && (
                <div className="watchlist__progress-section">
                  <div className="watchlist__progress-header">
                    <span className="watchlist__progress-label">
                      Slot Usage
                    </span>
                    <span className="watchlist__progress-value">
                      {usedSlots} / {maxSlots}
                    </span>
                  </div>
                  <div className="watchlist__progress-bar">
                    <div
                      className="watchlist__progress-fill"
                      style={{
                        width: `${progressPercent}%`,
                        background: getProgressColor(),
                      }}
                    />
                  </div>
                  {progressPercent >= 90 && (
                    <p className="watchlist__progress-warning">
                      ⚠️ Almost at capacity!
                    </p>
                  )}
                </div>
              )}

              {/* Genre breakdown */}
              <div className="watchlist__genre-breakdown">
                <p className="watchlist__genre-title">By Genre</p>
                <div className="watchlist__genre-tags">
                  {GENRES.map((g) => {
                    const count = watchlist.filter(
                      (m) => m.movieGenre === g.value || m.genre === g.value
                    ).length;
                    if (count === 0) return null;
                    return (
                      <span
                        key={g.value}
                        className="watchlist__genre-tag"
                        style={{
                          background: `${g.color}18`,
                          color: g.color,
                          borderColor: `${g.color}30`,
                        }}
                      >
                        {g.value} ({count})
                      </span>
                    );
                  })}
                  {watchlist.length === 0 && (
                    <span className="watchlist__genre-tag watchlist__genre-tag--empty">
                      No movies yet
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              MOVIE GRID
              ══════════════════════════════════════════ */}
          <div className="watchlist__movies-section">
            <h3 className="watchlist__section-title">
              🍿 Your Movies
              <span className="watchlist__section-count">{watchlist.length}</span>
            </h3>

            {loading ? (
              <div className="watchlist__loading">
                <span className="spinner spinner--lg" />
                <p>Loading your watchlist...</p>
              </div>
            ) : watchlist.length === 0 ? (
              <div className="watchlist__empty">
                <p>Your watchlist is empty. Add your first movie above!</p>
              </div>
            ) : (
              <div className="movies-grid">
                {watchlist.map((movie, index) => (
                  <div
                    key={movie._id || index}
                    className="movie-card"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Genre color strip at top */}
                    <div
                      className="movie-card__strip"
                      style={{ background: getGenreColor(movie.movieGenre || movie.genre) }}
                    />

                    {/* Movie Title */}
                    <h4 className="movie-card__title">
                      {movie.movieTitle || movie.title}
                    </h4>

                    {/* Genre Badge */}
                    <span
                      className="movie-card__genre"
                      style={{
                        background: `${getGenreColor(movie.movieGenre || movie.genre)}18`,
                        color: getGenreColor(movie.movieGenre || movie.genre),
                        borderColor: `${getGenreColor(movie.movieGenre || movie.genre)}30`,
                      }}
                    >
                      {movie.movieGenre || movie.genre}
                    </span>

                    {/* Added Date */}
                    <p className="movie-card__date">
                      Added {formatDate(movie.addedDate || movie.createdAt || new Date())}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default WatchlistManager;
