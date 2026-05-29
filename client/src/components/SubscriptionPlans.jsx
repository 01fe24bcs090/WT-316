// ============================================================
// SubscriptionPlans.jsx — Plan Cards & Active Subscriptions
// ============================================================
// This is the MAIN component of the app. It handles:
//
// 1. Displaying 3 plan cards (Mini, Family, Ultra) with:
//    - Distinct accent colors & glassmorphism
//    - Feature lists, pricing, subscribe buttons
//    - "BEST VALUE" badge on Ultra
//
// 2. Active Subscriptions section:
//    - Fetches user's subscriptions from API
//    - Shows active (green) and expired (red) statuses
//    - Renew button for expired subscriptions
//    - Dynamic watchlist count per subscription
//
// API Endpoints:
//    - POST /api/subscribe       — subscribe to a plan
//    - GET  /api/subscriptions/:userId — fetch user subs
//    - PUT  /api/subscription/renew   — renew expired sub
// ============================================================

import { useState, useEffect } from 'react';
import axios from 'axios';
import './SubscriptionPlans.css';

// ── Plan Data (static, not from API) ──
const PLANS = [
  {
    name: 'Mini',
    price: 499,
    accent: 'blue',
    resolution: '480p',
    devices: 1,
    watchlistSlots: 5,
    features: [
      'SD Streaming (480p)',
      '1 Device at a time',
      '5 Watchlist Slots',
      'Mobile-only access',
      'Ad-supported content',
    ],
  },
  {
    name: 'Family',
    price: 899,
    accent: 'purple',
    resolution: '1080p',
    devices: 3,
    watchlistSlots: 15,
    features: [
      'Full HD Streaming (1080p)',
      '3 Devices simultaneously',
      '15 Watchlist Slots',
      'All device types',
      'Ad-free experience',
      'Download for offline',
    ],
  },
  {
    name: 'Ultra',
    price: 1499,
    accent: 'gold',
    resolution: '4K',
    devices: 5,
    watchlistSlots: 30,
    badge: 'BEST VALUE',
    features: [
      '4K Ultra HD + HDR',
      '5 Devices simultaneously',
      '30 Watchlist Slots',
      'All device types',
      'Ad-free experience',
      'Download for offline',
      'Dolby Atmos audio',
      'Early access to new titles',
    ],
  },
];

function SubscriptionPlans({ currentUser }) {
  // ── State ──
  const [selectedPlan, setSelectedPlan] = useState(null);   // Currently selected plan name
  const [subscriptions, setSubscriptions] = useState([]);    // User's active subs
  const [loading, setLoading] = useState(false);             // Fetching subs
  const [subscribing, setSubscribing] = useState(false);     // Creating a subscription
  const [renewing, setRenewing] = useState(null);            // ID of sub being renewed
  const [toast, setToast] = useState(null);                  // { type, message }

  // ── Fetch subscriptions when currentUser changes ──
  useEffect(() => {
    if (currentUser?._id) {
      fetchSubscriptions();
    } else {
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

  // ── API: Fetch user's subscriptions ──
  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/subscriptions/${currentUser._id}`);
      setSubscriptions(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
      setToast({ type: 'error', message: 'Could not load subscriptions.' });
    } finally {
      setLoading(false);
    }
  };

  // ── API: Subscribe to a plan ──
  const handleSubscribe = async (planName) => {
    if (!currentUser) {
      setToast({ type: 'error', message: 'Please select a user first.' });
      return;
    }

    setSubscribing(true);
    try {
      await axios.post('/api/subscribe', {
        userId: currentUser._id,
        planName,
      });
      setToast({ type: 'success', message: `Subscribed to ${planName} plan! 🎉` });
      fetchSubscriptions(); // Refresh subscriptions list
    } catch (err) {
      const msg = err.response?.data?.message || 'Subscription failed.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubscribing(false);
    }
  };

  // ── API: Renew an expired subscription ──
  const handleRenew = async (subscriptionId) => {
    setRenewing(subscriptionId);
    try {
      await axios.put('/api/subscription/renew', { subscriptionId });
      setToast({ type: 'success', message: 'Subscription renewed! ✓' });
      fetchSubscriptions(); // Refresh after renewing
    } catch (err) {
      const msg = err.response?.data?.message || 'Renewal failed.';
      setToast({ type: 'error', message: msg });
    } finally {
      setRenewing(null);
    }
  };

  // ── Helper: Check if a subscription is expired ──
  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  // ── Helper: Format a date string ──
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="plans">
      {/* ── Page Header ── */}
      <div className="plans__header">
        <h2 className="plans__title">⚡ Subscription Plans</h2>
        <p className="plans__subtitle">
          Choose the perfect plan for your streaming experience.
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

      {/* ══════════════════════════════════════════
          PLAN CARDS GRID
          ══════════════════════════════════════════ */}
      <div className="plans__grid">
        {PLANS.map((plan, index) => {
          const isSelected = selectedPlan === plan.name;

          return (
            <div
              key={plan.name}
              className={`plan-card plan-card--${plan.accent} ${
                isSelected ? 'plan-card--selected' : ''
              }`}
              onClick={() => setSelectedPlan(plan.name)}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* "BEST VALUE" Badge (Ultra only) */}
              {plan.badge && (
                <div className="plan-card__badge">{plan.badge}</div>
              )}

              {/* Plan Name */}
              <h3 className="plan-card__name">{plan.name}</h3>

              {/* Price */}
              <div className="plan-card__price">
                <span className="plan-card__currency">₹</span>
                <span className="plan-card__amount">{plan.price}</span>
                <span className="plan-card__period">/mo</span>
              </div>

              {/* Quick stats */}
              <div className="plan-card__stats">
                <span className="plan-card__stat">{plan.resolution}</span>
                <span className="plan-card__stat-divider">•</span>
                <span className="plan-card__stat">{plan.devices} Device{plan.devices > 1 ? 's' : ''}</span>
                <span className="plan-card__stat-divider">•</span>
                <span className="plan-card__stat">{plan.watchlistSlots} Slots</span>
              </div>

              {/* Divider */}
              <div className="plan-card__divider" />

              {/* Features List */}
              <ul className="plan-card__features">
                {plan.features.map((feature, i) => (
                  <li key={i} className="plan-card__feature">
                    <span className="plan-card__check">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Subscribe Button */}
              <button
                className={`btn plan-card__btn plan-card__btn--${plan.accent}`}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card click
                  handleSubscribe(plan.name);
                }}
                disabled={subscribing}
              >
                {subscribing && selectedPlan === plan.name ? (
                  <>
                    <span className="spinner" />
                    Subscribing...
                  </>
                ) : (
                  <>Subscribe to {plan.name}</>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════
          ACTIVE SUBSCRIPTIONS SECTION
          ══════════════════════════════════════════ */}
      {currentUser && (
        <div className="plans__subscriptions">
          <h3 className="plans__section-title">
            🍿 Your Subscriptions
            <span className="plans__section-count">{subscriptions.length}</span>
          </h3>

          {loading ? (
            <div className="plans__loading">
              <span className="spinner spinner--lg" />
              <p>Loading your subscriptions...</p>
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="plans__empty">
              <p>No active subscriptions yet. Pick a plan above to get started!</p>
            </div>
          ) : (
            <div className="subs-grid">
              {subscriptions.map((sub) => {
                const expired = isExpired(sub.expiryDate);
                const isRenewing = renewing === sub._id;

                return (
                  <div
                    key={sub._id}
                    className={`sub-card ${expired ? 'sub-card--expired' : 'sub-card--active'}`}
                  >
                    {/* Status Badge */}
                    <div className={`sub-card__status ${expired ? 'sub-card__status--expired' : 'sub-card__status--active'}`}>
                      <span className="sub-card__status-dot" />
                      {expired ? 'Expired' : 'Active'}
                    </div>

                    {/* Plan Name */}
                    <h4 className="sub-card__plan">{sub.planName || sub.plan}</h4>

                    {/* Date Range */}
                    <div className="sub-card__dates">
                      <div className="sub-card__date">
                        <span className="sub-card__date-label">Started</span>
                        <span className="sub-card__date-value">
                          {formatDate(sub.startDate || sub.createdAt)}
                        </span>
                      </div>
                      <div className="sub-card__date">
                        <span className="sub-card__date-label">Expires</span>
                        <span className="sub-card__date-value">
                          {formatDate(sub.expiryDate)}
                        </span>
                      </div>
                    </div>

                    {/* Watchlist Count (if available) */}
                    {sub.watchlistCount !== undefined && (
                      <div className="sub-card__watchlist">
                        🎬 {sub.watchlistCount} movies in watchlist
                      </div>
                    )}

                    {/* Renew Button (expired only) */}
                    {expired && (
                      <button
                        className="btn btn--renew"
                        onClick={() => handleRenew(sub._id)}
                        disabled={isRenewing}
                      >
                        {isRenewing ? (
                          <>
                            <span className="spinner" />
                            Renewing...
                          </>
                        ) : (
                          '🔄 Renew Subscription'
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SubscriptionPlans;
