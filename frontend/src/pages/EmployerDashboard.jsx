
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  Eye,
  Plus,
  MapPin,
  Calendar,
  Trash2,
  X,
  Building2,
  Clock,
  Download,
  FileText,
  LogOut,
} from "lucide-react";

import { logoutUser } from "../utils/auth";

import {
  getMyJobs,
  createJob as createJobRequest,
  deleteJob as deleteJobRequest,
} from "../utils/jobApi";

import {
  getEmployerApplications,
  updateApplicationStatus as updateApplicationStatusRequest,
  downloadApplicationResume,
} from "../utils/applicationApi";

import "./EmployerDashboard.css";

const getPostedDate = (createdAt) => {
  if (!createdAt) return "Recently posted";

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) return "Recently posted";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function EmployerDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
  logoutUser();
  navigate("/login", { replace: true });
 };
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    location: "",
    salary: "",
    category: "Development",
    description: "",
  });

  // Load jobs belonging to the logged-in employer
  useEffect(() => {
    let ignore = false;

    const fetchJobs = async () => {
      try {
        setError("");

        const data = await getMyJobs();

        if (!ignore) {
          setJobs(data.jobs || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load your jobs.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => {
      ignore = true;
    };
  }, []);

  // Refresh existing browser-based application data
  // Load applications belonging to this employer from MongoDB
  useEffect(() => {
    let ignore = false;

    const fetchApplications = async () => {
      try {
        const data = await getEmployerApplications();

        if (!ignore) {
          setApplications(data.applications || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.message || "Unable to load employer applications."
          );
        }
      } finally {
        if (!ignore) {
          setApplicationsLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      ignore = true;
    };
  }, []);

  // Publish a job to MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const jobData = {
        title: form.title.trim(),
        type: form.type,
        location: form.location.trim(),
        salary: form.salary.trim() || "Not disclosed",
        category: form.category,
        description: form.description.trim(),
      };

      const data = await createJobRequest(jobData);

      setJobs((previousJobs) => [
        data.job,
        ...previousJobs,
      ]);

      setForm({
        title: "",
        type: "Internship",
        location: "",
        salary: "",
        category: "Development",
        description: "",
      });

      setShowForm(false);
      setSuccess("Job published successfully!");
    } catch (err) {
      setError(err.message || "Unable to publish job.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete a job from MongoDB
  const handleDeleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteJobRequest(id);

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job._id !== id)
      );

      if (selectedJob?._id === id) {
        setSelectedJob(null);
      }

      setSuccess("Job deleted successfully!");
    } catch (err) {
      setError(err.message || "Unable to delete job.");
    } finally {
      setDeletingId(null);
    }
  };

 // Get applications belonging to a particular job
const getJobApplications = (jobId) => {
  return applications.filter(
    (app) => String(app.job?._id) === String(jobId)
  );
};

// Update application status through the backend
const handleStatusChange = async (applicationId, newStatus) => {
  try {
    setError("");
    setSuccess("");

    await updateApplicationStatusRequest(
      applicationId,
      newStatus
    );

    setApplications((previousApplications) =>
      previousApplications.map((app) =>
        app._id === applicationId
          ? { ...app, status: newStatus }
          : app
      )
    );

    setSuccess("Application status updated successfully.");
  } catch (err) {
    setError(err.message || "Unable to update application status.");
  }
};

// Download resume securely through the backend
const handleResumeDownload = async (application) => {
  try {
    setDownloadingId(application._id);
    setError("");

    await downloadApplicationResume(
      application._id,
      application.resumeOriginalName || "candidate-resume"
    );
  } catch (err) {
    setError(err.message || "Unable to download resume.");
  } finally {
    setDownloadingId(null);
  }
};

  const totalApplicants = applications.length;

  return (
    <div className="employer-dashboard">

      {/* SIDEBAR */}
      <aside className="employer-sidebar">

        <div className="employer-brand">
          <Briefcase size={25} />
          <span>CareerConnect</span>
        </div>

        <p className="sidebar-label">EMPLOYER MENU</p>

        <a href="#overview" className="employer-nav active">
          <Eye size={19} /> Overview
        </a>

        <a href="#posted-jobs" className="employer-nav">
          <Briefcase size={19} /> My Jobs
        </a>

        <a href="#applicants" className="employer-nav">
          <Users size={19} /> Applicants
        </a>

        <div className="employer-sidebar-bottom">
          <Building2 size={22} />
          <div>
            <strong>Company Account</strong>
            <small>Employer Portal</small>
          </div>
        </div>
        <button
                type="button"
                className="employer-logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={19} />
                <span>Logout</span>
              </button>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="employer-main">

        {/* HEADER */}
        <header className="employer-header" id="overview">

          <div>
            <span className="employer-eyebrow">
              EMPLOYER PORTAL
            </span>

            <h1>Welcome back, Employer!</h1>

            <p>
              Manage your job postings and discover great talent.
            </p>
          </div>

          <button
            className="create-job-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm(true);
            }}
          >
            <Plus size={19} /> Post a Job
          </button>

        </header>

        {/* FEEDBACK MESSAGES */}
        {error && (
          <div role="alert" className="dashboard-message error-message">
            {error}
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div role="status" className="dashboard-message success-message">
            {success}
            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="employer-stats">

          <div className="employer-stat-card">
            <div className="stat-icon blue">
              <Briefcase />
            </div>

            <span>Active Jobs</span>
            <h2>{jobs.filter((job) => job.status === "Active").length}</h2>
          </div>

          <div className="employer-stat-card">
            <div className="stat-icon orange">
              <Users />
            </div>

            <span>Total Applicants</span>
            <h2>{totalApplicants}</h2>
          </div>

          <div className="employer-stat-card">
            <div className="stat-icon green">
              <Eye />
            </div>

            <span>Job Views</span>
            <h2>—</h2>
          </div>

          <div className="employer-stat-card">
            <div className="stat-icon purple">
              <Calendar />
            </div>

            <span>Total Job Posts</span>
            <h2>{jobs.length}</h2>
          </div>

        </section>

        {/* JOB POSTINGS */}
        <section
          className="employer-jobs-section"
          id="posted-jobs"
        >

          <div className="employer-section-heading">

            <div>
              <h2>My Job Postings</h2>
              <p>
                Manage and track your published opportunities.
              </p>
            </div>

            <button
              className="text-post-btn"
              onClick={() => {
                setError("");
                setSuccess("");
                setShowForm(true);
              }}
            >
              <Plus size={17} /> Add New Job
            </button>

          </div>

          <div className="employer-job-list">

            {loading ? (
              <div className="no-employer-jobs">
                <Clock size={35} />
                <h3>Loading your jobs...</h3>
              </div>
            ) : jobs.length === 0 ? (
              <div className="no-employer-jobs">
                <Briefcase size={35} />
                <h3>No jobs posted yet</h3>
                <p>
                  Start hiring by publishing your first job opening.
                </p>
              </div>
            ) : (
              jobs.map((job) => {
                const jobApplicants = getJobApplications(job._id);

                return (
                  <div
                    className="employer-job-card"
                    key={job._id}
                  >

                    <div className="employer-job-icon">
                      <Briefcase size={23} />
                    </div>

                    <div className="employer-job-details">
                      <h3>{job.title}</h3>

                      <div className="employer-job-meta">

                        <span>
                          <MapPin size={14} />
                          {job.location}
                        </span>

                        <span>
                          <Clock size={14} />
                          {job.type}
                        </span>

                        <span>
                          <Calendar size={14} />
                          {getPostedDate(job.createdAt)}
                        </span>

                      </div>
                    </div>

                    <div className="employer-applicants">
                      <Users size={17} />
                      <strong>{jobApplicants.length}</strong>
                      <span>Applicants</span>
                    </div>

                    <span className="job-active-status">
                      {job.status}
                    </span>

                    <button
                      className="applicant-view-btn"
                      onClick={() => {
                        setSelectedJob(job);

                        setTimeout(() => {
                          document
                            .getElementById("applicants")
                            ?.scrollIntoView({
                              behavior: "smooth",
                            });
                        }, 100);
                      }}
                    >
                      View Applicants
                    </button>

                    <button
                      className="delete-job-btn"
                      onClick={() => handleDeleteJob(job._id)}
                      disabled={deletingId === job._id}
                      title="Delete job"
                    >
                      {deletingId === job._id
                        ? <Clock size={17} />
                        : <Trash2 size={17} />}
                    </button>

                  </div>
                );
              })
            )}

          </div>

        </section>

        {/* APPLICANT MANAGEMENT - TEMPORARILY USING EXISTING LOCAL STORAGE */}
        {selectedJob && (
          <section
            className="applicant-panel"
            id="applicants"
          >

            <div className="employer-section-heading">

              <div>
                <h2>Applicants</h2>
                <p>{selectedJob.title}</p>
              </div>

              <button
                className="close-applicants-btn"
                onClick={() => setSelectedJob(null)}
                title="Close applicants"
              >
                <X size={19} />
              </button>

            </div>

            <div className="applicant-list">

              {applicationsLoading ? (
  <div className="applicant-placeholder">
    <Clock size={32} />
    <h3>Loading applicants...</h3>
  </div>
) : getJobApplications(selectedJob._id).length === 0 ? (
  <div className="applicant-placeholder">
    <Users size={32} />
    <h3>No applications received</h3>
    <p>
      Applications submitted for this job will appear here.
    </p>
  </div>
) : (
  getJobApplications(selectedJob._id).map((app) => (
    <div
      className="applicant-card"
      key={app._id}
    >
      <div className="applicant-info">
        <div className="applicant-avatar">
          {app.candidate?.name?.charAt(0).toUpperCase() || "C"}
        </div>

        <div>
          <h3>{app.candidate?.name || "Candidate"}</h3>
          <p>{app.candidate?.email || "Email unavailable"}</p>
          <p>{app.candidate?.phone || "Phone not provided"}</p>

          <small>
            Applied:{" "}
            {app.createdAt
              ? new Date(app.createdAt).toLocaleDateString("en-IN")
              : "Date unavailable"}
          </small>

          {app.coverLetter && (
            <details className="applicant-cover-letter">
              <summary>View Cover Letter</summary>
              <p>{app.coverLetter}</p>
            </details>
          )}

          {app.resumeOriginalName && (
            <p className="applicant-resume-name">
              <FileText size={14} />
              {app.resumeOriginalName}
            </p>
          )}
        </div>
      </div>

      <div className="applicant-actions">
        <select
          className="applicant-status-select"
          value={app.status || "Pending"}
          onChange={(e) =>
            handleStatusChange(app._id, e.target.value)
          }
          aria-label={`Change status for ${app.candidate?.name || "candidate"}`}
        >
          <option value="Pending">Pending</option>
          <option value="Reviewing">Reviewing</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Rejected">Rejected</option>
          <option value="Accepted">Accepted</option>
        </select>

        <button
          className="applicant-resume-btn"
          onClick={() => handleResumeDownload(app)}
          disabled={downloadingId === app._id}
        >
          <Download size={15} />

          {downloadingId === app._id
            ? "Downloading..."
            : "Download Resume"}
        </button>
      </div>
    </div>
  ))
)}

            </div>

          </section>
        )}

        {/* POST JOB MODAL */}
        {showForm && (

          <div className="job-modal-overlay">

            <div className="job-modal">

              <div className="job-modal-heading">

                <div>
                  <h2>Post a New Job</h2>
                  <p>
                    Enter the details of your job opening.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  <X size={21} />
                </button>

              </div>

              <form onSubmit={handleSubmit}>

                <label>Job Title</label>

                <input
                  required
                  maxLength={120}
                  placeholder="e.g. Frontend Developer"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                />

                <label>Job Type</label>

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                >
                  <option>Internship</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Remote</option>
                </select>

                <label>Job Category</label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option value="Development">Development</option>
                  <option value="Design">Design</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Other">Other</option>
                </select>

                <label>Location</label>

                <input
                  required
                  maxLength={120}
                  placeholder="e.g. Remote, India"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />

                <label>Salary / Stipend</label>

                <input
                  maxLength={100}
                  placeholder="e.g. ₹15,000 / month"
                  value={form.salary}
                  onChange={(e) =>
                    setForm({ ...form, salary: e.target.value })
                  }
                />

                <label>Job Description</label>

                <textarea
                  required
                  maxLength={5000}
                  rows="4"
                  placeholder="Describe the role and responsibilities..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />

                <div className="job-modal-actions">

                  <button
                    type="button"
                    className="cancel-job-btn"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="publish-job-btn"
                    disabled={submitting}
                  >
                    {submitting ? "Publishing..." : "Publish Job"}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

export default EmployerDashboard;
