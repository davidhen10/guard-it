import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Login from "./pages/Login";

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
        <Header />
        <main>{renderPage()}</main>
      </div>
    </div>
  );
}

export default App;