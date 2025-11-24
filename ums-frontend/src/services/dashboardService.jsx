// services/dashboardService.js
import axios from "axios";

const API_URL = "http://localhost:5000/api/dashboardcards"; // existing

// =================== Dashboard ===================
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

// =================== Students ===================
export const getStudents = async () => {
  const res = await axios.get("http://localhost:5000/api/students");
  return res.data;
  // expected: [{id, name, contact, email, status, enrollment_status, level_name, specialty_name}]
};

export const toggleStudentStatus = async (studentId, newStatus) => {
  const res = await axios.patch(
    `http://localhost:5000/api/students/${studentId}/status`,
    { status: newStatus }
  );
  return res.data;
};

// =================== Teachers ===================
export const getTeachers = async () => {
  const res = await axios.get("http://localhost:5000/api/teachers");
  return res.data;
  /* expected:
    [{
      id, 
      name, 
      contact, 
      email, 
      status, 
      enrollment_status: "enrolled"/"not enrolled",
      course_count: number|"Not assigned"
    }]
  */
};

export const toggleTeacherStatus = async (teacherId, newStatus) => {
  const res = await axios.patch(
    `http://localhost:5000/api/teachers/${teacherId}/status`,
    { status: newStatus }
  );
  return res.data;
};

export const getTeacherCourses = async (teacherId) => {
  const res = await axios.get(
    `http://localhost:5000/api/teachers/${teacherId}/courses`
  );
  return res.data; // ✅ directly an array now
};

// =================== Student Payment ===================
export const getPayments = async () => {
  const res = await axios.get("http://localhost:5000/api/payment");
  return res.data;
  // expected: [{id, name, level_name, specialty_name, total_paid, total_dues, payment_status}]
};
