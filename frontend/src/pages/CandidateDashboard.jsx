import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  getSavedUser,
  logoutUser,
  updateCurrentUser,
  getCurrentUser,
} from "../utils/auth";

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
  const [user, setUser] = useState(() => getSavedUser());
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    skills: "",
  });

  // Fetch current profile and applications
  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const [freshUser, applicationData] = await Promise.all([
          getCurrentUser(),
          getMyApplications(),
        ]);

        if (!ignore) {
          if (freshUser) {
            setUser(freshUser);
          }

          setApplications(applicationData.applications || []);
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

    loadDashboard();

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

  // Calculate completion from actual profile information.
  // Each completed field contributes 25%.
  const profileFields = [
    Boolean(user?.name?.trim()),
    Boolean(user?.email?.trim()),
    Boolean(user?.phone?.trim()),
    userSkills.length > 0,
  ];

  const profileCompletion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  const openProfileEditor = () => {
    setProfileForm({
      name: user?.name || "",
      phone: user?.phone || "",
      skills: userSkills.join(", "),
    });

    setProfileError("");
    setIsEditing(true);
  };

  const closeProfileEditor = () => {
    if (savingProfile) return;

    setIsEditing(false);
    setProfileError("");
  };

  const handleProfileInput = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setProfileError("");

    const name = profileForm.name.trim();
    const phone = profileForm.phone.trim();

    const skills = profileForm.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (name.length < 2 || name.length > 80) {
      setProfileError("Name must contain 2–80 characters.");
      return;
    }

    if (phone.length > 20) {
      setProfileError("Phone number cannot exceed 20 characters.");
      return;
    }

    if (skills.length > 30) {
      setProfileError("You can add a maximum of 30 skills.");
      return;
    }

    if (skills.some((skill) => skill.length > 50)) {
      setProfileError("Each skill must be 50 characters or fewer.");
      return;
    }

    // Remove duplicate skills without changing their original casing.
    const uniqueSkills = [];
    const seenSkills = new Set();

    for (const skill of skills) {
      const normalized = skill.toLowerCase();

      if (!seenSkills.has(normalized)) {
        seenSkills.add(normalized);
        uniqueSkills.push(skill);
      }
    }

    try {
      setSavingProfile(true);

      const updatedUser = await updateCurrentUser({
        name,
        phone,
        skills: uniqueSkills,
      });

      setUser(updatedUser);
      setIsEditing(false);
    } catch (err) {
      setProfileError(
        err.message || "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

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
            <h2>{profileCompletion}%</h2>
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

              <button
                type="button"
                title="Edit profile"
                aria-label="Edit profile"
                onClick={openProfileEditor}
              >
                <Settings size={18} />
              </button>
            </div>

            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <h3>{user?.name || "Candidate"}</h3>
            <p>{user?.email || ""}</p>

            {user?.phone && (
              <p>{user.phone}</p>
            )}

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
                <strong>{profileCompletion}%</strong>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-label="Profile completion"
                aria-valuenow={profileCompletion}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              className="edit-profile-btn"
              onClick={openProfileEditor}
            >
              Edit Profile
            </button>

            <button
              type="button"
              className="candidate-logout-btn"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </aside>
        </section>
      </main>

      {isEditing && (
        <div
          className="profile-edit-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeProfileEditor();
            }
          }}
        >
          <section
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
          >
            <div className="profile-edit-heading">
              <h2 id="profile-edit-title">Edit Your Profile</h2>

              <button
                type="button"
                className="profile-edit-close"
                onClick={closeProfileEditor}
                disabled={savingProfile}
                aria-label="Close profile editor"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleProfileSave}>
              <div className="profile-edit-field">
                <label htmlFor="profile-name">Full Name</label>

                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={profileForm.name}
                  onChange={handleProfileInput}
                  minLength={2}
                  maxLength={80}
                  required
                />
              </div>

              <div className="profile-edit-field">
                <label htmlFor="profile-phone">Phone Number</label>

                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={profileForm.phone}
                  onChange={handleProfileInput}
                  maxLength={20}
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="profile-edit-field">
                <label htmlFor="profile-skills">Skills</label>

                <textarea
                  id="profile-skills"
                  name="skills"
                  value={profileForm.skills}
                  onChange={handleProfileInput}
                  placeholder="JavaScript, React, Node.js, MongoDB"
                />

                <small className="profile-edit-hint">
                  Separate skills with commas. Maximum 30 skills.
                </small>
              </div>

              {profileError && (
                <p className="profile-edit-error" role="alert">
                  {profileError}
                </p>
              )}

              <div className="profile-edit-actions">
                <button
                  type="button"
                  className="profile-edit-cancel"
                  onClick={closeProfileEditor}
                  disabled={savingProfile}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-edit-save"
                  disabled={savingProfile}
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default CandidateDashboard;
