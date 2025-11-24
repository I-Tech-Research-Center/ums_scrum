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
import { getDashboardStats, getPayments } from "../services/dashboardService";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const userId = Number(user?.id);

  const [stats, setStats] = useState({
    enrolled: 0,
    lecturers: 0,
    payments: 0,
    messages: 0,
  });
  const [payments, setPayments] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingPayments, setLoadingpayments] = useState(true);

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

  // ✅ Fetch payments for DataTable
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const paymentsData = await getPayments();
        setPayments(paymentsData);
      } catch (err) {
        console.error("Error fetching students:", err);
      } finally {
        setLoadingpayments(false);
      }
    };

    fetchPayments();
  }, []);

  if (loadingStats || loadingPayments)
    return <p className="text-center mt-5">Loading dashboard...</p>;

  // ✅ Prepare table data
  const tableData = payments.map((p) => ({
    id: p.id,
    name: p.name,
    level: p.level_name,
    specialty: p.specialty_name,
    total_paid: p.total_paid,
    total_due: p.total_due,
    payment_status: p.total_due === 0 ? "Paid" : "Pending",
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
          "Level",
          "Specialty",
          "Total_Paid",
          "Total_Due",
          "Payment_Status",
        ]}
        data={tableData}
      />
    </div>
  );
};

export default Dashboard;
