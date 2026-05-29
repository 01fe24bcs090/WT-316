// ============================================================
// Navbar.jsx — Glassmorphism Navigation Bar
// ============================================================
// Features:
//   • Sticky top positioning with backdrop blur
//   • Prime Video gradient logo
//   • Tab buttons with glowing active indicator
//   • Displays current user name when logged in
// ============================================================

import './Navbar.css';

function Navbar({ activeTab, setActiveTab, currentUser }) {
  // ── Tab definitions ──
  const tabs = [
    { id: 'plans', label: 'Plans', icon: '⚡' },
    { id: 'watchlist', label: 'My Watchlist', icon: '🎬' },
    { id: 'setup', label: 'Setup', icon: '👤' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        {/* ── Logo / Brand ── */}
        <div className="navbar__brand">
          <span className="navbar__logo-icon">▶</span>
          <h1 className="navbar__logo-text">
            prime <span className="navbar__logo-accent">video</span>
          </h1>
        </div>

        {/* ── Tab Navigation ── */}
        <div className="navbar__tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`navbar__tab ${activeTab === tab.id ? 'navbar__tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="navbar__tab-icon">{tab.icon}</span>
              <span className="navbar__tab-label">{tab.label}</span>

              {/* Glowing underline indicator for active tab */}
              {activeTab === tab.id && (
                <span className="navbar__tab-indicator" />
              )}
            </button>
          ))}
        </div>

        {/* ── Current User Badge ── */}
        <div className="navbar__user">
          {currentUser ? (
            <div className="navbar__user-badge">
              <span className="navbar__user-avatar">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
              <span className="navbar__user-name">{currentUser.name}</span>
            </div>
          ) : (
            <span className="navbar__user-guest">No User</span>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
