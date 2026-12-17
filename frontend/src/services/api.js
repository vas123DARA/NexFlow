import axios from "axios";

const getApiBaseUrl = () => {
  try {
    return import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  } catch {
    return "http://localhost:5000/api";
  }
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
