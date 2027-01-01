const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth`;
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Registration failed");
  }

  localStorage.setItem("careerconnect_token", data.token);
  localStorage.setItem("careerconnect_user", JSON.stringify(data.user));

  return data;
};

export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Login failed");
  }

  localStorage.setItem("careerconnect_token", data.token);
  localStorage.setItem("careerconnect_user", JSON.stringify(data.user));

  return data;
};

export const getCurrentUser = async () => {
  const token = localStorage.getItem("careerconnect_token");

  if (!token) {
    return null;
  }

  const response = await fetch(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    localStorage.removeItem("careerconnect_token");
    localStorage.removeItem("careerconnect_user");
    return null;
  }

  localStorage.setItem("careerconnect_user", JSON.stringify(data.user));

  return data.user;
};

export const updateCurrentUser = async (profileData) => {
  const token = localStorage.getItem("careerconnect_token");

  if (!token) {
    throw new Error("Please log in again to update your profile.");
  }

  const response = await fetch(`${API_URL}/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Profile update failed.");
  }

  localStorage.setItem(
    "careerconnect_user",
    JSON.stringify(data.user)
  );

  return data.user;
};

export const logoutUser = () => {
  localStorage.removeItem("careerconnect_token");
  localStorage.removeItem("careerconnect_user");
};

export const getSavedUser = () => {
  const user = localStorage.getItem("careerconnect_user");
  return user ? JSON.parse(user) : null;
};
