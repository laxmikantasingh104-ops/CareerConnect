

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
} from "lucide-react";

import { submitApplication } from "../utils/applicationApi";
import { getSavedUser } from "../utils/auth";

import "./Apply.css";

function Apply() {
  const { id } = useParams();
  const user = getSavedUser();

  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resume) {
      setError("Please upload your resume.");
      return;
    }

    if (coverLetter.length > 3000) {
      setError("Cover letter must be 3000 characters or fewer.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();

      formData.append("resume", resume);
      formData.append("coverLetter", coverLetter.trim());

      await submitApplication(id, formData);

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Unable to submit your application.");
    } finally {
      setLoading(false);
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setResume(null);
      return;
    }

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Please upload a PDF, DOC or DOCX file.");
      e.target.value = "";
      setResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      e.target.value = "";
      setResume(null);
      return;
    }

    setError("");
    setResume(file);
  };

  if (success) {
    return (
      <div className="apply-success">
        <CheckCircle2 size={65} />
        <h1>Application Submitted!</h1>
        <p>Your application has been submitted successfully.</p>
        <Link to="/candidate-dashboard">
          View My Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="apply-page">
      <div className="apply-container">
        <Link to={`/jobs/${id}`} className="apply-back">
          <ArrowLeft size={17} />
          Back to job details
        </Link>

        <div className="apply-heading">
          <span>JOB APPLICATION</span>
          <h1>Apply for this opportunity</h1>
          <p>
            Complete the form below to submit your application.
          </p>
        </div>

        <form className="apply-form" onSubmit={handleSubmit}>
          <h2>Personal Information</h2>

          <label>Full Name</label>
          <input
            value={user?.name || ""}
            readOnly
            placeholder="Your registered name"
          />

          <div className="apply-row">
            <div>
              <label>Email Address</label>
              <input
                type="email"
                value={user?.email || ""}
                readOnly
                placeholder="Your registered email"
              />
            </div>

            <div>
              <label>Phone Number</label>
              <input
                type="tel"
                value={user?.phone || ""}
                readOnly
                placeholder="Not provided"
              />
            </div>
          </div>

          <div className="apply-divider" />

          <h2>Resume</h2>

          <p className="apply-hint">
            Upload your latest resume in PDF, DOC or DOCX format
            (maximum 5 MB).
          </p>

          <label className="resume-upload">
            <Upload size={27} />

            <strong>
              {resume
                ? resume.name
                : "Click to upload your resume"}
            </strong>

            <span>PDF, DOC or DOCX · Maximum 5 MB</span>

            <input
              type="file"
              accept=".pdf,.doc,.docx"
              hidden
              onChange={handleResumeChange}
            />
          </label>

          <div className="apply-divider" />

          <h2>Cover Letter</h2>

          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Tell the employer why you are suitable for this position..."
            rows="5"
            maxLength={3000}
          />

          <p className="apply-hint">
            {coverLetter.length}/3000 characters
          </p>

          {error && (
            <p role="alert" style={{ color: "#dc2626" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="submit-application"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>

          <p className="apply-privacy">
            Your information will be used for this job application.
          </p>
        </form>
      </div>
    </div>
  );
}

export default Apply;
