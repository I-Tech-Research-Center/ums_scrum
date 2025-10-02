// services/dashboardService.js
import axios from "axios";

const API_URL = "http://localhost:5000/api/dashboardcards"; // existing

export const getDashboardStats = async (userId) => {
  const res = await axios.get(`${API_URL}/stats/${userId}`, {
    withCredentials: true,
  });
  return res.data;
};

export const getTodayTimetable = async () => {
  const res = await axios.get(`${API_URL}/timetable/today`);
  return res.data;
};

export const getActivityLogs = async () => {
  const res = await axios.get(`${API_URL}/activity/logs`);
  return res.data;
};

// ✅ New function to get students with enrollment info
export const getStudents = async () => {
  const res = await axios.get("http://localhost:5000/api/students"); // adjust backend endpoint
  return res.data; // expect array of objects: {id, name, contact, email, level_name, specialty_name, status, enrollment_status}
};

// ✅ New function to toggle student account status
export const toggleStudentStatus = async (studentId, newStatus) => {
  const res = await axios.patch(
    `http://localhost:5000/api/students/${studentId}/status`,
    { status: newStatus }
  );
  return res.data;
};
