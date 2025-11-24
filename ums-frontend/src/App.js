import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginBox from "./components/LoginBox";
import SignUpBox from "./components/SignUpBox";
import FogotPassword from "./components/FogotPassword";
import Dashboard from "./pages/Dashboard";
import DashboardStudent from "./pages/DashboardStudent";
import DashboardTeacher from "./pages/DashboardTeacher";
import DashboardEnroll from "./pages/DashboardEnroll";
import DashboardPayments from "./pages/DashboardPayments";
import DashboardSearch from "./pages/DashboardSearch";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'datatables.net-bs5/css/dataTables.bootstrap5.min.css';
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        {/* All page routes */}
        <Routes>
          <Route path="/" element={<LoginBox />} />
          <Route path="/signup" element={<SignUpBox />} />
          <Route path="/FogotPassword" element={<FogotPassword />} />
          <Route path="/dashboard" element={<Dashboard/>}  />
          <Route path="/students" element={<DashboardStudent/>}  />
          <Route path="/teachers" element={<DashboardTeacher/>}  />
          <Route path="/enroll-user" element={<DashboardEnroll/>}  />
          <Route path="/payments" element={<DashboardPayments/>}  />
          <Route path="/search" element={<DashboardSearch/>}  />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
