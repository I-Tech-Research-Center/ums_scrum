import React, { useEffect, useState, useContext } from "react";
import DashboardCard from "../components/DashboardCard";
import TimetableCard from "../components/TimetableCard";
import ActivityLogsCard from "../components/ActivityLogsCard";
import ButtonLink from "./ButtonLink";
import { AuthContext } from "../context/AuthContext";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaWallet,
  FaEnvelope,
  FaUserPlus,
  FaCoins,
  FaCalendarAlt,
  FaPaperPlane,
  FaHistory,
} from "react-icons/fa";
import {
  getDashboardStats,
  getTodayTimetable,
  getActivityLogs,
} from "../services/dashboardService";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const userId = Number(user?.id);
  const today = new Date().toLocaleDateString();

  const [stats, setStats] = useState({
    enrolled: 0,
    lecturers: 0,
    payments: 0,
    messages: 0,
  });
  const [timetable, setTimetable] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return; // wait until userId exists

    const fetchDashboardData = async () => {
      try {
        const [statsData, timetableData, logsData] = await Promise.all([
          getDashboardStats(userId), // ← pass the real user ID
          getTodayTimetable(),
          getActivityLogs(),
        ]);

        setStats(statsData);
        setTimetable(timetableData);
        setActivityLogs(logsData);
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

      {/* Welcome Section */}
      <div className="card mt-3">
        <div className="card-heading d-flex justify-content-between">
          <h4>&nbsp;&nbsp;Welcome Admin! </h4>
          <p>Today is {today} &nbsp;&nbsp;</p>
        </div>
        <div className="card-body">
          <ButtonLink 
          text="Enroll User" 
          link="/enroll-user" 
          icon={<FaUserPlus />} 
          />
          <ButtonLink
            text="Record Payment"
            link="/record-payment"
            icon={<FaCoins />}
          />
          <ButtonLink
            text="View Timetable"
            link="/timetable"
            icon={<FaCalendarAlt />}
          />
          <ButtonLink
            text="Send Message"
            link="/messages"
            icon={<FaPaperPlane />}
          />
          <ButtonLink
            text="Clear System Logs"
            link="/system-logs"
            icon={<FaHistory />}
          />
        </div>
      </div>

      {/* Timetable & Activity Logs */}
      <div className="row mt-3">
        <div className="col-md-6">
          <TimetableCard
            title="Today's Timetable"
            bgColor="#5322b6"
            items={timetable}
          />
        </div>
        <div className="col-md-6">
          <ActivityLogsCard
            title="Recent Activity Logs"
            bgColor="#5322b6"
            logs={activityLogs}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
