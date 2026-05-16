import axios from "axios";

const BASE = "http://localhost:3002";

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const handleAuthError = (err) => {
  if (err.response && (err.response.status === 401 || err.response.status === 403)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "http://localhost:3001/login";
  }
  return Promise.reject(err);
};

export const api = {
  get: (path) => axios.get(`${BASE}${path}`, authHeaders()).catch(handleAuthError),
  post: (path, data) => axios.post(`${BASE}${path}`, data, authHeaders()).catch(handleAuthError),
  patch: (path, data) => axios.patch(`${BASE}${path}`, data, authHeaders()).catch(handleAuthError),
  delete: (path) => axios.delete(`${BASE}${path}`, authHeaders()).catch(handleAuthError),
};
