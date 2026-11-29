
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Building2,
  LogOut,
  Sparkles,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  MapPin,
} from "lucide-react";

const API = "https://clubconnect-3ymx.onrender.com/api";

export default function AdminDashboard() {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [clubResponse, eventResponse] = await Promise.all([
          fetch(`${API}/clubs`, { headers }),
          fetch(`${API}/events`, { headers }),
        ]);

        const clubData = await clubResponse.json();
        const eventData = await eventResponse.json();

        if (!clubResponse.ok || !eventResponse.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        setClubs(
          Array.isArray(clubData)
            ? clubData
            : clubData.clubs || []
        );

        setEvents(
          Array.isArray(eventData)
            ? eventData
            : eventData.events || []
        );
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const stats = [
    {
      title: "Total Clubs",
      value: clubs.length,
      icon: Building2,
      color: "#8c2344",
      bg: "#f9e8ed",
    },
    {
      title: "Total Events",
      value: events.length,
      icon: CalendarDays,
      color: "#a66a24",
      bg: "#fff2df",
    },
    {
      title: "Upcoming Events",
      value: events.filter(
        (event) => new Date(event.date) >= new Date()
      ).length,
      icon: Clock,
      color: "#587a61",
      bg: "#eaf3eb",
    },
  ];

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #f1dfe4",
    borderRadius: 20,
    padding: 23,
    boxShadow: "0 8px 25px rgba(76,13,34,0.05)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#fff8f6",
        color: "#35101b",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <aside
        style={{
          width: 245,
          minHeight: "100vh",
          boxSizing: "border-box",
          padding: "30px 20px",
          background: "linear-gradient(160deg, #390714, #690d29, #8e173c)",
          color: "white",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Sparkles size={25} color="#ffd4df" />
          <span
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 25,
              fontWeight: "bold",
            }}
          >
            ClubConnect
          </span>
        </div>

        <p
          style={{
            color: "#edb9c8",
            fontSize: 11,
            letterSpacing: 2,
            marginTop: 8,
            marginBottom: 45,
          }}
        >
          ADMINISTRATION
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 13,
            padding: 14,
            borderRadius: 12,
            background: "rgba(255,255,255,0.13)",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div style={{ flex: 1 }} />

        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              color: "#f5d5de",
              fontSize: 13,
            }}
          >
            <ShieldCheck size={18} />
            Administrator
          </div>

          <button
            onClick={logout}
            style={{
              marginTop: 18,
              width: "100%",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.1)",
              color: "white",
              padding: "11px 15px",
              borderRadius: 10,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 9,
            }}
          >
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: 35,
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 15,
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
              ADMIN CONTROL CENTER
            </p>

            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 34,
                margin: "8px 0",
                color: "#4b1023",
              }}
            >
              Admin Dashboard
            </h1>

            <p style={{ color: "#967782", fontSize: 14, margin: 0 }}>
              Manage and monitor your campus community.
            </p>
          </div>

          <div
            style={{
              background: "#f9e8ed",
              color: "#8c2344",
              padding: "11px 16px",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 9,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={18} />
            Admin Access
          </div>
        </header>

        <section
          style={{
            background:
              "linear-gradient(110deg, #4c0b20, #861b3c, #b64b6b)",
            borderRadius: 22,
            padding: 30,
            color: "white",
            marginBottom: 28,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "relative", zIndex: 1 }}>
            <p style={{ color: "#f5c6d2", fontSize: 13, margin: 0 }}>
              WELCOME, ADMIN!
            </p>

            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 28,
                margin: "10px 0",
              }}
            >
              Everything in one place.
            </h2>

            <p style={{ color: "#f8dce4", fontSize: 14 }}>
              Keep your campus clubs and events running smoothly.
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

        {error && (
          <div
            style={{
              background: "#f9e8ed",
              color: "#781b38",
              padding: 14,
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            {error}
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
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} style={cardStyle}>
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

        <section style={cardStyle}>
          <div style={{ marginBottom: 22 }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 24,
                margin: 0,
              }}
            >
              Club Directory
            </h2>

            <p style={{ color: "#987d87", fontSize: 13 }}>
              All clubs registered on ClubConnect.
            </p>
          </div>

          {loading ? (
            <p style={{ color: "#987d87" }}>Loading clubs...</p>
          ) : clubs.length === 0 ? (
            <p style={{ color: "#987d87" }}>No clubs found.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 17,
              }}
            >
              {clubs.map((club) => (
                <div
                  key={club._id || club.id}
                  style={{
                    border: "1px solid #f0dce2",
                    borderRadius: 16,
                    padding: 19,
                    background: "#fffdfd",
                  }}
                >
                  <div
                    style={{
                      width: 43,
                      height: 43,
                      borderRadius: 12,
                      background: "#f9e8ed",
                      color: "#8c2344",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Building2 size={21} />
                  </div>

                  <h3 style={{ color: "#57152b", marginBottom: 7 }}>
                    {club.name}
                  </h3>

                  <p style={{ color: "#987d87", fontSize: 13 }}>
                    {club.category || "Campus Club"}
                  </p>

                  <p
                    style={{
                      color: "#927783",
                      fontSize: 13,
                      lineHeight: 1.6,
                    }}
                  >
                    {club.description || "A campus community on ClubConnect."}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={{ ...cardStyle, marginTop: 25 }}>
          <div style={{ marginBottom: 22 }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 24,
                margin: 0,
              }}
            >
              Recent Events
            </h2>

            <p style={{ color: "#987d87", fontSize: 13 }}>
              Events created across campus clubs.
            </p>
          </div>

          {loading ? (
            <p style={{ color: "#987d87" }}>Loading events...</p>
          ) : events.length === 0 ? (
            <p style={{ color: "#987d87" }}>No events available.</p>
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
                      background: "#f9e8ed",
                      color: "#8c2344",
                      padding: 10,
                      borderRadius: 12,
                      display: "inline-flex",
                    }}
                  >
                    <CalendarDays size={21} />
                  </div>

                  <h3 style={{ color: "#57152b", marginBottom: 8 }}>
                    {event.title}
                  </h3>

                  <p style={{ color: "#927783", fontSize: 13 }}>
                    {event.description}
                  </p>

                  <p
                    style={{
                      color: "#795464",
                      fontSize: 13,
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
                      color: "#795464",
                      fontSize: 13,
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
          © 2026 ClubConnect · Campus Communities Together
        </p>
      </main>
    </div>
  );
}
