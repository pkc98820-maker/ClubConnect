
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Users, Sparkles } from "lucide-react";

const API_BASE_URL = "https://clubconnect-3ymx.onrender.com/api";

export default function ClubDetails() {
  const { id } = useParams();

  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClub = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/clubs/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load club details.");
        }

        setClub(data.club || data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchClub();
  }, [id]);

  if (loading) {
    return (
      <div className="club-details-page">
        <p>Loading club details...</p>
      </div>
    );
  }

  if (error || !club) {
    return (
      <div className="club-details-page">
        <h2>Club not found</h2>
        <p>{error || "This club could not be found."}</p>
        <Link to="/student-dashboard" className="club-back-button">
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const memberCount = Array.isArray(club.members)
    ? club.members.length
    : 0;

  return (
    <div className="club-details-page">
      <div className="club-details-container">
        <Link to="/student-dashboard" className="club-back-button">
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="club-details-card">
          <div className="club-details-icon">
            <Sparkles size={32} />
          </div>

          <span className="club-details-label">
            {club.category || "CAMPUS CLUB"}
          </span>

          <h1>{club.name}</h1>

          <p className="club-details-description">
            {club.description || "Welcome to our campus community!"}
          </p>

          <div className="club-details-members">
            <Users size={20} />
            <span>{memberCount} Members</span>
          </div>

          <div className="club-details-note">
            Discover your interests, connect with students, and be part of
            something exciting on campus.
          </div>
        </div>
      </div>
    </div>
  );
}
