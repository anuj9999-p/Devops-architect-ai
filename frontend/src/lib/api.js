import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({ baseURL: API_URL });

/**
 * Call this once, high in the tree (see App.jsx), with the Clerk
 * `getToken` function from useAuth(). It installs a request
 * interceptor so every subsequent axios call automatically
 * carries a fresh Clerk session token.
 */
export const attachAuthInterceptor = (getToken) => {
  api.interceptors.request.use(async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
};

// ---- Projects ----
export const listProjects = () => api.get("/projects").then((r) => r.data);
export const getProject = (id) => api.get(`/projects/${id}`).then((r) => r.data);
export const createProject = (payload) => api.post("/projects", payload).then((r) => r.data);
export const updateProject = (id, payload) => api.put(`/projects/${id}`, payload).then((r) => r.data);
export const deleteProject = (id) => api.delete(`/projects/${id}`).then((r) => r.data);

// ---- Analysis ----
export const runAnalysis = (projectId) => api.post(`/analysis/${projectId}`).then((r) => r.data);
export const getAnalysisHistory = (projectId) => api.get(`/analysis/${projectId}`).then((r) => r.data);
export const getAnalysisVersion = (projectId, version) =>
  api.get(`/analysis/${projectId}/${version}`).then((r) => r.data);

// ---- Users ----
export const getMe = () => api.get("/users/me").then((r) => r.data);
