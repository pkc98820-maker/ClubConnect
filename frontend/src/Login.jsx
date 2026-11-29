
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Mail, Lock, ArrowLeft } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token || !user) {
        throw new Error("Invalid login response from server.");
      }

      // Save login details
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Check user role
      const role = String(user.role || "")
        .toLowerCase()
        .replace(/[_\s-]/g, "");

      console.log("LOGIN USER:", user);
      console.log("USER ROLE:", user.role);

      // Redirect according to role
      if (role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else if (role === "clubhead") {
        navigate("/clubhead-dashboard", { replace: true });
      } else if (role === "student") {
        navigate("/student-dashboard", { replace: true });
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setError(`Unrecognized account role: ${user.role || "missing"}`);
      }

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back">
        <ArrowLeft size={18} /> Back to Home
      </Link>

      <div className="auth-card">
        <div className="auth-icon">
          <LogIn size={28} />
        </div>

        <p className="auth-eyebrow">WELCOME BACK</p>

        <h1>Login to ClubConnect</h1>

        <p className="auth-description">
          Sign in to explore clubs, events and your campus community.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <div className="auth-input-wrap">
            <Mail size={18} />

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Account"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
