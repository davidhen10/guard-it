import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  console.log("API REQUEST:", config.url);
  console.log("TOKEN FOUND:", !!token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  console.log(
    "AUTH HEADER SET:",
    !!config.headers.Authorization
  );

  return config;
});

export default api;