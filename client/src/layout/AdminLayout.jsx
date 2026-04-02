import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../providers/AuthProvider";
import { SocketContext } from "../providers/SocketProvider";
import { motion, AnimatePresence } from "framer-motion";
import NotificationBell from "../components/NotificationBell";
import { FiHome, FiGrid, FiUsers, FiPackage, FiClipboard, FiLink, FiBarChart2, FiUser, FiLogOut, FiMenu, FiExternalLink } from "react-icons/fi";

const links = [
  { to: "/",                              label: "Home",                  icon: FiHome, external: true },
  { to: "/admin",                         label: "Dashboard",             icon: FiGrid, end: true },
  { to: "/admin/users",                   label: "Manage Users",          icon: FiUsers },
  { to: "/admin/donations",               label: "All Donations",         icon: FiPackage },
  { to: "/admin/donations-receivers",     label: "Donations & Receivers", icon: FiClipboard },
  { to: "/admin/matches",                 label: "Pending Matches",       icon: FiLink },
  { to: "/admin/analytics",               label: "Analytics",             icon: FiBarChart2 },
  { to: "/admin/profile",                 label: "Profile",               icon: FiUser },
];

const AdminLayout = () => {
  const { user, logOut } = useContext(AuthContext);
  const { events } = useContext(SocketContext);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logOut();
    navigate("/");
  };

  const pendingCount = events.filter(e => e.type === "donation:new").length;

  const SidebarContent = ({ onLinkClick }) => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-gray-100 bg-gradient-to-r from-violet-600 to-purple-600">
        <span className="font-black text-white text-xl tracking-tight">Food2</span>
        <span className="font-black text-purple-200 text-xl tracking-tight">Charity</span>
        <span className="ml-2 text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-semibold">Admin</span>
      </div>

      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-3 bg-violet-50 rounded-2xl p-3">
          <img
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "A")}&background=7c3aed&color=fff`}
            className="w-10 h-10 rounded-xl object-cover border-2 border-violet-200"
            alt={user?.name}
          />
          <div className="min-w-0">
            <p className="font-bold text-gray-800 text-sm truncate">{user?.name || "Admin"}</p>
            <span className="text-xs bg-violet-500 text-white px-2 py-0.5 rounded-full font-semibold">Admin</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          return link.external ? (
            <Link key={link.to} to={link.to} onClick={onLinkClick}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-gray-600 hover:bg-violet-50 hover:text-violet-600 border border-dashed border-gray-200 hover:border-violet-300">
              <Icon className="w-5 h-5" />
              {link.label}
              <FiExternalLink className="ml-auto w-3 h-3 text-gray-400" />
            </Link>
          ) : (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={onLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive ? "bg-violet-500 text-white shadow-md shadow-violet-500/30" : "text-gray-600 hover:bg-gray-50 hover:text-violet-600"
                }`
              }>
              <Icon className="w-5 h-5" />
              {link.label}
              {link.label === "Pending Matches" && pendingCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live -- Socket.io connected
        </div>
      </div>

      <div className="p-4 border-t border-gray-100">
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
          <FiLogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-100 flex-col shadow-sm flex-shrink-0">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 w-64 bg-white z-50 flex flex-col shadow-2xl md:hidden">
              <SidebarContent onLinkClick={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
          <button onClick={() => setMobileOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 transition-colors">
            <FiMenu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <span className="font-black text-gray-900">Food2</span>
            <span className="font-black text-violet-500">Charity</span>
            <span className="text-xs bg-violet-100 text-violet-600 px-2 py-0.5 rounded-full font-semibold">Admin</span>
          </div>
          <NotificationBell />
        </div>

        <div className="hidden md:flex items-center justify-end px-8 py-3 bg-white/50 backdrop-blur-sm border-b border-gray-100">
          <NotificationBell />
        </div>

        <main className="flex-1 overflow-y-auto bg-gray-50">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-8">
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
