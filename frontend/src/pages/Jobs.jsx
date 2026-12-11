
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    Search, MapPin, Briefcase, Clock,
    Building2, ArrowRight, SlidersHorizontal
} from "lucide-react";
import { getAllJobs } from "../utils/jobApi";
import "./Jobs.css";

// Convert job posting date into a readable format
const getPostedDate = (createdAt) => {
    if (!createdAt) return "Recently posted";

    const postedDate = new Date(createdAt);

    if (Number.isNaN(postedDate.getTime())) {
        return "Recently posted";
    }

    const days = Math.floor(
        (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (days <= 0) return "Posted today";
    if (days === 1) return "1 day ago";

    return `${days} days ago`;
};

function Jobs() {
    const [jobs, setJobs] = useState([]);

    const [keyword, setKeyword] = useState("");
    const [location, setLocation] = useState("");
    const [jobType, setJobType] = useState("All");
    const [category, setCategory] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    // Fetch real jobs from the backend
    useEffect(() => {
        let isMounted = true;

        const loadJobs = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getAllJobs();

                if (isMounted) {
                    setJobs(data.jobs || []);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Unable to load jobs.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadJobs();

        return () => {
            isMounted = false;
        };
    }, [retry]);

    // Apply search and filters
    const filteredJobs = jobs.filter((job) => {
        const matchesKeyword =
            `${job.title} ${job.company} ${job.category}`
                .toLowerCase()
                .includes(keyword.toLowerCase());

        const matchesLocation =
            (job.location || "")
                .toLowerCase()
                .includes(location.toLowerCase());

        const matchesType =
            jobType === "All" || job.type === jobType;

        const matchesCategory =
            category === "All" || job.category === category;

        return (
            matchesKeyword &&
            matchesLocation &&
            matchesType &&
            matchesCategory
        );
    });

    return (
        <div className="jobs-page">
            <section className="jobs-hero">
                <span className="eyebrow">EXPLORE OPPORTUNITIES</span>

                <h1>
                    Find your next <span>opportunity.</span>
                </h1>

                <p>
                    Explore opportunities that match your skills and career goals.
                </p>

                <div className="jobs-search">
                    <div className="jobs-input">
                        <Search size={19} />

                        <input
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Job title, company or keyword"
                        />
                    </div>

                    <div className="jobs-input">
                        <MapPin size={19} />

                        <input
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Location"
                        />
                    </div>

                    <button
                        onClick={() => { }}
                        className="jobs-search-btn"
                    >
                        <Search size={17} /> Search
                    </button>
                </div>
            </section>

            <section className="jobs-content">
                <aside className="jobs-filters">
                    <h3>
                        <SlidersHorizontal size={18} /> Filters
                    </h3>

                    <label>Job Type</label>

                    {[
                        "All",
                        "Internship",
                        "Full-time",
                        "Part-time",
                        "Remote"
                    ].map((type) => (
                        <button
                            key={type}
                            className={`filter-option ${
                                jobType === type ? "active" : ""
                            }`}
                            onClick={() => setJobType(type)}
                        >
                            {type}
                        </button>
                    ))}

                    <label>Category</label>

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        <option value="Development">Development</option>
                        <option value="Design">Design</option>
                        <option value="Data Science">Data Science</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Other">Other</option>
                    </select>

                    <button
                        className="clear-filters"
                        onClick={() => {
                            setKeyword("");
                            setLocation("");
                            setJobType("All");
                            setCategory("All");
                        }}
                    >
                        Clear all filters
                    </button>
                </aside>

                <div className="jobs-results">
                    <div className="results-heading">
                        <div>
                            <h2>Available Jobs</h2>

                            <p>
                                {loading
                                    ? "Loading opportunities..."
                                    : `${filteredJobs.length} opportunities found`}
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="no-jobs">
                            <Clock size={35} />
                            <h3>Loading jobs...</h3>
                            <p>Please wait while we find opportunities.</p>
                        </div>
                    ) : error ? (
                        <div className="no-jobs">
                            <Search size={35} />
                            <h3>Unable to load jobs</h3>
                            <p>{error}</p>

                            <button
                                className="jobs-search-btn"
                                onClick={() => setRetry((value) => value + 1)}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredJobs.length > 0 ? (
                        <div className="results-list">
                            {filteredJobs.map((job) => (
                                <article
                                    className="result-card"
                                    key={job._id}
                                >
                                    <div className="result-top">
                                        <div className="result-company-icon">
                                            <Building2 size={23} />
                                        </div>

                                        <span className="result-type">
                                            {job.type}
                                        </span>
                                    </div>

                                    <h3>{job.title}</h3>

                                    <p className="result-company">
                                        {job.company ||
                                            job.employer?.companyName ||
                                            job.employer?.name ||
                                            "Company"}
                                    </p>

                                    <div className="result-meta">
                                        <span>
                                            <MapPin size={15} />
                                            {job.location}
                                        </span>

                                        <span>
                                            <Briefcase size={15} />
                                            {job.salary || "Not disclosed"}
                                        </span>

                                        <span>
                                            <Clock size={15} />
                                            {getPostedDate(job.createdAt)}
                                        </span>
                                    </div>

                                    <p className="result-description">
                                        {job.description}
                                    </p>

                                    <div className="result-bottom">
                                        <span>
                                            {job.category || "Other"}
                                        </span>

                                        <Link
                                            to={`/jobs/${job._id}`}
                                            className="view-job-btn"
                                        >
                                            View Job
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="no-jobs">
                            <Search size={35} />

                            <h3>
                                {jobs.length === 0
                                    ? "No jobs available yet"
                                    : "No jobs found"}
                            </h3>

                            <p>
                                {jobs.length === 0
                                    ? "New opportunities will appear here when employers post jobs."
                                    : "Try changing your search or filters."}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Jobs;
