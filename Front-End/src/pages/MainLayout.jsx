import { useState, useEffect } from "react";
import { Outlet, useLocation, Navigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import PageLoader from "../components/ui/PageLoader";

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const headerConfig = {
    "/hod/dashboard": {
      title: "HOD Dashboard",
      breadcrumb: ["Dashboard"],
    },
    "/user/dashboard": {
      title: "User Dashboard",
      breadcrumb: ["Dashboard"],
    },
    "/technician/dashboard": {
      title: "Technician Dashboard",
      breadcrumb: ["Dashboard"],
    },
    "/request/add": {
      title: "New Request",
      breadcrumb: ["Dashboard", "New Request"],
    },
    "/requestlist": {
      title: "All Requests",
      breadcrumb: ["Dashboard", "All Requests"],
    },
    "/profile": {
      title: "Profile",
      breadcrumb: ["Dashboard", "Profile"],
    },
  };


  const currentHeader =
    headerConfig[location.pathname] || {
      title: "Dashboard",
      breadcrumb: ["Dashboard"],
    };



  /* 
   * FIX: Usage of useState and useEffect ensures that 'user' data 
   * is retrieved ONLY after the component mounts. This prevents 
   * hydration mismatches and ensures localStorage is available.
   */
  const [user, setUser] = useState(null);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    // Small delay to allow smooth loader animation
    const t = setTimeout(() => setAppReady(true), 700);
    return () => clearTimeout(t);
  }, []);

  if (!appReady) {
    return <PageLoader label="Loading" />;
  }

  const userName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.name || "User";
  const role = user?.role || "User";
  const email = user?.email || "user@example.com";

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ✅ DYNAMIC ROLE */}
      <Sidebar role={role} isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />

      <div className="flex flex-col flex-1 min-w-0">
        <Header
          title={currentHeader.title}
          breadcrumb={currentHeader.breadcrumb}
          userName={userName}
          role={role}
          email={email}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <main className="flex-1 p-6">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
