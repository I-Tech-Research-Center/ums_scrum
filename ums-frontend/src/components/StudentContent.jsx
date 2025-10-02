// src/pages/Dashboard.js
import React, { useEffect, useState, useContext } from "react";
import DashboardCard from "../components/DashboardCard";
import DataTable from "../components/DataTable";
import { AuthContext } from "../context/AuthContext";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaWallet,
  FaEnvelope,
} from "react-icons/fa";
import {
  getDashboardStats,
  getStudents,
  toggleStudentStatus,
} from "../services/dashboardService";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const userId = Number(user?.id);

  const [stats, setStats] = useState({
    enrolled: 0,
    lecturers: 0,
    payments: 0,
    messages: 0,
  });
  const [students, setStudents] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(true);

  // ✅ Fetch dashboard stats
  useEffect(() => {
    if (!userId) return;

    const fetchDashboardData = async () => {
      try {
        const statsData = await getDashboardStats(userId);
        setStats(statsData);
      } catch (err) {
        console.error("Error loading dashboard stats:", err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchDashboardData();
  }, [userId]);

  // ✅ Fetch students for DataTable
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const studentsData = await getStudents();
        setStudents(studentsData);
      } catch (err) {
        console.error("Error fetching students:", err);
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchStudents();
  }, []);

  // ✅ Toggle account status
  const handleToggleStatus = async (studentId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "blocked" : "active";
    try {
      await toggleStudentStatus(studentId, newStatus);
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, status: newStatus } : s))
      );
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  if (loadingStats || loadingStudents)
    return <p className="text-center mt-5">Loading dashboard...</p>;

  // ✅ Prepare table data
  const tableData = students.map((s) => ({
  id: s.id,
  name: s.name,
  contact: s.contact,
  email: s.email,
  level: s.enrollment_status === "enrolled" ? s.level_name : "Not Enrolled",
  specialty: s.enrollment_status === "enrolled" ? s.specialty_name : "Not Enrolled",
  status: s.status, // for Account Status button
}));

  return (
    <div>
      {/* Dashboard Stats */}
      <div className="row">
        <div className="col-lg-3 col-md-4 col-sm-6">
          <DashboardCard
            icon={<FaUserGraduate />}
            title="Total Students"
            value={`${stats.enrolled} enrolled`}
            progress={75}
            color="#7a46e2"
            link="/students"
          />
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <DashboardCard
            icon={<FaChalkboardTeacher />}
            title="Total Teachers"
            value={`${stats.lecturers - 1} lecturers`}
            progress={100}
            color="#7a46e2"
            link="/teachers"
          />
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <DashboardCard
            icon={<FaWallet />}
            title="Payments Record"
            value={`${stats.payments} records`}
            progress={75}
            color="#7a46e2"
            link="/payments"
          />
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <DashboardCard
            icon={<FaEnvelope />}
            title="Messages"
            value={`${stats.messages} unread`}
            progress={60}
            color="#7a46e2"
            link="/messages"
          />
        </div>
      </div>

      {/* ✅ Students DataTable */}
      <DataTable
        id="studentsTable"
        columns={[
          "ID",
          "Name",
          "Contact",
          "Email",
          "Level",
          "Specialty",
          "Account Status",
        ]}
        data={tableData}
        onStatusToggle={handleToggleStatus}
      />
    </div>
  );
};

export default Dashboard;
