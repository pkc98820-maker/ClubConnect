
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Plus,
  Users,
  LogOut,
  Sparkles,
  MapPin,
  Clock,
  Ticket,
  X,
  ArrowUpRight,
  CalendarCheck,
  QrCode,
} from "lucide-react";

import AttendanceScanner from "../AttendanceScanner";

const API = "https://clubconnect-3ymx.onrender.com/api";

export default function ClubHeadDashboard() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
    club: "",
    seatLimit: 100,
  });

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadData = async () => {
    try {
      const [eventResponse, clubResponse] = await Promise.all([
        fetch(`${API}/events`, { headers }),
        fetch(`${API}/clubs`, { headers }),
      ]);

      const eventData = await eventResponse.json();
      const clubData = await clubResponse.json();

      if (eventResponse.ok) {
        setEvents(
          Array.isArray(eventData)
            ? eventData
            : eventData.events || []
        );
      }

      if (clubResponse.ok) {
        const clubList = Array.isArray(clubData)
          ? clubData
          : clubData.clubs || [];

        setClubs(clubList);

        if (clubList.length > 0) {
          setForm((prev) => ({
            ...prev,
            club: prev.club || clubList[0]._id,
          }));
        }
      }
    } catch (error) {
      setMessage("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateForm = () => {
    setMessage("");
    setShowScanner(false);
    setShowForm(true);
  };

  const openScanner = () => {
    setMessage("");
    setShowForm(false);
    setShowScanner(true);
  };

  const showDashboard = () => {
    setShowForm(false);
    setShowScanner(false);
    setMessage("");
  };

  const closeCreateForm = () => {
    setShowForm(false);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const createEvent = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/events`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...form,
          seatLimit: Number(form.seatLimit),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not create event.");
        return;
      }

      setMessage("Event created successfully!");
      setShowForm(false);

      setForm({
        title: "",
        description: "",
        date: "",
        venue: "",
        club: clubs[0]?._id || "",
        seatLimit: 100,
      });

      await loadData();
    } catch (error) {
      setMessage("Server connection failed. Please try again.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const getClubName = (event) => {
    if (event.club && typeof event.club === "object") {
      return event.club.name || "Club not specified";
    }

    const clubId =
      typeof event.club === "string"
        ? event.club
        : event.club?._id;

    const matchingClub = clubs.find(
      (club) => club._id === clubId
    );

    return matchingClub?.name || event.clubName || "Club not specified";
  };

  const statCards = [
    {
      title: "Total Events",
      value: events.length,
      icon: CalendarDays,
      color: "#8d2344",
      bg: "#f9e8ed",
    },
    {
      title: "Active Clubs",
      value: clubs.length,
      icon: Users,
      color: "#a66a24",
      bg: "#fff2df",
    },
    {
      title: "Upcoming Events",
      value: events.filter(
        (event) => new Date(event.date) >= new Date()
      ).length,
      icon: CalendarCheck,
      color: "#587a61",
      bg: "#eaf3eb",
    },
  ];

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#fff8f6",
      color: "#35101b",
      fontFamily: "'DM Sans', sans-serif",
      display: "flex",
    },
    sidebar: {
      width: "245px",
      minHeight: "100vh",
      background: "linear-gradient(160deg, #390714, #690d29, #8e173c)",
      color: "white",
      padding: "30px 20px",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
    },
    nav: {
      display: "flex",
      alignItems: "center",
      gap: "13px",
      padding: "14px",
      borderRadius: "12px",
      marginTop: "12px",
      background: "rgba(255,255,255,0.13)",
      fontSize: "14px",
      fontWeight: "600",
    },
    main: {
      flex: 1,
      padding: "35px",
      minWidth: 0,
    },
    card: {
      background: "white",
      border: "1px solid #f2dfe3",
      borderRadius: "20px",
      padding: "23px",
      boxShadow: "0 8px 25px rgba(76,13,34,0.05)",
    },
    button: {
      background: "linear-gradient(110deg, #690d29, #a52c50)",
      color: "white",
      border: "none",
      padding: "13px 20px",
      borderRadius: "12px",
      fontWeight: "700",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
    },
    input: {
      width: "100%",
      padding: "13px",
      border: "1px solid #ead4da",
      borderRadius: "11px",
      outline: "none",
      boxSizing: "border-box",
      fontSize: "14px",
      background: "#fffdfd",
      color: "#35101b",
      marginTop: "8px",
    },
  };

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Sparkles size={25} color="#ffd4df" />
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 25,
              fontWeight: "bold",
            }}
          >
            ClubConnect
          </div>
        </div>

        <p
          style={{
            color: "#edb9c8",
            fontSize: 11,
            letterSpacing: 2,
            marginTop: 4,
            marginBottom: 45,
          }}
        >
          CLUB MANAGEMENT
        </p>

        <button
          type="button"
          onClick={showDashboard}
          style={{
            ...styles.nav,
            width: "100%",
            border: "none",
            color: "white",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          type="button"
          onClick={openCreateForm}
          style={{
            ...styles.nav,
            width: "100%",
            border: "none",
            color: "white",
            cursor: "pointer",
            textAlign: "left",
            marginTop: 12,
          }}
        >
          <Plus size={19} />
          Create Event
        </button>

        <button
          type="button"
          onClick={openScanner}
          style={{
            ...styles.nav,
            width: "100%",
            border: "none",
            color: "white",
            cursor: "pointer",
            textAlign: "left",
            marginTop: 12,
            background: showScanner
              ? "rgba(255,255,255,0.22)"
              : "rgba(255,255,255,0.08)",
          }}
        >
          <QrCode size={19} />
          Scan Attendance
        </button>

        <div style={{ flex: 1 }} />

        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 22,
          }}
        >
          <div style={{ fontSize: 13, color: "#f5d5de" }}>
            Club Head Account
          </div>

          <button
            onClick={logout}
            style={{
              marginTop: 18,
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.1)",
              color: "white",
              padding: "11px 15px",
              borderRadius: 10,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 9,
              width: "100%",
            }}
          >
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 15,
            flexWrap: "wrap",
            marginBottom: 32,
          }}
        >
          <div>
            <p
              style={{
                color: "#a45a70",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1,
                margin: 0,
              }}
            >
              CLUB MANAGEMENT PORTAL
            </p>

            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 34,
                margin: "8px 0",
                color: "#4b1023",
              }}
            >
              Club Head Dashboard
            </h1>

            <p style={{ color: "#967782", margin: 0, fontSize: 14 }}>
              Manage your club activities and events.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            style={styles.button}
          >
            <Plus size={18} /> Create Event
          </button>
        </header>

        <section
          style={{
            background:
              "linear-gradient(110deg, #4c0b20, #861b3c, #b64b6b)",
            borderRadius: 22,
            padding: "30px",
            color: "white",
            marginBottom: 28,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "relative", zIndex: 1 }}>
            <p style={{ color: "#f5c6d2", margin: 0, fontSize: 13 }}>
              WELCOME BACK!
            </p>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 28,
                margin: "10px 0",
              }}
            >
              Make your club unforgettable.
            </h2>
            <p style={{ color: "#f8dce4", fontSize: 14 }}>
              Create exciting events and bring students together.
            </p>
          </div>

          <Sparkles
            size={115}
            style={{
              position: "absolute",
              right: 35,
              top: 20,
              opacity: 0.16,
            }}
          />
        </section>

        {message && (
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#f9e8ed",
              color: "#781b38",
              marginBottom: 22,
              fontSize: 14,
            }}
          >
            {message}
          </div>
        )}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 18,
            marginBottom: 30,
          }}
        >
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} style={styles.card}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    background: item.bg,
                    color: item.color,
                    display: "grid",
                    placeItems: "center",
                    marginBottom: 18,
                  }}
                >
                  <Icon size={22} />
                </div>

                <p style={{ color: "#927783", fontSize: 13, margin: 0 }}>
                  {item.title}
                </p>

                <h2 style={{ fontSize: 30, margin: "7px 0 0" }}>
                  {loading ? "..." : item.value}
                </h2>
              </div>
            );
          })}
        </section>

        {showScanner && (
          <section style={{ ...styles.card, marginBottom: 30 }}>
            <div style={{ marginBottom: 22 }}>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 24,
                  margin: 0,
                }}
              >
                Scan Event Attendance
              </h2>
              <p style={{ color: "#987d87", fontSize: 13 }}>
                Select an event and scan the student's QR pass.
              </p>
            </div>

            {loading ? (
              <p style={{ color: "#987d87" }}>Loading events...</p>
            ) : events.length === 0 ? (
              <p style={{ color: "#987d87" }}>
                Create an event before scanning attendance.
              </p>
            ) : !token ? (
              <p style={{ color: "#987d87" }}>
                Please log in again to use the scanner.
              </p>
            ) : (
              <AttendanceScanner
                events={events}
                apiBaseUrl={API}
                token={token}
              />
            )}
          </section>
        )}

        {showForm && (
          <section style={{ ...styles.card, marginBottom: 30 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 22,
              }}
            >
              <div>
                <h2
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    margin: 0,
                    fontSize: 24,
                  }}
                >
                  Create New Event
                </h2>
                <p style={{ color: "#987d87", fontSize: 13 }}>
                  Fill in the details to publish your event.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCreateForm}
                style={{
                  border: "none",
                  background: "#f8e8ed",
                  color: "#751b38",
                  padding: 9,
                  borderRadius: 10,
                  cursor: "pointer",
                }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createEvent}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 17,
                }}
              >
                <label>
                  <span>Event Title</span>
                  <input
                    required
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter event name"
                    style={styles.input}
                  />
                </label>

                <label>
                  <span>Event Date & Time</span>
                  <input
                    required
                    type="datetime-local"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </label>

                <label>
                  <span>Venue</span>
                  <input
                    required
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    placeholder="Enter venue"
                    style={styles.input}
                  />
                </label>

                <label>
                  <span>Seat Limit</span>
                  <input
                    required
                    type="number"
                    min="1"
                    name="seatLimit"
                    value={form.seatLimit}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </label>

                <label>
                  <span>Select Club</span>
                  <select
                    required
                    name="club"
                    value={form.club}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="">Select a club</option>
                    {clubs.map((club) => (
                      <option key={club._id} value={club._id}>
                        {club.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label style={{ display: "block", marginTop: 17 }}>
                <span>Description</span>
                <textarea
                  required
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your event..."
                  rows="4"
                  style={{
                    ...styles.input,
                    resize: "vertical",
                  }}
                />
              </label>

              <button
                type="submit"
                style={{ ...styles.button, marginTop: 20 }}
              >
                <Plus size={17} /> Publish Event
              </button>
            </form>
          </section>
        )}

        <section style={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 22,
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 24,
                  margin: 0,
                }}
              >
                Your Events
              </h2>
              <p style={{ color: "#987d87", fontSize: 13 }}>
                Keep track of your club events.
              </p>
            </div>

            <span
              style={{
                background: "#f9e8ed",
                color: "#8c2344",
                borderRadius: 20,
                padding: "7px 13px",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {events.length} Events
            </span>
          </div>

          {loading ? (
            <p style={{ color: "#987d87" }}>Loading events...</p>
          ) : events.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "45px 15px",
                background: "#fff9fa",
                borderRadius: 15,
              }}
            >
              <CalendarDays size={40} color="#b96b82" />
              <h3 style={{ color: "#57152b" }}>No events yet</h3>
              <p style={{ color: "#987d87", fontSize: 14 }}>
                Start by creating your first club event.
              </p>
              <button
                type="button"
                onClick={openCreateForm}
                style={styles.button}
              >
                <Plus size={17} /> Create First Event
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: 17,
              }}
            >
              {events.map((event) => (
                <div
                  key={event._id || event.id}
                  style={{
                    border: "1px solid #f0dce2",
                    borderRadius: 16,
                    padding: 19,
                    background: "#fffdfd",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        background: "#f9e8ed",
                        color: "#8c2344",
                        padding: 10,
                        borderRadius: 12,
                      }}
                    >
                      <Ticket size={21} />
                    </div>
                    <ArrowUpRight size={18} color="#b17b8c" />
                  </div>

                  <h3 style={{ color: "#57152b", marginBottom: 8 }}>
                    {event.title}
                  </h3>

                  <p
                    style={{
                      fontSize: 13,
                      color: "#927783",
                      lineHeight: 1.6,
                    }}
                  >
                    {event.description}
                  </p>

                  <p
                    style={{
                      fontSize: 13,
                      color: "#795464",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Users size={15} />
                    {getClubName(event)}
                  </p>

                  <p
                    style={{
                      fontSize: 13,
                      color: "#795464",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Clock size={15} />
                    {event.date
                      ? new Date(event.date).toLocaleString()
                      : "Date not available"}
                  </p>

                  <p
                    style={{
                      fontSize: 13,
                      color: "#795464",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <MapPin size={15} />
                    {event.venue || "Venue not specified"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <p
          style={{
            textAlign: "center",
            color: "#b08d99",
            fontSize: 12,
            marginTop: 30,
          }}
        >
          Â© 2026 ClubConnect Â· Bringing Campus Communities Together
        </p>
      </main>
    </div>
  );
}

