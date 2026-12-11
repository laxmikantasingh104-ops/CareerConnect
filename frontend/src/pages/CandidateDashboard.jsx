
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getSavedUser, logoutUser } from "../utils/auth";
import { getMyApplications } from "../utils/applicationApi";

import {
  UserRound,
  Briefcase,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Settings,
  MapPin,
  ArrowRight,
} from "lucide-react";

import "./CandidateDashboard.css";

function CandidateDashboard() {
  const user = getSavedUser();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch real applications from MongoDB
  useEffect(() => {
    let ignore = false;

    const fetchApplications = async () => {
      try {
        setError("");

        const data = await getMyApplications();

        if (!ignore) {
          setApplications(data.applications || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.message || "Unable to load your applications."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      ignore = true;
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  const userSkills = Array.isArray(user?.skills)
    ? user.skills
    : [];

  const reviewingCount = applications.filter(
    (application) =>
      application.status === "Reviewing" ||
      application.status === "Pending"
  ).length;

  const acceptedCount = applications.filter(
    (application) => application.status === "Accepted"
  ).length;

  const getStatusIcon = (status) => {
    if (status === "Accepted" || status === "Shortlisted") {
      return <CheckCircle2 />;
    }

    if (status === "Rejected") {
      return <XCircle />;
    }

    return <Clock />;
  };

  const getStatusClass = (status) => {
    if (status === "Reviewing") return "under-review";

    if (status === "Shortlisted" || status === "Accepted") {
      return "accepted";
    }

    if (status === "Rejected") return "rejected";

    return "pending";
  };

  const getAppliedDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="candidate-dashboard">
      <aside className="candidate-sidebar">
        <Link to="/" className="candidate-logo">
          <Briefcase size={22} /> CareerConnect
        </Link>

        <p className="sidebar-label">MENU</p>

        <Link to="/candidate-dashboard" className="sidebar-link active">
          <UserRound size={19} /> Dashboard
        </Link>

        <Link to="/jobs" className="sidebar-link">
          <Briefcase size={19} /> Find Jobs
        </Link>

        <a href="#applications" className="sidebar-link">
          <FileText size={19} /> My Applications
        </a>

        <a href="#profile" className="sidebar-link">
          <Settings size={19} /> My Profile
        </a>

        <div className="sidebar-bottom">
          <div className="candidate-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <strong>{user?.name || "Candidate"}</strong>
            <span>{user?.role || "candidate"}</span>
          </div>
        </div>
      </aside>

      <main className="candidate-main">
        <header className="candidate-header">
          <div>
            <span className="candidate-eyebrow">
              CANDIDATE PORTAL
            </span>

            <h1>
              Welcome back, {user?.name?.split(" ")[0] || "Candidate"}!
            </h1>

            <p>
              Track your progress and manage your career journey.
            </p>
          </div>

          <Link to="/jobs" className="browse-jobs-btn">
            Browse Jobs <ArrowRight size={16} />
          </Link>
        </header>

        <section className="candidate-stats">
          <div className="candidate-stat-card">
            <span className="stat-icon blue">
              <Briefcase />
            </span>
            <p>Total Applications</p>
            <h2>{loading ? "..." : applications.length}</h2>
          </div>

          <div className="candidate-stat-card">
            <span className="stat-icon orange">
              <Clock />
            </span>
            <p>Pending / Reviewing</p>
            <h2>{loading ? "..." : reviewingCount}</h2>
          </div>

          <div className="candidate-stat-card">
            <span className="stat-icon green">
              <CheckCircle2 />
            </span>
            <p>Accepted</p>
            <h2>{loading ? "..." : acceptedCount}</h2>
          </div>

          <div className="candidate-stat-card">
            <span className="stat-icon purple">
              <FileText />
            </span>
            <p>Profile Completion</p>
            <h2>75%</h2>
          </div>
        </section>

        <section className="candidate-content-grid">
          <div className="applications-panel" id="applications">
            <div className="panel-heading">
              <div>
                <h2>My Applications</h2>
                <p>
                  Track the status of your job applications.
                </p>
              </div>

              <Link to="/jobs">Find More Jobs</Link>
            </div>

            <div className="application-list">
              {loading ? (
                <div className="application-placeholder">
                  Loading your applications...
                </div>
              ) : error ? (
                <div className="application-placeholder">
                  <p role="alert" style={{ color: "#dc2626" }}>
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </button>
                </div>
              ) : applications.length === 0 ? (
                <div className="application-placeholder">
                  <Briefcase size={32} />
                  <h3>No applications yet</h3>
                  <p>
                    Explore available jobs and submit your first application.
                  </p>

                  <Link to="/jobs" className="browse-jobs-btn">
                    Find Jobs <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                applications.map((application) => {
                  const job = application.job;

                  return (
                    <article
                      className="application-item"
                      key={application._id}
                    >
                      <div className="application-icon">
                        <Briefcase size={22} />
                      </div>

                      <div className="application-info">
                        <h3>
                          {job?.title || "Job no longer available"}
                        </h3>

                        <strong>
                          {job?.company || "Company unavailable"}
                        </strong>

                        {job?.location && (
                          <span>
                            <MapPin size={14} />
                            {job.location}
                          </span>
                        )}

                        <small>
                          Applied: {getAppliedDate(application.createdAt)}
                        </small>
                      </div>

                      <div
                        className={`application-status ${getStatusClass(
                          application.status
                        )}`}
                      >
                        {getStatusIcon(application.status)}
                        {application.status}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>

          <aside className="profile-panel" id="profile">
            <div className="profile-heading">
              <h2>My Profile</h2>

              <button title="Edit profile">
                <Settings size={18} />
              </button>
            </div>

            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <h3>{user?.name || "Candidate"}</h3>
            <p>{user?.email || ""}</p>

            <div className="profile-divider" />

            <strong className="skills-heading">My Skills</strong>

            <div className="skills-list">
              {userSkills.length > 0 ? (
                userSkills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))
              ) : (
                <span>No skills added yet</span>
              )}
            </div>

            <div className="profile-completion">
              <div>
                <span>Profile Completion</span>
                <strong>75%</strong>
              </div>

              <div className="progress-track">
                <span />
              </div>
            </div>

            <button className="edit-profile-btn">
              Edit Profile
            </button>

            <button
              className="candidate-logout-btn"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default CandidateDashboard;
