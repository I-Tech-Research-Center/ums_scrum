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
import Swal from "sweetalert2";
import {
  getDashboardStats,
  getTeachers,
  toggleTeacherStatus,
  getTeacherCourses,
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
  const [teachers, setTeachers] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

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

  // ✅ Fetch teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const teachersData = await getTeachers();
        setTeachers(teachersData);
      } catch (err) {
        console.error("Error fetching teachers:", err);
      } finally {
        setLoadingTeachers(false);
      }
    };

    fetchTeachers();
  }, []);

  // ✅ Toggle account status
  const handleToggleStatus = async (teacherId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "blocked" : "active";
    try {
      await toggleTeacherStatus(teacherId, newStatus);
      setTeachers((prev) =>
        prev.map((t) => (t.id === teacherId ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      console.error("Failed to toggle teacher status:", err);
    }
  };

  // ✅ Enrollment button → go to course assignment
  const handleEnrollmentClick = (teacherId) => {
    window.location.href = `/assign-course/${teacherId}`;
  };

  // ✅ Show assigned courses in SweetAlert
  const handleShowCourses = async (teacherId) => {
    try {
      const courses = await getTeacherCourses(teacherId);

      if (!courses.length) {
        Swal.fire(
          "No Course(s)",
          "This teacher has no assigned courses.",
          "info"
        );
        return;
      }

      const courseList = courses
        .map(
          (c) =>
            `<li><b>${c.course_name}</b> (Credits: ${c.credit}, Hours: ${c.hours_assigned})</li>`
        )
        .join("");

      Swal.fire({
        title: "Assigned Course(s)",
        html: `<ul style="text-align:left">${courseList}</ul>`,
        icon: "info",
      });
    } catch (err) {
      console.error("Error fetching teacher courses:", err);
      Swal.fire("Error", "Failed to load courses.", "error");
    }
  };

  if (loadingStats || loadingTeachers)
    return <p className="text-center mt-5">Loading dashboard...</p>;

  // ✅ Map teacher records to DataTable rows
  const tableData = teachers.map((t) => ({
    id: t.id,
    name: t.name,
    contact: t.contact,
    email: t.email,
    status: t.status,
    enrollment_status: t.enrollment_status,
    course_count: t.course_count,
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

      {/* ✅ Teachers DataTable */}
      <DataTable
        id="teachersTable"
        columns={[
          "ID",
          "Name",
          "Contact",
          "Email",
          "Account Status",
          "Enrollment",
          "Courses Assigned",
        ]}
        data={tableData}
        columnKeys={{
          ID: "id",
          Name: "name",
          Contact: "contact",
          Email: "email",
          "Account Status": "status",
          Enrollment: "enrollment_status",
          "Courses Assigned": "course_count",
        }}
        onStatusToggle={handleToggleStatus}
        onEnrollmentClick={handleEnrollmentClick}
        onShowCourses={handleShowCourses}
      />
    </div>
  );
};

export default Dashboard;
