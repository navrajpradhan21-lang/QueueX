import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BarChart3, BriefcaseBusiness, LayoutDashboard, Loader2, LogOut, Settings, Users } from "lucide-react";
import { authApi } from "@/lib/api";

const navClass = (active) =>
  `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`;

export default function BusinessSidebar({ activeSection, onOverview, onQueues }) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setLogoutError("");
      await authApi.logout();
      navigate("/signin", { replace: true });
    } catch (error) {
      setLogoutError(error.message || "Could not sign out.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <div className="border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <button type="button" onClick={() => navigate("/mybusiness")} className="mb-2 flex items-center gap-2 text-left">
          <span className="rounded-md bg-indigo-600 p-1.5"><BriefcaseBusiness className="size-4 text-white" /></span>
          <span className="font-bold">Queue<span className="text-indigo-600">X</span></span>
        </button>
        <nav aria-label="Business dashboard" className="flex gap-1 overflow-x-auto">
          <button type="button" onClick={onOverview} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${activeSection === "overview" ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}>Overview</button>
          <button type="button" onClick={onQueues} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${activeSection === "my-queues" ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}>My Queues</button>
          <NavLink to="/mybusiness/analytics" className={({ isActive }) => `shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}>Analytics</NavLink>
          <NavLink to="/mybusiness/settings" className={({ isActive }) => `shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}`}>Settings</NavLink>
          <button type="button" onClick={handleLogout} disabled={loggingOut} className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-500">{loggingOut ? "Signing out..." : "Logout"}</button>
        </nav>
        {logoutError && <p role="alert" className="mt-2 text-xs text-rose-600">{logoutError}</p>}
      </div>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">
      <button type="button" onClick={() => navigate("/mybusiness")} className="mb-10 flex items-center gap-2 text-left">
        <span className="rounded-lg bg-indigo-600 p-2"><BriefcaseBusiness className="size-5 text-white" /></span>
        <span className="text-xl font-bold tracking-tight">Queue<span className="text-indigo-600">X</span></span>
      </button>

      <nav aria-label="Business dashboard" className="flex-1 space-y-2">
        <button type="button" onClick={onOverview} className={navClass(activeSection === "overview")}>
          <LayoutDashboard size={19} />Overview
        </button>
        <button type="button" onClick={onQueues} className={navClass(activeSection === "my-queues")}>
          <Users size={19} />My Queues
        </button>
        <NavLink to="/mybusiness/analytics" className={({ isActive }) => navClass(isActive || activeSection === "analytics")}>
          <BarChart3 size={19} />Analytics
        </NavLink>
        <NavLink to="/mybusiness/settings" className={({ isActive }) => navClass(isActive || activeSection === "settings")}>
          <Settings size={19} />Settings
        </NavLink>
      </nav>

      <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">
        {loggingOut ? <Loader2 size={19} className="animate-spin" /> : <LogOut size={19} />}
        {loggingOut ? "Signing out..." : "Logout"}
      </button>
      {logoutError && <p role="alert" className="mt-2 text-xs text-rose-600">{logoutError}</p>}
      </aside>
    </>
  );
}
