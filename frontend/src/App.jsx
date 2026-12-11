
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EmployerDashboard from "./pages/EmployerDashboard";
import CandidateDashboard from "./pages/CandidateDashboard";
import Apply from "./pages/Apply";
import JobDetails from "./pages/JobDetails";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Jobs from "./pages/Jobs";
import { Search, MapPin, Briefcase, ArrowRight, Building2, Users, TrendingUp } from "lucide-react";
import "./App.css";

const jobs = [
  {
    title: "Frontend Developer Intern",
    company: "Google",
    location: "Bangalore, India",
    type: "Internship",
    salary: "₹20k - ₹35k / month",
    color: "#4285F4",
  },
  {
    title: "React Developer",
    company: "Microsoft",
    location: "Hyderabad, India",
    type: "Full-time",
    salary: "₹6 - 10 LPA",
    color: "#00A4EF",
  },
  {
    title: "UI/UX Design Intern",
    company: "Adobe",
    location: "Remote, India",
    type: "Internship",
    salary: "₹15k - ₹25k / month",
    color: "#E53935",
  },
];

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="logo">
          <span className="logo-icon"><Briefcase size={21} /></span>
          CareerConnect
        </a>

        <div className="nav-links">
          <Link to="/jobs">Find Jobs</Link>
          <a href="#how">How It Works</a>
          <a href="#companies">Companies</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">Log In</Link>
          <Link to="/register" className="post-btn">
            Post a Job <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">YOUR CAREER STARTS HERE</span>
            <h1>Find a job that<br /> <span>moves you forward.</span></h1>
            <p>
              Discover opportunities, connect with great companies,
              and take the next step in your career.
            </p>

            <div className="search-box">
              <div className="search-field">
                <Search size={19} />
                <input placeholder="Job title or keyword" />
              </div>
              <div className="search-field location-field">
                <MapPin size={19} />
                <input placeholder="City or location" />
              </div>
              <button className="search-btn">Search Jobs <ArrowRight size={17} /></button>
            </div>

            <div className="popular">
              <strong>Popular:</strong>
              <a href="#jobs">Frontend Developer</a>
              <a href="#jobs">Data Analyst</a>
              <a href="#jobs">Internship</a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top">
                <span>Career opportunities</span>
                <TrendingUp size={20} />
              </div>
              <div className="visual-number">2,450+</div>
              <div className="visual-caption">Opportunities to explore</div>
              <div className="visual-bars">
                <span style={{ height: "45%" }} />
                <span style={{ height: "65%" }} />
                <span style={{ height: "55%" }} />
                <span style={{ height: "85%" }} />
                <span style={{ height: "72%" }} />
                <span style={{ height: "100%" }} />
              </div>
              <div className="visual-bottom">
                <div className="avatar-stack">
                  <span>J</span><span>A</span><span>R</span>
                </div>
                <span>Build your future today</span>
              </div>
            </div>
            <div className="floating-card">
              <span className="floating-icon"><Briefcase size={20} /></span>
              <div><strong>New opportunities</strong><small>Waiting for you</small></div>
            </div>
          </div>
        </section>

        <section className="stats" id="companies">
          <div><strong>2,450+</strong><span>Active Jobs</span></div>
          <div><strong>850+</strong><span>Companies</span></div>
          <div><strong>12,000+</strong><span>Job Seekers</span></div>
          <div><strong>35+</strong><span>Job Categories</span></div>
        </section>

        <section className="jobs-section" id="jobs">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE OPPORTUNITIES</span>
              <h2>Featured job openings</h2>
              <p>Handpicked opportunities to help you grow.</p>
            </div>
            <Link to="/jobs" className="view-all">
              View all jobs <ArrowRight size={17} />
            </Link>
          </div>

          <div className="job-grid">
            {jobs.map((job, index) => (
              <article className="job-card" key={index}>
                <div className="job-top">
                  <div className="company-icon" style={{ backgroundColor: job.color }}>
                    <Building2 size={23} color="white" />
                  </div>
                  <span className="job-type">{job.type}</span>
                </div>
                <h3>{job.title}</h3>
                <p className="company-name">{job.company}</p>
                <div className="job-info">
                  <span><MapPin size={15} /> {job.location}</span>
                  <span><Briefcase size={15} /> {job.salary}</span>
                </div>
                <button className="apply-btn">View Opportunity <ArrowRight size={16} /></button>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how">
          <span className="eyebrow">SIMPLE PROCESS</span>
          <h2>Your next opportunity in three steps</h2>
          <div className="steps">
            <div><span>01</span><Users size={26} /><h3>Create your profile</h3><p>Showcase your skills and experience.</p></div>
            <div><span>02</span><Search size={26} /><h3>Discover opportunities</h3><p>Find jobs that match your goals.</p></div>
            <div><span>03</span><Briefcase size={26} /><h3>Apply and grow</h3><p>Take the next step in your career.</p></div>
          </div>
        </section>
      </main>

      <footer>
        <a href="/" className="logo"><span className="logo-icon"><Briefcase size={20} /></span>CareerConnect</a>
        <p>Connecting talent with opportunity.</p>
        <span>© 2026 CareerConnect. All rights reserved.</span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route
          path="/apply/:id"
          element={
            <ProtectedRoute allowedRole="candidate">
              <Apply />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate-dashboard"
          element={
            <ProtectedRoute allowedRole="candidate">
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employer-dashboard"
          element={
            <ProtectedRoute allowedRole="employer">
              <EmployerDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

