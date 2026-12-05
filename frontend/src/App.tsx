import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Login from "./pages/Login";
import Alerts from "./pages/Alerts";
import Events from "./pages/Events";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import AuditLogs from "./pages/AuditLogs";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("access_token")
  );
  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleExpiredSession = () => setIsAuthenticated(false);
    window.addEventListener("guard:auth-expired", handleExpiredSession);
    return () => window.removeEventListener("guard:auth-expired", handleExpiredSession);
  }, []);

  function handleLogout() {
    localStorage.removeItem("access_token");
    setIsAuthenticated(false);
    setCurrentPage("Dashboard");
  }

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  function renderPage() {
    switch (currentPage) {
      case "Devices": return <Devices />;
      case "Alerts": return <Alerts />;
      case "Security Events": return <Events />;
      case "Reports": return <Reports />;
      case "Users": return <Users />;
      case "Audit Logs": return <AuditLogs />;
      default: return <Dashboard />;
    }
  }

  return (
    <div className="flex min-h-screen bg-transparent">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar
        currentPage={currentPage}
        isOpen={sidebarOpen}
        onNavigate={(page) => {
          setCurrentPage(page);
          setSidebarOpen(false);
        }}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0 lg:ml-0">
        <Header
          onLogout={handleLogout}
          onNavigate={setCurrentPage}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main>{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;
