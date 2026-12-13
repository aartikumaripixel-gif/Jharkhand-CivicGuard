import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';
import MyComplaints from './MyComplaints.jsx';
import ComplaintForm from './ComplaintForm.jsx';
import TrackComplaint from './TrackComplaint.jsx';
import Login from './Login.jsx';
import Register from './Register.jsx';
import Notifications from './Notifications.jsx';

export default function CitizenHome() {
  const [showMyComplaints, setShowMyComplaints] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedComplaintId, setSelectedComplaintId] = useState('');

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('civicguardUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('civicguardToken');

      if (!token) {
        setUnreadCount(0);
        return;
      }

      const response = await fetch(
        `${API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (response.ok) {
        const unread = (result.data || []).filter(
          (item) => !item.isRead
        );

        setUnreadCount(unread.length);
      }
    } catch (error) {
      console.error('Notification count error:', error);
    }
  };

  useEffect(() => {
    const handleLogin = () => {
      const savedUser = localStorage.getItem('civicguardUser');
      setUser(savedUser ? JSON.parse(savedUser) : null);
      setShowLogin(false);
      fetchUnreadCount();
    };

    window.addEventListener('civicguard-login', handleLogin);

    fetchUnreadCount();

    return () => {
      window.removeEventListener('civicguard-login', handleLogin);
    };
  }, []);

  const closeAll = () => {
    setShowMyComplaints(false);
    setShowForm(false);
    setShowTracking(false);
    setShowLogin(false);
    setShowRegister(false);
    setShowNotifications(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('civicguardToken');
    localStorage.removeItem('civicguardUser');
    setUser(null);
    setUnreadCount(0);
    closeAll();
    alert('You have been logged out.');
  };

  return (
    <div className="citizen-page">
      <nav className="citizen-navbar">
        <div className="citizen-brand">
          <span className="citizen-logo">JC</span>
          <div>
            <h2>CivicGuard</h2>
            <p>Jharkhand Citizen Portal</p>
          </div>
        </div>

        <button
          className="citizen-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <div className={`citizen-nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#home" onClick={() => {
            closeAll();
            setMenuOpen(false);
          }}>
            Home
          </a>

          <a href="#services" onClick={() => setMenuOpen(false)}>
            Services
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>

          {user ? (
            <>
              <span>Welcome, {user.name}</span>

              <button
                className="citizen-login-btn"
                onClick={() => {
                  closeAll();
                  setShowNotifications(true);
                  fetchUnreadCount();
                }}
              >
                🔔 Notifications
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                className="citizen-login-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="citizen-login-btn"
                onClick={() => {
                  closeAll();
                  setShowLogin(true);
                }}
              >
                Login
              </button>

              <button
                className="citizen-login-btn"
                onClick={() => {
                  closeAll();
                  setShowRegister(true);
                }}
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {showLogin && (
        <>
          <Login />
          <button onClick={closeAll}>Back to Home</button>
        </>
      )}

      {showRegister && (
        <>
          <Register />
          <button onClick={closeAll}>Back to Home</button>
        </>
      )}

      {showForm && <ComplaintForm />}

      {showTracking && (
        <TrackComplaint initialComplaintId={selectedComplaintId} />
      )}

      {showMyComplaints && <MyComplaints />}

      {showNotifications && (
        <Notifications
          onTrackComplaint={(id) => {
            closeAll();
            setSelectedComplaintId(id);
            setShowTracking(true);
          }}
        />
      )}

      <section className="citizen-hero" id="home">
        <div className="citizen-hero-content">
          <span className="citizen-badge">
            JHARKHAND CIVIC REPORTING
          </span>

          <h1>
            Your Voice.
            <br />
            <span>Your City. Your Future.</span>
          </h1>

          <p>
            Report civic infrastructure problems, track your complaints
            and help build a safer and smarter Jharkhand.
          </p>

          <div className="citizen-hero-actions">
            <button onClick={() => {
              closeAll();
              setShowMyComplaints(true);
            }}>
              My Complaints
            </button>

            <button
              className="citizen-primary-btn"
              onClick={() => {
                closeAll();
                setShowForm(true);
              }}
            >
              Submit a Complaint →
            </button>

            <button
              className="citizen-secondary-btn"
              onClick={() => {
                closeAll();
                setShowTracking(true);
              }}
            >
              Track Complaint
            </button>
          </div>

          <div className="citizen-trust">
            <span>✓ Easy Complaint Reporting</span>
            <span>✓ AI-Powered Analysis</span>
          </div>
        </div>

        <div className="citizen-hero-visual">
          <div className="citizen-visual-card">
            <div className="citizen-visual-icon">🏙️</div>
            <h3>Smarter Infrastructure</h3>
            <p>Report problems. Monitor progress. Improve communities.</p>
            <div className="citizen-visual-line"></div>
            <div className="citizen-visual-status">
              <span></span> Citizen-first governance
            </div>
          </div>
        </div>
      </section>

      <section className="citizen-services" id="services">
        <div className="citizen-section-heading">
          <span>OUR SERVICES</span>
          <h2>How CivicGuard Helps You</h2>
          <p>
            Simple tools to report and track civic infrastructure issues.
          </p>
        </div>

        <div className="citizen-service-grid">
          <article className="citizen-service-card">
            <span>📝</span>
            <h3>Submit Complaint</h3>
            <p>
              Report potholes, drainage problems, water issues and more.
            </p>
          </article>

          <article className="citizen-service-card">
            <span>🤖</span>
            <h3>AI Analysis</h3>
            <p>
              AI helps assess complaint category, risk and urgency.
            </p>
          </article>

          <article className="citizen-service-card">
            <span>🔍</span>
            <h3>Track Complaint</h3>
            <p>
              Check the latest recorded status of your complaint.
            </p>
          </article>
        </div>
      </section>

      <section className="citizen-about" id="about">
        <h2>Building a Better Jharkhand Together</h2>
        <p>
          CivicGuard is a citizen-focused platform designed to make
          infrastructure complaint reporting easier and more transparent.
        </p>
      </section>

      <footer className="citizen-footer">
        <h3>Jharkhand CivicGuard</h3>
        <p>Smart Governance. Safer Infrastructure.</p>
        <span>Citizen Support & Infrastructure Reporting Platform</span>
      </footer>
    </div>
  );
}
