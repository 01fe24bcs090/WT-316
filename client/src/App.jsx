// ============================================================
// App.jsx — Root Application Component
// ============================================================
// Manages:
//   • activeTab state (which view to render)
//   • currentUser state (the logged-in user object)
// Renders:
//   • <Navbar /> for tab navigation
//   • The active tab's component
// ============================================================

import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import SubscriptionPlans from './components/SubscriptionPlans.jsx';
import WatchlistManager from './components/WatchlistManager.jsx';
import UserSetup from './components/UserSetup.jsx';
import './App.css';

function App() {
  // ── State ──
  // Which tab is active: "plans" | "watchlist" | "setup"
  const [activeTab, setActiveTab] = useState('plans');

  // The currently selected user (set via UserSetup component)
  const [currentUser, setCurrentUser] = useState(null);

  // ── Render the active tab's component ──
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'plans':
        return (
          <SubscriptionPlans
            currentUser={currentUser}
          />
        );
      case 'watchlist':
        return (
          <WatchlistManager
            currentUser={currentUser}
          />
        );
      case 'setup':
        return (
          <UserSetup
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app">
      {/* ── Top Navigation Bar ── */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
      />

      {/* ── Main Content Area ── */}
      <main className="app__content">
        {/* Show a gentle reminder if no user is selected (except on setup tab) */}
        {!currentUser && activeTab !== 'setup' && (
          <div className="app__no-user-banner">
            <span className="app__no-user-icon">👤</span>
            <p>
              No user selected.{' '}
              <button
                className="app__setup-link"
                onClick={() => setActiveTab('setup')}
              >
                Go to Setup
              </button>{' '}
              to create or select a user.
            </p>
          </div>
        )}

        {/* The currently active page */}
        <div className="app__page" key={activeTab}>
          {renderActiveTab()}
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="app__footer">
        <p>🎬 Prime Video — Subscription &amp; Watchlist Management</p>
        <p className="app__footer-sub">Built with React + Vite</p>
      </footer>
    </div>
  );
}

export default App;
