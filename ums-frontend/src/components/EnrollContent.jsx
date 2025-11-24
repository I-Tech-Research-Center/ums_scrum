import React, { useEffect, useState, useContext } from "react";
import DashboardCard from "../components/DashboardCard";
import { AuthContext } from "../context/AuthContext";
import RegisterBox from "../components/RegisterBox";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaWallet,
  FaEnvelope,
} from "react-icons/fa";
import { getDashboardStats } from "../services/dashboardService";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const userId = Number(user?.id);

  const [stats, setStats] = useState({
    enrolled: 0,
    lecturers: 0,
    payments: 0,
    messages: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return; // wait until userId exists

    const fetchDashboardData = async () => {
      try {
        const [statsData] = await Promise.all([
          getDashboardStats(userId), // ← pass the real user ID
        ]);

        setStats(statsData);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId]);

  if (loading) return <p className="text-center mt-5">Loading dashboard...</p>;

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
      <RegisterBox/>
    </div>
  );
};

export default Dashboard;
