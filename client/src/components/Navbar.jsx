import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../providers/AuthProvider";
import { motion, AnimatePresence } from "framer-motion";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logOut } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logOut();
    setIsOpen(false);
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user?.role) return "/";
    const map = { donor: "/donor", receiver: "/receiver", admin: "/admin" };
    return map[user.role] || "/";
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg font-medium text-sm transition-colors ${
      isActive
        ? "text-emerald-600 bg-emerald-50"
        : "text-gray-600 hover:text-emerald-600 hover:bg-gray-50"
    }`;

  const publicLinks = (
    <>
      <li><NavLink to="/" end className={linkClass}>Home</NavLink></li>
      <li><NavLink to="/available-foods" className={linkClass}>Available Foods</NavLink></li>
    </>
  );

  const authLinks = user ? (
    <>
      <li><NavLink to="/add-food" className={linkClass}>Donate Food</NavLink></li>
      <li><NavLink to="/manage-foods" className={linkClass}>My Donations</NavLink></li>
      <li><NavLink to="/my-requests" className={linkClass}>My Requests</NavLink></li>
    </>
  ) : null;

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18 items-center py-3">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-emerald-500/30 group-hover:scale-110 transition-transform">
              F2C
            </div>
            <div>
              <span className="font-black text-xl text-gray-900 tracking-tight">Food2</span>
              <span className="font-black text-xl bg-gradient-to-r from-emerald-500 to-green-500 bg-clip-text text-transparent tracking-tight">Charity</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <ul className="flex items-center gap-1">
              {publicLinks}
              {authLinks}
            </ul>

            <div className="w-px h-6 bg-gray-200 mx-3" />

            {user ? (
              <div className="flex items-center gap-2">
                {/* Dashboard Button */}
                <Link
                  to={getDashboardLink()}
                  className="text-xs font-bold bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  Dashboard
                </Link>

                <NotificationBell />

                <div className="relative group">
                  <button className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <img
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.email)}&background=059669&color=fff`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full border-2 border-emerald-200 object-cover"
                    />
                    <div className="text-left">
                      <div className="text-xs font-bold text-gray-800 leading-tight">{user.name || "User"}</div>
                      <div className="text-xs text-emerald-600 capitalize font-medium">{user.role}</div>
                    </div>
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>

                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all transform origin-top-right scale-95 group-hover:scale-100">
                    <div className="px-4 py-2.5 border-b border-gray-50">
                      <p className="text-sm font-bold text-gray-800">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full font-semibold capitalize">{user.role}</span>
                    </div>
                    <Link to={getDashboardLink()} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">Dashboard</Link>
                    <Link to={`${getDashboardLink()}/profile`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">Profile</Link>
                    <Link to="/add-food" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">Donate Food</Link>
                    <Link to="/my-requests" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">My Requests</Link>
                    <div className="border-t border-gray-50 mt-1 pt-1">
                      <button onClick={handleLogout} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-emerald-600 px-3 py-2 rounded-lg transition-colors">Log in</Link>
                <Link to="/register" className="text-sm font-bold bg-gradient-to-r from-emerald-500 to-green-500 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 hover:-translate-y-0.5 transition-all shadow-md shadow-emerald-500/20">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-2">
            {user && <NotificationBell />}
            <button onClick={() => setIsOpen(!isOpen)} className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 transition-colors">
              <AnimatePresence mode="wait">
                {isOpen ? (
                  <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} className="text-xl font-bold">X</motion.span>
                ) : (
                  <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} className="text-xl">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              <ul className="space-y-1">
                {publicLinks}
                {authLinks}
              </ul>

              {user ? (
                <div className="pt-3 border-t border-gray-100 mt-3">
                  <div className="flex items-center gap-3 px-3 py-2 mb-2">
                    <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "U")}&background=059669&color=fff`} className="w-10 h-10 rounded-full border-2 border-emerald-200" alt={user.name} />
                    <div>
                      <div className="font-bold text-gray-800 text-sm">{user.name}</div>
                      <div className="text-xs text-emerald-600 capitalize">{user.role}</div>
                    </div>
                  </div>
                  <Link to={getDashboardLink()} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Dashboard</Link>
                  <Link to={`${getDashboardLink()}/profile`} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">Profile</Link>
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 text-sm font-medium transition-colors">
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-3 border-t border-gray-100 mt-3">
                  <Link to="/login" onClick={() => setIsOpen(false)} className="text-center py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">Log in</Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="text-center py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl text-sm font-bold shadow-md">Get Started</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
