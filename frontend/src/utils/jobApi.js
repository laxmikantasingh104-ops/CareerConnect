const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/jobs`;

const getToken = () => {
  return localStorage.getItem("careerconnect_token");
};

const apiRequest = async (url, options = {}) => {
  const token = getToken();

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

// Get all active jobs
export const getAllJobs = () => {
  return apiRequest(API_URL);
};

// Get one job by MongoDB ID
export const getJobById = (id) => {
  return apiRequest(`${API_URL}/${id}`);
};

// Get jobs posted by the logged-in employer
export const getMyJobs = () => {
  return apiRequest(`${API_URL}/my`);
};

// Create a new job
export const createJob = (jobData) => {
  return apiRequest(API_URL, {
    method: "POST",
    body: JSON.stringify(jobData),
  });
};

// Delete an employer's own job
export const deleteJob = (id) => {
  return apiRequest(`${API_URL}/${id}`, {
    method: "DELETE",
  });
};
