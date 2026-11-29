
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Compass, CalendarDays, Award,
  Settings, LogOut, Menu, Bell, Search,
  Users, Ticket, Clock, ArrowUpRight,
  Sparkles, ChevronRight, LoaderCircle
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000/api";

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (data?.data) {
    return getArray(data.data, keys);
  }

  return [];
};

const formatDate = (date) => {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [dashboardStats, setDashboardStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const firstName = user.name?.split(" ")[0] || "Student";

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Explore Clubs", icon: Compass },
    { name: "My Events", icon: CalendarDays },
    { name: "Certificates", icon: Award },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      };

      try {
        setLoading(true);
        setError("");

        const endpoints = [
          `${API_BASE_URL}/dashboard/student`,
          `${API_BASE_URL}/clubs`,
          `${API_BASE_URL}/events`,
          `${API_BASE_URL}/registrations/my-registrations`,
          `${API_BASE_URL}/certificates/my-certificates`
        ];

        const results = await Promise.all(
          endpoints.map(async (url) => {
            try {
              const response = await fetch(url, { headers });
              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.message || "Request failed");
              }

              return data;
            } catch (err) {
              console.error(`API error (${url}):`, err.message);
              return null;
            }
          })
        );

        const [
          dashboardData,
          clubsData,
          eventsData,
          registrationsData,
          certificatesData
        ] = results;

        setDashboardStats(
          dashboardData?.stats ||
          dashboardData?.data?.stats ||
          dashboardData ||
          {}
        );

        setClubs(
          getArray(clubsData, ["clubs", "data"])
        );

        setEvents(
          getArray(eventsData, ["events", "data"])
        );

        setRegistrations(
          getArray(registrationsData, [
            "registrations",
            "myRegistrations",
            "data"
          ])
        );

        setCertificates(
          getArray(certificatesData, [
            "certificates",
            "data"
          ])
        );

        if (results.every((result) => result === null)) {
          setError("Unable to load dashboard data. Please try again.");
        }

      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const getEventFromRegistration = (registration) => {
    return (
      registration.event ||
      registration.eventId ||
      registration.eventDetails ||
      {}
    );
  };

  const getEventName = (event) => {
    return event.title || event.name || "Untitled Event";
  };

  const getClubName = (club) => {
    return club.name || club.title || "Campus Club";
  };

  const getCertificateName = (certificate) => {
    return (
      certificate.event?.title ||
      certificate.event?.name ||
      certificate.eventName ||
      certificate.title ||
      "Participation Certificate"
    );
  };

  const joinedClubs =
    dashboardStats.joinedClubs ??
    dashboardStats.totalClubs ??
    dashboardStats.clubsCount ??
    0;

  const registeredEvents =
    dashboardStats.registeredEvents ??
    dashboardStats.totalRegistrations ??
    dashboardStats.eventsCount ??
    registrations.length;

  const totalCertificates =
    dashboardStats.totalCertificates ??
    dashboardStats.certificatesCount ??
    certificates.length;

  const upcomingEvents = events
    .filter((event) => {
      return event.date && new Date(event.date) >= new Date();
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  const renderEventCard = (event, index) => (
    <article
      className="dashboard-event"
      key={event._id || event.id || index}
    >
      <div className="event-date-icon">
        <CalendarDays size={22} />
      </div>

      <div className="event-info">
        <span>{event.type || event.category || "Campus Event"}</span>
        <h3>{getEventName(event)}</h3>

        <small>
          <Clock size={14} />
          {" "}
          {formatDate(event.date)}
          {event.date ? ` · ${formatTime(event.date)}` : ""}
        </small>
      </div>

      <span className="event-status">
        {event.status || "Upcoming"}
      </span>
    </article>
  );

  const renderContent = () => {
    if (active === "Explore Clubs") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">FIND YOUR PEOPLE</p>
              <h2>Explore Clubs</h2>
            </div>
          </div>

          {clubs.length === 0 ? (
            <p className="dashboard-empty">
              No clubs available right now.
            </p>
          ) : (
            <div className="dashboard-club-grid">
              {clubs.map((club, index) => (
                <article
                  className="dashboard-club-card"
                  key={club._id || club.id || index}
                >
                  <div className="club-card-top">
                    <span className="club-emoji">🎓</span>
                    <ArrowUpRight size={18} />
                  </div>

                  <p>{club.category || "Campus Community"}</p>
                  <h3>{getClubName(club)}</h3>

                  <small>
                    {club.description || "Discover this campus club."}
                  </small>

                  <button
                    onClick={() => navigate(`/clubs/${club._id || club.id}`)}
                  >
                    Explore Club <ChevronRight size={15} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (active === "My Events") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">YOUR ACTIVITIES</p>
              <h2>My Registered Events</h2>
            </div>
          </div>

          {registrations.length === 0 ? (
            <p className="dashboard-empty">
              You haven't registered for any events yet.
            </p>
          ) : (
            <div className="dashboard-event-list">
              {registrations.map((registration, index) => {
                const event = getEventFromRegistration(registration);

                return (
                  <div key={registration._id || index}>
                    {renderEventCard(event, index)}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      );
    }

    if (active === "Certificates") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">YOUR ACHIEVEMENTS</p>
              <h2>My Certificates</h2>
            </div>
          </div>

          {certificates.length === 0 ? (
            <p className="dashboard-empty">
              You haven't received any certificates yet.
            </p>
          ) : (
            <div className="dashboard-club-grid">
              {certificates.map((certificate, index) => (
                <article
                  className="dashboard-club-card"
                  key={certificate._id || index}
                >
                  <div className="club-card-top">
                    <span className="club-emoji">🏆</span>
                    <Award size={20} />
                  </div>

                  <p>Certificate of Achievement</p>
                  <h3>{getCertificateName(certificate)}</h3>

                  <small>
                    Issued: {formatDate(
                      certificate.issuedAt || certificate.createdAt
                    )}
                  </small>

                  {certificate.certificateUrl && (
                    <a
                      href={certificate.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Certificate
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (active === "Settings") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">YOUR ACCOUNT</p>
              <h2>Settings</h2>
            </div>
          </div>

          <article className="dashboard-club-card">
            <h3>{user.name || "Student"}</h3>
            <p>{user.username || "Username not available"}</p>
            <p>{user.email || ""}</p>
            <small>Student Account</small>
          </article>
        </section>
      );
    }

    return (
      <>
        <div className="dashboard-stats">
          <article className="dashboard-stat">
            <span className="stat-icon"><Users /></span>
            <p>Joined Clubs</p>
            <h2>{joinedClubs}</h2>
            <small>Your campus communities</small>
          </article>

          <article className="dashboard-stat">
            <span className="stat-icon"><Ticket /></span>
            <p>Registered Events</p>
            <h2>{registeredEvents}</h2>
            <small>Events you're part of</small>
          </article>

          <article className="dashboard-stat">
            <span className="stat-icon"><Award /></span>
            <p>Certificates</p>
            <h2>{totalCertificates}</h2>
            <small>Your achievements</small>
          </article>
        </div>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">FIND YOUR PEOPLE</p>
              <h2>Explore Clubs</h2>
            </div>

            <button onClick={() => setActive("Explore Clubs")}>
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          {clubs.length === 0 ? (
            <p className="dashboard-empty">No clubs available right now.</p>
          ) : (
            <div className="dashboard-club-grid">
              {clubs.slice(0, 3).map((club, index) => (
                <article
                  className="dashboard-club-card"
                  key={club._id || club.id || index}
                >
                  <div className="club-card-top">
                    <span className="club-emoji">💻</span>
                    <ArrowUpRight size={18} />
                  </div>

                  <p>{club.category || "Campus Community"}</p>
                  <h3>{getClubName(club)}</h3>

                  <small>
                    {club.description || "Discover this campus club."}
                  </small>

                  <button onClick={() => setActive("Explore Clubs")}>
                    Explore Club <ChevronRight size={15} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">DON'T MISS OUT</p>
              <h2>Upcoming Events</h2>
            </div>

            <button onClick={() => setActive("My Events")}>
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="dashboard-event-list">
            {upcomingEvents.length === 0 ? (
              <p className="dashboard-empty">
                No upcoming events available.
              </p>
            ) : (
              upcomingEvents.map(renderEventCard)
            )}
          </div>
        </section>

        <div className="dashboard-bottom-banner">
          <div>
            <Sparkles size={22} />
            <h2>Every experience counts.</h2>
            <p>
              Show up, participate and collect memories along the way.
            </p>
          </div>

          <Award size={65} />
        </div>
      </>
    );
  };

  return (
    <div className="student-dashboard">
      <aside className={`student-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="dashboard-brand">
          <span className="brand-mark">C</span>
          <span>Club<span>Connect</span></span>
        </Link>

        <p className="sidebar-label">MENU</p>

        <nav className="dashboard-nav">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={active === name ? "active" : ""}
              onClick={() => {
                setActive(name);
                setMenuOpen(false);
              }}
            >
              <Icon size={19} />
              {name}
              {active === name && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-label">PREFERENCES</p>

          <button onClick={() => setActive("Settings")}>
            <Settings size={19} /> Settings
          </button>

          <button onClick={logout}>
            <LogOut size={19} /> Log out
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">
              {firstName[0]?.toUpperCase()}
            </div>

            <div>
              <strong>{user.name || "Student"}</strong>
              <small>Student Account</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="student-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>

          <div className="topbar-search">
            <Search size={18} />
            <input placeholder="Search clubs, events..." />
          </div>

          <button className="notification-button">
            <Bell size={20} />
          </button>
        </header>

        <section className="dashboard-content">
          <div className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">
                YOUR CAMPUS, YOUR COMMUNITY
              </p>

              <h1>Hello, {firstName}! <span>✦</span></h1>

              <p>Ready to discover something exciting today?</p>
            </div>

            <div className="welcome-decoration">✳</div>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <LoaderCircle className="loading-icon" size={28} />
              <p>Loading your dashboard...</p>
            </div>
          ) : (
            <>
              {error && (
                <p className="dashboard-empty">{error}</p>
              )}

              {renderContent()}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
