
import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  MapPin, Briefcase, Clock, Building2,
  ArrowLeft, ArrowRight, CheckCircle2,
  IndianRupee, CalendarDays
} from "lucide-react";
import { getJobById } from "../utils/jobApi";
import "./JobDetails.css";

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

function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadJob = async () => {
      try {
        setLoading(true);
        setError("");
        setJob(null);

        const data = await getJobById(id);

        if (isMounted) {
          setJob(data.job);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load this job.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadJob();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="job-not-found">
        <h2>Loading job details...</h2>
        <p>Please wait.</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-not-found">
        <h2>{error ? "Unable to load job" : "Job not found"}</h2>
        {error && <p>{error}</p>}
        <Link to="/jobs">Back to Jobs</Link>
      </div>
    );
  }

  const company =
    job.company ||
    job.employer?.companyName ||
    job.employer?.name ||
    "Company";

  const responsibilities = Array.isArray(job.responsibilities)
    ? job.responsibilities
    : [];

  const requirements = Array.isArray(job.requirements)
    ? job.requirements
    : [];

  return (
    <div className="job-details-page">
      <div className="details-container">

        <Link to="/jobs" className="back-link">
          <ArrowLeft size={17} /> Back to jobs
        </Link>

        <section className="details-header">
          <div className="details-company-icon">
            <Building2 size={30} />
          </div>

          <div className="details-heading">
            <span className="details-type">{job.type}</span>
            <h1>{job.title}</h1>
            <p>{company}</p>
          </div>

          <button
            className="details-apply-btn"
            onClick={() => navigate(`/apply/${job._id}`)}
          >
            Apply Now <ArrowRight size={17} />
          </button>
        </section>

        <div className="details-layout">
          <main className="details-main">

            <section className="details-card">
              <h2>Job Overview</h2>

              <div className="overview-grid">
                <div>
                  <MapPin />
                  <span>Location</span>
                  <strong>{job.location}</strong>
                </div>

                <div>
                  <Briefcase />
                  <span>Job Type</span>
                  <strong>{job.type}</strong>
                </div>

                <div>
                  <IndianRupee />
                  <span>Salary</span>
                  <strong>{job.salary || "Not disclosed"}</strong>
                </div>

                <div>
                  <CalendarDays />
                  <span>Posted</span>
                  <strong>{getPostedDate(job.createdAt)}</strong>
                </div>
              </div>
            </section>

            <section className="details-card">
              <h2>About This Role</h2>
              <p>{job.description}</p>

              <h3>Responsibilities</h3>

              {responsibilities.length > 0 ? (
                <ul>
                  {responsibilities.map((item, index) => (
                    <li key={index}>
                      <CheckCircle2 /> {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Responsibilities will be provided by the employer.</p>
              )}

              <h3>Requirements</h3>

              {requirements.length > 0 ? (
                <ul>
                  {requirements.map((item, index) => (
                    <li key={index}>
                      <CheckCircle2 /> {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Requirements will be provided by the employer.</p>
              )}
            </section>
          </main>

          <aside className="details-sidebar">
            <section className="details-card company-card">
              <Building2 size={30} />
              <h3>{company}</h3>
              <p>Company information</p>

              <div className="company-divider" />

              <span>Job Category</span>
              <strong>{job.category || "Other"}</strong>

              <button
                onClick={() => navigate(`/apply/${job._id}`)}
              >
                Apply for this job <ArrowRight size={16} />
              </button>
            </section>

            <section className="details-card tip-card">
              <Clock size={22} />
              <h3>Before you apply</h3>
              <p>
                Make sure your candidate profile and resume are ready
                before submitting your application.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default JobDetails;
