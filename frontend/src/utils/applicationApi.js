const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/applications`;

const getToken = () => {
  return localStorage.getItem("careerconnect_token");
};

// Common function for API requests
const apiRequest = async (url, options = {}) => {
  const token = getToken();

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Do not manually set Content-Type for FormData.
  // The browser automatically adds the multipart boundary.
  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers["Content-Type"] = "application/json";
  }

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

// Submit an application with resume
export const submitApplication = (jobId, formData) => {
  return apiRequest(`${API_URL}/${jobId}`, {
    method: "POST",
    body: formData,
  });
};

// Candidate: retrieve personal applications
export const getMyApplications = () => {
  return apiRequest(`${API_URL}/my`);
};

// Employer: retrieve applications for their jobs
export const getEmployerApplications = () => {
  return apiRequest(`${API_URL}/employer`);
};

// Employer: update application status
export const updateApplicationStatus = (applicationId, status) => {
  return apiRequest(`${API_URL}/${applicationId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

// Employer: download candidate resume
export const downloadApplicationResume = async (
  applicationId,
  fileName = "resume"
) => {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/${applicationId}/resume`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    let message = "Unable to download resume.";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  const blob = await response.blob();
  const fileUrl = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(fileUrl);
};
