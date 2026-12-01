
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Compass, CalendarDays, Award,
  Settings, LogOut, Menu, Bell, Search,
  Users, Ticket, Clock, ArrowUpRight,
  Sparkles, ChevronRight, LoaderCircle, QrCode
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

const API_BASE_URL = "https://clubconnect-3ymx.onrender.com/api";

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (data?.data) return getArray(data.data, keys);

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

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [active, setActive] = useState("Overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const firstName = user.name?.split(" ")[0] || "Student";

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Explore Clubs", icon: Compass },
    { name: "Explore Events", icon: CalendarDays },
    { name: "My Events", icon: Ticket },
    { name: "My QR Passes", icon: QrCode },
    { name: "Certificates", icon: Award }
  ];

  const loadDashboardData = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };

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
          console.error(url, err.message);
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
      dashboardData || {}
    );

    setClubs(getArray(clubsData, ["clubs", "data"]));
    setEvents(getArray(eventsData, ["events", "data"]));

    setRegistrations(
      getArray(registrationsData, [
        "registrations",
        "myRegistrations",
        "data"
      ])
    );

    setCertificates(
      getArray(certificatesData, ["certificates", "data"])
    );

    if (results.every((result) => result === null)) {
      setError("Unable to load dashboard data. Please try again.");
    }
  };

  useEffect(() => {
    const start = async () => {
      try {
        setLoading(true);
        setError("");
        await loadDashboardData();
      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    start();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const getEventFromRegistration = (registration) =>
    registration.event ||
    registration.eventId ||
    registration.eventDetails ||
    {};

  const getEventName = (event) =>
    event.title || event.name || "Untitled Event";

  const getClubName = (club) =>
    club.name || club.title || "Campus Club";

  const getCertificateName = (certificate) =>
    certificate.event?.title ||
    certificate.event?.name ||
    certificate.eventName ||
    certificate.title ||
    "Participation Certificate";

  const getEventId = (event) =>
    String(event._id || event.id || event.event?._id || "");

  const isRegistered = (event) =>
    registrations.some((registration) => {
      const registeredEvent = getEventFromRegistration(registration);
      return getEventId(registeredEvent) === getEventId(event);
    });

  const handleRegister = async (event) => {
    const eventId = getEventId(event);
    const token = localStorage.getItem("token");

    if (!eventId) {
      setMessage("Event ID is missing.");
      return;
    }

    if (isRegistered(event)) {
      setMessage("You are already registered for this event.");
      return;
    }

    try {
      setRegistering(eventId);
      setMessage("");
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/registrations/${eventId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(
        data.message ||
        `Successfully registered for ${getEventName(event)}!`
      );

      await loadDashboardData();
    } catch (err) {
      setError(err.message || "Unable to register. Please try again.");
    } finally {
      setRegistering("");
    }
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

  // Only actual certificates returned by the certificate API are counted.
  const totalCertificates = certificates.length;

  const upcomingEvents = events
    .filter((event) => event.date && new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const searchTerms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const filteredClubs = clubs.filter((club) => {
    const text = [
      club.name,
      club.category,
      club.description
    ].filter(Boolean).join(" ").toLowerCase();

    return searchTerms.every((term) => text.includes(term));
  });

  const filteredEvents = upcomingEvents.filter((event) => {
    const club = event.club || event.clubId || {};
    const text = [
      event.title,
      event.name,
      event.description,
      event.category,
      event.type,
      event.venue,
      typeof club === "object" ? club.name : ""
    ].filter(Boolean).join(" ").toLowerCase();

    return searchTerms.every((term) => text.includes(term));
  });

  const renderEventCard = (event, index, showRegister = false) => {
    const eventId = getEventId(event);
    const registered = isRegistered(event);

    return (
      <article className="dashboard-event" key={eventId || index}>
        {event.banner ? (
          <div className="event-banner-wrap">
            <img
              src={event.banner}
              alt={`${getEventName(event)} event banner`}
              className="event-banner-image"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          </div>
        ) : (
          <div className="event-date-icon">
            <CalendarDays size={22} />
          </div>
        )}

        <div className="event-info">
          <span>{event.type || event.category || "Campus Event"}</span>
          <h3>{getEventName(event)}</h3>

          <small>
            <Clock size={14} /> {formatDate(event.date)}
            {event.date ? ` · ${formatTime(event.date)}` : ""}
          </small>

          <small>
            {event.venue ? `Venue: ${event.venue}` : ""}
          </small>
        </div>

        {showRegister ? (
          <button
            className="event-status"
            disabled={registered || registering === eventId}
            onClick={() => handleRegister(event)}
            type="button"
          >
            {registering === eventId
              ? "Registering..."
              : registered
              ? "Registered ✓"
              : "Register Now"}
          </button>
        ) : (
          <span className="event-status">
            {event.status || "Registered"}
          </span>
        )}
      </article>
    );
  };
  const renderClubCards = (list) => (
    <div className="dashboard-club-grid">
      {list.map((club, index) => (
        <article
          className="dashboard-club-card"
          key={club._id || club.id || index}
        >
          {club.logo ? (
            <img
              src={club.logo}
              alt={`${getClubName(club)} club`}
              className="club-card-image"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          ) : (
            <div className="club-card-top">
              <span className="club-emoji">🎓</span>
              <ArrowUpRight size={18} />
            </div>
          )}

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
  );
  const renderQrPasses = () => (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR EVENT ENTRY PASSES</p>
          <h2>My QR Passes</h2>
          <p>Show your QR code at the event entrance for attendance.</p>
        </div>
      </div>

      {registrations.length === 0 ? (
        <p className="dashboard-empty">
          You haven't registered for any events yet. Register for an event
          to receive your QR pass.
        </p>
      ) : (
        <div className="dashboard-club-grid">
          {registrations.map((registration, index) => {
            const event = getEventFromRegistration(registration);

            return (
              <article
                className="dashboard-club-card"
                key={registration._id || index}
                style={{ textAlign: "center" }}
              >
                <div className="club-card-top">
                  <span className="club-emoji">
                    <QrCode size={25} />
                  </span>
                  <Ticket size={21} />
                </div>

                <p>CLUBCONNECT EVENT PASS</p>
                <h3>{getEventName(event)}</h3>

                <small>
                  {formatDate(event.date)}
                  {event.venue ? ` Â· ${event.venue}` : ""}
                </small>

                <div
                  style={{
                    background: "#ffffff",
                    padding: 18,
                    borderRadius: 15,
                    margin: "18px auto",
                    width: "fit-content",
                    border: "1px solid #eee"
                  }}
                >
                  {registration.qrToken ? (
                    <QRCodeSVG
                      value={registration.qrToken}
                      size={190}
                      level="H"
                      includeMargin
                    />
                  ) : (
                    <div style={{ width: 190, padding: 20 }}>
                      <QrCode size={45} />
                      <p style={{ fontSize: 12 }}>
                        QR pass will appear after the backend update is
                        deployed.
                      </p>
                    </div>
                  )}
                </div>

                <small>
                  {registration.attendance
                    ? "Attendance marked âœ“"
                    : "Show this QR code to the Club Head"}
                </small>
              </article>
            );
          })}
        </div>
      )}
    </section>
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

          {filteredClubs.length ? (
            renderClubCards(filteredClubs)
          ) : (
            <p className="dashboard-empty">
              No clubs available right now.
            </p>
          )}
        </section>
      );
    }

    if (active === "Explore Events") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">
                DISCOVER & PARTICIPATE
              </p>
              <h2>Explore Events</h2>
              <p>Find exciting campus events and reserve your spot.</p>
            </div>
          </div>

          {filteredEvents.length ? (
            <div className="dashboard-event-list">
              {filteredEvents.map((event, index) =>
                renderEventCard(event, index, true)
              )}
            </div>
          ) : (
            <p className="dashboard-empty">
              No upcoming events available.
            </p>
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

            <button onClick={() => setActive("Explore Events")}>
              Find Events <ArrowUpRight size={16} />
            </button>
          </div>

          {registrations.length === 0 ? (
            <p className="dashboard-empty">
              You haven't registered for any events yet.
              Explore Events to book your first spot!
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

    if (active === "My QR Passes") {
      return renderQrPasses();
    }

    if (active === "Certificates") {
      return (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">YOUR ACHIEVEMENTS</p>
              <h2>My Certificates</h2>
              <p>
                Certificates officially issued after event participation.
              </p>
            </div>
          </div>

          {certificates.length === 0 ? (
            <p className="dashboard-empty">
              No certificates issued yet. Attend campus events and your
              certificate will appear here once it is officially issued.
            </p>
          ) : (
            <div className="dashboard-club-grid">
              {certificates.map((certificate, index) => (
                <article
                  className="dashboard-club-card"
                  key={certificate._id || index}
                >
                  <div className="club-card-top">
                    <span className="club-emoji">ðŸ†</span>
                    <Award size={20} />
                  </div>

                  <p>OFFICIALLY ISSUED CERTIFICATE</p>
                  <h3>{getCertificateName(certificate)}</h3>

                  <small>
                    Issued: {formatDate(
                      certificate.issuedAt || certificate.createdAt
                    )}
                  </small>

                  {certificate.certificateCode && (
                    <small>
                      Verification Code: {certificate.certificateCode}
                    </small>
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

          {filteredClubs.length ? (
            renderClubCards(filteredClubs.slice(0, 3))
          ) : (
            <p className="dashboard-empty">
              No clubs available right now.
            </p>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">DON'T MISS OUT</p>
              <h2>Upcoming Events</h2>
            </div>

            <button onClick={() => setActive("Explore Events")}>
              Explore all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="dashboard-event-list">
            {filteredEvents.slice(0, 3).length ? (
              filteredEvents.slice(0, 3).map((event, index) =>
                renderEventCard(event, index, true)
              )
            ) : (
              <p className="dashboard-empty">
                No upcoming events available.
              </p>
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
                setMessage("");
                setError("");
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
            <input placeholder="Search clubs, events..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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
              <h1>Hello, {firstName}! <span>âœ¦</span></h1>
              <p>Ready to discover something exciting today?</p>
            </div>

            <div className="welcome-decoration">âœ³</div>
          </div>

          {message && (
            <p className="dashboard-empty">{message}</p>
          )}

          {error && (
            <p className="dashboard-empty">{error}</p>
          )}

          {loading ? (
            <div className="dashboard-loading">
              <LoaderCircle className="loading-icon" size={28} />
              <p>Loading your dashboard...</p>
            </div>
          ) : renderContent()}
        </section>
      </main>
    </div>
  );
}








