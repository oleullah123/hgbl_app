const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("hgbl_token");
}

export function setToken(token) {
  if (token) localStorage.setItem("hgbl_token", token);
  else localStorage.removeItem("hgbl_token");
}

async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন");
  }
  return data;
}

export const api = {
  login: (username, password) => request("/auth/login", { method: "POST", body: { username, password } }),
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  me: () => request("/auth/me"),

  listPatients: (search = "") => request(`/patients${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createPatient: (payload) => request("/patients", { method: "POST", body: payload }),
  getPatient: (id) => request(`/patients/${id}`),

  createVisit: (payload) => request("/visits", { method: "POST", body: payload }),
  getVisit: (id) => request(`/visits/${id}`),

  listDoctors: () => request("/auth/doctors"),
  createDoctor: (payload) => request("/auth/doctors", { method: "POST", body: payload }),
};
