
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Routes, Route, Link } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import StudentDashboard from "./pages/StudentDashboard";
import ClubDetails from "./pages/ClubDetails";
import AdminDashboard from "./pages/AdminDashboard";
import ClubHeadDashboard from "./pages/ClubHeadDashboard";

import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  Sparkles,
  CalendarDays,
  Users,
  Heart,
  Camera,
  BriefcaseBusiness,
  Globe,
  Music,
  Palette,
  Code,
  Star
} from "lucide-react";

import "./App.css";

const API_BASE_URL = "https://clubconnect-3ymx.onrender.com/api";

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

const clubImages = [
  photo("photo-1513364776144-60967b0f800f"),
  photo("photo-1518770660439-4636190af475"),
  photo("photo-1516280440614-37939bbacd81")
];

const eventImages = [
  photo("photo-1492684223066-81342ee5ff30"),
  photo("photo-1504384308090-c894fdcc538d"),
  photo("photo-1506157786151-b8491531f063")
];

const clubColors = ["pink", "lavender", "peach"];

const heroModels = [
  {
    image: photo("photo-1534528741775-53994a69daeb"),
    alt: "Fashion portrait of a woman"
  },
  {
    image: photo("photo-1524504388940-b1c1722653e1"),
    alt: "Editorial portrait of a woman"
  },
  {
    image: photo("photo-1529139574466-a303027c1d8b"),
    alt: "Fashion model portrait"
  }
];

const demoClubs = [
  {
    _id: "demo-creative",
    name: "Creative Canvas",
    category: "Arts & Design",
    members: []
  },
  {
    _id: "demo-tech",
    name: "Tech Titans",
    category: "Technology",
    members: []
  },
  {
    _id: "demo-melody",
    name: "Melody Makers",
    category: "Music & Culture",
    members: []
  }
];

const demoEvents = [
  {
    _id: "demo-event-1",
    title: "The Creative Fest",
    date: "2026-12-20T10:00:00",
    venue: "Main Auditorium",
    club: { category: "Arts & Culture" }
  },
  {
    _id: "demo-event-2",
    title: "Code Beyond",
    date: "2026-12-22T10:00:00",
    venue: "Seminar Hall",
    club: { category: "Technology" }
  },
  {
    _id: "demo-event-3",
    title: "Rhythm Night",
    date: "2026-12-25T17:00:00",
    venue: "Open Air Stage",
    club: { category: "Music" }
  }
];

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeModel, setActiveModel] = useState(0);

  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setApiError("");

        const [clubsResponse, eventsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/clubs`),
          fetch(`${API_BASE_URL}/events`)
        ]);

        if (!clubsResponse.ok || !eventsResponse.ok) {
          throw new Error("Unable to load clubs or events");
        }

        const clubsData = await clubsResponse.json();
        const eventsData = await eventsResponse.json();

        setClubs(clubsData.clubs || []);
        setEvents(eventsData.events || []);

      } catch (error) {
        console.error("API Error:", error);
        setApiError("Unable to connect to the server. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const modelTimer = window.setInterval(() => {
      setActiveModel((current) => (current + 1) % heroModels.length);
    }, 3500);

    return () => window.clearInterval(modelTimer);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const formatDate = (date) => {
    if (!date) return "Date to be announced";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date to be announced";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).toUpperCase();
  };

  const getClubIcon = (category = "") => {
    const value = category.toLowerCase();

    if (value.includes("art") || value.includes("design")) {
      return Palette;
    }

    if (value.includes("music") || value.includes("culture")) {
      return Music;
    }

    return Code;
  };

  const displayClubs = [
    ...clubs,
    ...demoClubs.filter(
      (demo) => !clubs.some((club) => club.name === demo.name)
    )
  ].slice(0, Math.max(3, clubs.length));

  const displayEvents = [
    ...events,
    ...demoEvents.filter(
      (demo) => !events.some((event) => event.title === demo.title)
    )
  ].slice(0, Math.max(3, events.length));

  return (
    <div className="website">

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#home" className="logo" onClick={closeMenu}>
          <span className="logo-icon">
            <Sparkles size={20} />
          </span>
          <span>
            club<span className="logo-highlight">connect.</span>
          </span>
        </a>

        <div className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#clubs" onClick={closeMenu}>Explore Clubs</a>
          <a href="#events" onClick={closeMenu}>Events</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="nav-login">
            Login
          </Link>

          <Link to="/signup" className="nav-join">
            Join Community <ArrowRight size={16} />
          </Link>
        </div>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-content">

            <motion.div
              className="eyebrow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Sparkles size={15} /> YOUR CAMPUS, YOUR COMMUNITY
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              Find your people.
              <br />
              <span>Find your passion.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              A little world of big possibilities. Discover campus clubs,
              meet like-minded people, and make memories that stay forever.
            </motion.p>

            <motion.div
              className="hero-buttons"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
            >
              <a href="#clubs" className="primary-btn">
                Discover Clubs <ArrowRight size={18} />
              </a>

              <a href="#events" className="secondary-btn">
                Explore Events <ArrowUpRight size={18} />
              </a>
            </motion.div>

            <div className="hero-social-proof">
              <div className="avatar-stack">
                <img src={photo("photo-1534528741775-53994a69daeb")} alt="Student" />
                <img src={photo("photo-1500648767791-00dcc994a43e")} alt="Student" />
                <img src={photo("photo-1531123897727-8f129e1688ce")} alt="Student" />
                <span>+</span>
              </div>

              <div>
                <strong>1,200+ students</strong>
                <small>already finding their vibe</small>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeModel}
                  className="hero-model-image"
                  src={heroModels[activeModel].image}
                  alt={heroModels[activeModel].alt}
                  initial={{ opacity: 0, scale: 1.035, x: 18 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.985, x: -18 }}
                  transition={{
                    duration: 0.75,
                    ease: "easeInOut"
                  }}
                />
              </AnimatePresence>

              <div className="hero-model-counter">
                {String(activeModel + 1).padStart(2, "0")}
                {" "}
                <span>/</span> 03
              </div>
            </div>

            <div className="floating-card card-event">
              <div className="floating-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <small>UP NEXT</small>
                <strong>Campus Fest '26</strong>
                <span>15 December · 10 AM</span>
              </div>
            </div>

            <div className="floating-card card-community">
              <div className="community-icon">
                <Heart size={20} fill="currentColor" />
              </div>
              <div>
                <strong>Good vibes only!</strong>
                <span>Find your community</span>
              </div>
            </div>

            <div className="hero-decoration decoration-one">✳</div>
            <div className="hero-decoration decoration-two">✿</div>
          </div>

          <div className="hero-bottom-note">
            <span>01 / 04</span>
            <div></div>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </section>

        {/* STATS SECTION */}
        <motion.section
          className="stats-section"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <div className="stat-item">
            <strong>{clubs.length}<span>+</span></strong>
            <small>ACTIVE CLUBS</small>
          </div>

          <div className="stat-item">
            <strong>1.2<span>K</span></strong>
            <small>HAPPY STUDENTS</small>
          </div>

          <div className="stat-item">
            <strong>{events.length}<span>+</span></strong>
            <small>UPCOMING EVENTS</small>
          </div>

          <div className="stat-item">
            <strong>100<span>%</span></strong>
            <small>GOOD MEMORIES</small>
          </div>
        </motion.section>

        {/* ABOUT SECTION */}
        <motion.section
          className="about-section section-padding"
          id="about"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <div className="about-image">
            <img
              src={photo("photo-1529156069898-49953e39b3ac")}
              alt="Friends together"
            />

            <div className="about-image-note">
              <Sparkles size={19} />
              <span>Make every moment count</span>
            </div>
          </div>

          <div className="about-content">
            <span className="section-label">A LITTLE ABOUT US</span>

            <h2>
              College is more than just <em>classrooms.</em>
            </h2>

            <p>
              It's about finding your people, discovering what makes you
              excited, and creating stories you'll tell for years.
            </p>

            <p>
              ClubConnect brings every campus community together in one place.
              Find a club that feels like you, join exciting events, and let
              your college journey become unforgettable.
            </p>

            <a href="#clubs" className="text-link">
              Get to know us <ArrowUpRight size={18} />
            </a>
          </div>
        </motion.section>

        {/* CLUBS SECTION */}
        <motion.section
          className="clubs-section section-padding"
          id="clubs"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <div className="section-heading">
            <div>
              <span className="section-label">FIND YOUR PEOPLE</span>
              <h2>There's a club for <em>everyone.</em></h2>
            </div>

            <a href="#join" className="view-all">
              Explore all clubs <ArrowUpRight size={18} />
            </a>
          </div>

          <div className="clubs-grid">
            {loading && <p>Loading clubs...</p>}
            {!loading && apiError && <p>{apiError}</p>}

            {!loading && displayClubs.map((club, index) => {
              const Icon = getClubIcon(club.category);
              const image = clubImages[index % clubImages.length];

              const memberCount = Array.isArray(club.members)
                ? club.members.length
                : 0;

              return (
                <motion.article
                  className={`club-card ${clubColors[index % clubColors.length]}`}
                  key={club._id}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.12
                  }}
                >
                  <div className="club-image">
                    <img src={image} alt={club.name} />
                    <span className="club-icon">
                      <Icon size={20} />
                    </span>
                  </div>

                  <div className="club-info">
                    <span>{club.category || "CAMPUS CLUB"}</span>
                    <h3>{club.name}</h3>

                    <div className="club-bottom">
                      <small>
                        <Users size={15} />
                        {memberCount}+ Members
                      </small>

                      <a href="#join" aria-label={`Explore ${club.name}`}>
                        <ArrowUpRight size={20} />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </motion.section>

        {/* QUOTE SECTION */}
        <motion.section
          className="quote-section"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <span className="quote-star">✳</span>
          <span className="section-label">MORE THAN A CLUB</span>

          <h2>
            Find your spark.
            <br />
            <em>Make your mark.</em>
          </h2>

          <p>Your next favourite memory is just one hello away.</p>
        </motion.section>

        {/* EVENTS SECTION */}
        <motion.section
          className="events-section section-padding"
          id="events"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <div className="section-heading">
            <div>
              <span className="section-label">SAVE YOUR SPOT</span>
              <h2>Little moments, <em>big memories.</em></h2>
            </div>

            <a href="#join" className="view-all">
              All events <ArrowUpRight size={18} />
            </a>
          </div>

          <div className="events-grid">
            {loading && <p>Loading events...</p>}
            {!loading && apiError && <p>{apiError}</p>}

            {!loading && displayEvents.map((event, index) => {
              const image = eventImages[index % eventImages.length];

              return (
                <motion.article
                  className="event-card"
                  key={event._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.12
                  }}
                >
                  <div className="event-image">
                    <img src={image} alt={event.title} />
                    <span className="event-date">
                      {formatDate(event.date)}
                    </span>
                  </div>

                  <div className="event-info">
                    <span>
                      {event.club?.category || "CAMPUS EVENT"}
                    </span>

                    <h3>{event.title}</h3>

                    <p>
                      <Globe size={15} />
                      {event.venue || "Venue to be announced"}
                    </p>

                    <a href="#join" className="event-link">
                      Discover event <ArrowUpRight size={17} />
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </motion.section>

        {/* JOIN SECTION */}
        <motion.section
          className="join-section section-padding"
          id="join"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75 }}
        >
          <div className="join-card">
            <div className="join-decoration">✿</div>

            <div className="join-content">
              <span className="section-label">
                YOUR STORY STARTS HERE
              </span>

              <h2>
                Ready to find your <em>tribe?</em>
              </h2>

              <p>
                Come as you are. There's a place for you here.
              </p>

              <Link to="/signup" className="join-button">
                Let's get started <ArrowRight size={18} />
              </Link>
            </div>

            <div className="join-visual">
              <img
                src={photo("photo-1527529482837-4698179dc6ce")}
                alt="Friends celebrating together"
              />

              <div className="join-sticker">
                <Star size={18} fill="currentColor" />
                YOU BELONG HERE
              </div>
            </div>
          </div>
        </motion.section>

      </main>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="logo">
              <span className="logo-icon">
                <Sparkles size={20} />
              </span>

              <span>
                club<span className="logo-highlight">connect.</span>
              </span>
            </a>

            <p>
              Bringing campus communities closer, one connection at a time.
            </p>
          </div>

          <div className="footer-links">
            <strong>EXPLORE</strong>
            <a href="#about">About us</a>
            <a href="#clubs">Clubs</a>
            <a href="#events">Events</a>
          </div>

          <div className="footer-links">
            <strong>GET INVOLVED</strong>
            <Link to="/signup">Join a club</Link>
            <a href="#events">Upcoming events</a>
            <a href="#contact">Contact us</a>
          </div>

          <div className="footer-social">
            <strong>FOLLOW THE VIBE</strong>

            <div className="social-icons">
              <a href="#contact" aria-label="Instagram">
                <Camera />
              </a>

              <a href="#contact" aria-label="Community">
                <Globe />
              </a>

              <a href="#contact" aria-label="Professional network">
                <BriefcaseBusiness />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 ClubConnect. Made with ♡ for campus life.</span>
          <span>MADE FOR THE MEMORIES.</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/student-dashboard" element={<StudentDashboard />} />
      <Route path="/clubs/:id" element={<ClubDetails />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/clubhead-dashboard" element={<ClubHeadDashboard />} />
    </Routes>
  );
}
