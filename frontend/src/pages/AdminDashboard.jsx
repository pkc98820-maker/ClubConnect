
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  LogOut,
  Sparkles,
  Plus,
  ShieldCheck,
  Clock,
  MapPin,
  X,
  LoaderCircle,
  CheckCircle,
  Image as ImageIcon,
  Save,
  Pencil,
} from "lucide-react";

const API = "https://clubconnect-3ymx.onrender.com/api";

const initialEventForm = {
  title: "",
  description: "",
  club: "",
  date: "",
  venue: "",
  seatLimit: "50",
  banner: "",
};

const initialClubForm = {
  name: "",
  category: "",
  description: "",
  clubHead: "",
  logo: "",
};

export default function AdminDashboard() {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [clubHeads, setClubHeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showEventForm, setShowEventForm] = useState(false);
  const [showClubForm, setShowClubForm] = useState(false);
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [creatingClub, setCreatingClub] = useState(false);

  const [eventForm, setEventForm] = useState(initialEventForm);
  const [clubForm, setClubForm] = useState(initialClubForm);

  // Image editing states
  const [editingClubId, setEditingClubId] = useState("");
  const [clubImageUrl, setClubImageUrl] = useState("");
  const [editingEventId, setEditingEventId] = useState("");
  const [eventBannerUrl, setEventBannerUrl] = useState("");
  const [savingImage, setSavingImage] = useState(false);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadClubHeads = async () => {
    try {
      const response = await fetch(`${API}/clubs/club-heads`, {
        headers,
      });

      const data = await response.json();

      if (response.ok) {
        setClubHeads(data.clubHeads || []);
      } else {
        setClubHeads([]);
      }
    } catch {
      setClubHeads([]);
    }
  };

  const loadDashboard = async () => {
    try {
      setError("");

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
        Array.isArray(clubData) ? clubData : clubData.clubs || []
      );

      setEvents(
        Array.isArray(eventData) ? eventData : eventData.events || []
      );

      await loadClubHeads();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleEventChange = (e) => {
    const { name, value } = e.target;

    setEventForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClubChange = (e) => {
    const { name, value } = e.target;

    setClubForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open or close club image editor
  const openClubImageEditor = (club) => {
    setError("");
    setSuccess("");

    if (editingClubId === club._id) {
      setEditingClubId("");
      setClubImageUrl("");
      return;
    }

    setEditingEventId("");
    setEventBannerUrl("");
    setEditingClubId(club._id);
    setClubImageUrl(club.logo || "");
  };

  // Open or close event image editor
  const openEventImageEditor = (event) => {
    setError("");
    setSuccess("");

    if (editingEventId === event._id) {
      setEditingEventId("");
      setEventBannerUrl("");
      return;
    }

    setEditingClubId("");
    setClubImageUrl("");
    setEditingEventId(event._id);
    setEventBannerUrl(event.banner || "");
  };

  // Save club logo
  const saveClubImage = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!clubImageUrl.trim()) {
      setError("Please enter a club image URL.");
      return;
    }

    try {
      setSavingImage(true);

      const response = await fetch(
        `${API}/clubs/${editingClubId}/logo`,
        {
          method: "PATCH",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            logo: clubImageUrl.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update club image.");
      }

      setSuccess("Club image updated successfully!");
      setEditingClubId("");
      setClubImageUrl("");

      await loadDashboard();
    } catch (err) {
      setError(err.message || "Unable to update club image.");
    } finally {
      setSavingImage(false);
    }
  };

  // Save event banner
  const saveEventBanner = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!eventBannerUrl.trim()) {
      setError("Please enter an event banner URL.");
      return;
    }

    try {
      setSavingImage(true);

      const response = await fetch(
        `${API}/events/${editingEventId}/banner`,
        {
          method: "PATCH",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            banner: eventBannerUrl.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update event banner.");
      }

      setSuccess("Event banner updated successfully!");
      setEditingEventId("");
      setEventBannerUrl("");

      await loadDashboard();
    } catch (err) {
      setError(err.message || "Unable to update event banner.");
    } finally {
      setSavingImage(false);
    }
  };

  const createEvent = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !eventForm.title.trim() ||
      !eventForm.description.trim() ||
      !eventForm.club ||
      !eventForm.date ||
      !eventForm.venue.trim() ||
      !eventForm.seatLimit
    ) {
      setError("Please fill all required event details.");
      return;
    }

    try {
      setCreatingEvent(true);

      const response = await fetch(`${API}/events`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...eventForm,
          title: eventForm.title.trim(),
          description: eventForm.description.trim(),
          venue: eventForm.venue.trim(),
          date: new Date(eventForm.date).toISOString(),
          seatLimit: Number(eventForm.seatLimit),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create event.");
      }

      setSuccess("Event created successfully!");
      setEventForm(initialEventForm);
      setShowEventForm(false);

      await loadDashboard();
    } catch (err) {
      setError(err.message || "Unable to create event.");
    } finally {
      setCreatingEvent(false);
    }
  };

  const createClub = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !clubForm.name.trim() ||
      !clubForm.category.trim() ||
      !clubForm.description.trim() ||
      !clubForm.clubHead
    ) {
      setError("Please fill all required club details.");
      return;
    }

    try {
      setCreatingClub(true);

      const response = await fetch(`${API}/clubs`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: clubForm.name.trim(),
          category: clubForm.category.trim(),
          description: clubForm.description.trim(),
          clubHead: clubForm.clubHead,
          logo: clubForm.logo.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create club.");
      }

      setSuccess("Club created successfully!");
      setClubForm(initialClubForm);
      setShowClubForm(false);

      await loadDashboard();
    } catch (err) {
      setError(err.message || "Unable to create club.");
    } finally {
      setCreatingClub(false);
    }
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

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    border: "1px solid #ead5dc",
    borderRadius: 10,
    outline: "none",
    background: "#fffdfd",
    color: "#35101b",
    fontSize: 14,
    fontFamily: "inherit",
  };

  const labelStyle = {
    display: "block",
    marginBottom: 7,
    color: "#6e3448",
    fontSize: 13,
    fontWeight: 700,
  };

  const buttonStyle = {
    background: "#861b3c",
    color: "white",
    border: "none",
    borderRadius: 11,
    padding: "13px 19px",
    display: "flex",
    alignItems: "center",
    gap: 9,
    fontWeight: 700,
    cursor: "pointer",
  };

  const imageButtonStyle = {
    background: "#f9e8ed",
    color: "#861b3c",
    border: "1px solid #edcbd5",
    borderRadius: 9,
    padding: "10px 13px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
  };

  const editorStyle = {
    background: "#fff8fa",
    border: "1px solid #edcbd5",
    borderRadius: 13,
    padding: 15,
    marginTop: 15,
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
            background: "linear-gradient(110deg, #4c0b20, #861b3c, #b64b6b)",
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

        {success && (
          <div
            style={{
              background: "#eaf3eb",
              color: "#356344",
              padding: 14,
              borderRadius: 12,
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
              gap: 9,
            }}
          >
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 22,
          }}
        >
          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowClubForm((previous) => !previous);
              setShowEventForm(false);
            }}
            style={buttonStyle}
          >
            {showClubForm ? <X size={18} /> : <Plus size={18} />}
            {showClubForm ? "Close Club Form" : "Create Club"}
          </button>

          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowEventForm((previous) => !previous);
              setShowClubForm(false);
            }}
            style={buttonStyle}
          >
            {showEventForm ? <X size={18} /> : <Plus size={18} />}
            {showEventForm ? "Close Event Form" : "Create Event"}
          </button>
        </div>

        {/* CREATE CLUB */}
        {showClubForm && (
          <section style={{ ...cardStyle, marginBottom: 28 }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 24,
                marginTop: 0,
              }}
            >
              Create New Club
            </h2>

            <p style={{ color: "#987d87", fontSize: 13 }}>
              Register a new campus club and assign its Club Head.
            </p>

            {clubHeads.length === 0 ? (
              <div
                style={{
                  background: "#fff2df",
                  color: "#80531d",
                  padding: 14,
                  borderRadius: 10,
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
              >
                No active Club Head accounts were found. Create or assign a
                user with the Club Head role first.
              </div>
            ) : (
              <form onSubmit={createClub}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                    gap: 18,
                    marginTop: 22,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Club Name *</label>
                    <input
                      style={inputStyle}
                      name="name"
                      value={clubForm.name}
                      onChange={handleClubChange}
                      placeholder="e.g. Photography Club"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Category *</label>
                    <input
                      style={inputStyle}
                      name="category"
                      value={clubForm.category}
                      onChange={handleClubChange}
                      placeholder="e.g. Arts & Photography"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Select Club Head *</label>
                    <select
                      style={inputStyle}
                      name="clubHead"
                      value={clubForm.clubHead}
                      onChange={handleClubChange}
                      required
                    >
                      <option value="">Choose a Club Head</option>
                      {clubHeads.map((head) => (
                        <option key={head._id} value={head._id}>
                          {head.name} ({head.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Club Logo/Image URL</label>
                    <input
                      style={inputStyle}
                      type="url"
                      name="logo"
                      value={clubForm.logo}
                      onChange={handleClubChange}
                      placeholder="https://example.com/club-image.jpg"
                    />
                  </div>

                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={labelStyle}>Club Description *</label>
                    <textarea
                      style={{
                        ...inputStyle,
                        minHeight: 105,
                        resize: "vertical",
                      }}
                      name="description"
                      value={clubForm.description}
                      onChange={handleClubChange}
                      placeholder="Describe the club and its activities..."
                      required
                    />
                  </div>
                </div>

                {clubForm.logo && (
                  <div style={{ marginTop: 18 }}>
                    <label style={labelStyle}>Image Preview</label>
                    <img
                      src={clubForm.logo}
                      alt="Club logo preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      style={{
                        width: 120,
                        height: 100,
                        objectFit: "cover",
                        borderRadius: 12,
                        border: "1px solid #ead5dc",
                      }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={creatingClub}
                  style={{
                    ...buttonStyle,
                    marginTop: 22,
                    opacity: creatingClub ? 0.7 : 1,
                  }}
                >
                  {creatingClub ? (
                    <LoaderCircle size={18} />
                  ) : (
                    <Plus size={18} />
                  )}
                  {creatingClub ? "Creating..." : "Save Club"}
                </button>
              </form>
            )}
          </section>
        )}

        {/* CREATE EVENT */}
        {showEventForm && (
          <section style={{ ...cardStyle, marginBottom: 28 }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 24,
                marginTop: 0,
              }}
            >
              Create New Event
            </h2>

            <p style={{ color: "#987d87", fontSize: 13 }}>
              Add an event to your campus calendar.
            </p>

            {clubs.length === 0 ? (
              <p style={{ color: "#8c2344" }}>
                No clubs are available. Create a club first.
              </p>
            ) : (
              <form onSubmit={createEvent}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                    gap: 18,
                    marginTop: 22,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Event Title *</label>
                    <input
                      style={inputStyle}
                      name="title"
                      value={eventForm.title}
                      onChange={handleEventChange}
                      placeholder="e.g. AI & Machine Learning Seminar"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Select Club *</label>
                    <select
                      style={inputStyle}
                      name="club"
                      value={eventForm.club}
                      onChange={handleEventChange}
                      required
                    >
                      <option value="">Choose a club</option>
                      {clubs.map((club) => (
                        <option key={club._id} value={club._id}>
                          {club.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Event Date & Time *</label>
                    <input
                      style={inputStyle}
                      type="datetime-local"
                      name="date"
                      value={eventForm.date}
                      onChange={handleEventChange}
                      min={new Date(
                        Date.now() - new Date().getTimezoneOffset() * 60000
                      ).toISOString().slice(0, 16)}
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Venue *</label>
                    <input
                      style={inputStyle}
                      name="venue"
                      value={eventForm.venue}
                      onChange={handleEventChange}
                      placeholder="e.g. Seminar Hall"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Seat Limit *</label>
                    <input
                      style={inputStyle}
                      type="number"
                      name="seatLimit"
                      min="1"
                      value={eventForm.seatLimit}
                      onChange={handleEventChange}
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Banner Image URL (Optional)</label>
                    <input
                      style={inputStyle}
                      type="url"
                      name="banner"
                      value={eventForm.banner}
                      onChange={handleEventChange}
                      placeholder="https://example.com/banner.jpg"
                    />
                  </div>

                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={labelStyle}>Event Description *</label>
                    <textarea
                      style={{
                        ...inputStyle,
                        minHeight: 105,
                        resize: "vertical",
                      }}
                      name="description"
                      value={eventForm.description}
                      onChange={handleEventChange}
                      placeholder="Describe the event..."
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creatingEvent}
                  style={{
                    ...buttonStyle,
                    marginTop: 22,
                    opacity: creatingEvent ? 0.7 : 1,
                  }}
                >
                  {creatingEvent ? (
                    <LoaderCircle size={18} />
                  ) : (
                    <Plus size={18} />
                  )}
                  {creatingEvent ? "Creating..." : "Save Event"}
                </button>
              </form>
            )}
          </section>
        )}

        {/* DASHBOARD STATS */}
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

        {/* CLUB DIRECTORY */}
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
                  {club.logo ? (
                    <img
                      src={club.logo}
                      alt={`${club.name} logo`}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      style={{
                        width: "100%",
                        height: 135,
                        objectFit: "cover",
                        borderRadius: 12,
                        marginBottom: 12,
                      }}
                    />
                  ) : (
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
                  )}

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

                  <button
                    type="button"
                    style={imageButtonStyle}
                    onClick={() => openClubImageEditor(club)}
                  >
                    <Pencil size={14} />
                    {editingClubId === club._id ? "Close Editor" : "Change Club Image"}
                  </button>

                  {editingClubId === club._id && (
                    <form onSubmit={saveClubImage} style={editorStyle}>
                      <label style={labelStyle}>Club Image URL</label>

                      <input
                        type="url"
                        value={clubImageUrl}
                        onChange={(e) => setClubImageUrl(e.target.value)}
                        placeholder="https://example.com/club-photo.jpg"
                        style={inputStyle}
                        required
                      />

                      {clubImageUrl && (
                        <img
                          src={clubImageUrl}
                          alt="New club preview"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          onLoad={(e) => {
                            e.currentTarget.style.display = "block";
                          }}
                          style={{
                            width: "100%",
                            height: 130,
                            objectFit: "cover",
                            borderRadius: 10,
                            marginTop: 12,
                          }}
                        />
                      )}

                      <button
                        type="submit"
                        disabled={savingImage}
                        style={{
                          ...buttonStyle,
                          marginTop: 13,
                          width: "100%",
                          justifyContent: "center",
                          opacity: savingImage ? 0.7 : 1,
                        }}
                      >
                        {savingImage ? (
                          <LoaderCircle size={17} />
                        ) : (
                          <Save size={17} />
                        )}
                        {savingImage ? "Saving..." : "Save Club Image"}
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RECENT EVENTS */}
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
                  {event.banner ? (
                    <img
                      src={event.banner}
                      alt={event.title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      style={{
                        width: "100%",
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 12,
                        marginBottom: 12,
                      }}
                    />
                  ) : (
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
                  )}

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
                      ? new Date(event.date).toLocaleString("en-IN")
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

                  <button
                    type="button"
                    style={imageButtonStyle}
                    onClick={() => openEventImageEditor(event)}
                  >
                    <ImageIcon size={14} />
                    {editingEventId === event._id ? "Close Editor" : "Change Event Banner"}
                  </button>

                  {editingEventId === event._id && (
                    <form onSubmit={saveEventBanner} style={editorStyle}>
                      <label style={labelStyle}>Event Banner URL</label>

                      <input
                        type="url"
                        value={eventBannerUrl}
                        onChange={(e) => setEventBannerUrl(e.target.value)}
                        placeholder="https://example.com/event-banner.jpg"
                        style={inputStyle}
                        required
                      />

                      {eventBannerUrl && (
                        <img
                          src={eventBannerUrl}
                          alt="New event banner preview"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          onLoad={(e) => {
                            e.currentTarget.style.display = "block";
                          }}
                          style={{
                            width: "100%",
                            height: 130,
                            objectFit: "cover",
                            borderRadius: 10,
                            marginTop: 12,
                          }}
                        />
                      )}

                      <button
                        type="submit"
                        disabled={savingImage}
                        style={{
                          ...buttonStyle,
                          marginTop: 13,
                          width: "100%",
                          justifyContent: "center",
                          opacity: savingImage ? 0.7 : 1,
                        }}
                      >
                        {savingImage ? (
                          <LoaderCircle size={17} />
                        ) : (
                          <Save size={17} />
                        )}
                        {savingImage ? "Saving..." : "Save Event Banner"}
                      </button>
                    </form>
                  )}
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
