// src/App.tsx
// import React from 'react';
import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Inbox from "./pages/Inbox";
import Sidebar from "./components/Sidebar";
import CreateAlertForm from "./pages/CreateAlertForm";
import Dashboard from "./pages/Dashboard";
import AllCases from "./pages/AllCases";
import Studio from "./pages/Studio";
// import { Settings } from 'lucide-react';
import Settings from "./pages/Settings";
import Reports from "./pages/Reports";
import UploadData from "./pages/UploadData";
import CheckerRequests from "./pages/CheckerRequest";
import WorkingCase from "./pages/WorkingCase";
import Watchlist from "./pages/Watchlist";
import GenerateTrigger from "./pages/GenerateTrigger";
import WorkingCase123 from "./pages/WorkingCase123";
import LiveLocation from "./pages/LiveLocation";
// import SaveNextActionForm from "./pages/SaveNextActionForm";

function App() {
  const location = useLocation();

  // Check if the current path is login
  const isLoginPage = location.pathname === "/";

  return (
    <div style={{ display: "flex" }}>
      {!isLoginPage && <Sidebar />}
      <div className="h-[100vh] w-full flex flex-col">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/all-cases" element={<AllCases />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/createAlert" element={<CreateAlertForm />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/generate-trigger" element={<GenerateTrigger />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/upload-data" element={<UploadData />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/checker-request" element={<CheckerRequests />} />
          <Route path="/settings" element={<Settings />} />
          {/* <Route path="/workingCase" element={<WorkingCase />} /> */}
          <Route path="/workingCase" element={<WorkingCase123 />} />
          <Route path="/live-location" element={<LiveLocation />} />
          {/* <Route path="/case" element={<SaveNextActionForm />} /> */}
          {/* add more routes as needed */}
        </Routes>
      </div>
    </div>
  );
}

export default App;
