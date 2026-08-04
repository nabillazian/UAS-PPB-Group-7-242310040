// src/api/api.js (React Native)
const BASE_URL = "http://192.168.1.11:5000/api"; // Ganti dengan IP laptop kamu!

export const api = {
  // Fungsi Login
  login: async (username, password) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  // Fungsi Submit Survei (Fitur Utama)
  submitSurvey: async (
    employee_id,
    overtime_hours,
    remaining_leave,
    satisfaction_score,
  ) => {
    const response = await fetch(`${BASE_URL}/survey/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employee_id,
        overtime_hours,
        remaining_leave,
        satisfaction_score,
      }),
    });
    return response.json();
  },

  // Fungsi Kirim Pengaduan
  submitComplaint: async (employee_id, description, is_anonymous) => {
    const response = await fetch(`${BASE_URL}/complaints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employee_id, description, is_anonymous }),
    });
    return response.json();
  },
};
