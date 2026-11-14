import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Login from "./pages/Login";
import Alerts from "./pages/Alerts";
import Events from "./pages/Events";
import Users from "./pages/Users";
import AuditLogs from "./pages/AuditLogs";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("access_token")
  );

  const [currentPage, setCurrentPage] = useState("Dashboard");

  function handleLogout() {
    localStorage.removeItem("access_token");
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  function renderPage() {
    switch (currentPage) {
      case "Devices":
        return <Devices />;
      case "Alerts":
        return <Alerts />;
      case "Security Events":
        return <Events />;
      case "Users":
        return <Users />;
      case "Audit Logs":
        return <AuditLogs />;
      case "Dashboard":
      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      <div className="flex-1 min-w-0">
        <Header onLogout={handleLogout} />
        <main>{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;