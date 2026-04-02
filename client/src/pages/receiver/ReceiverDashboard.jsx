import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { FiSearch, FiZap, FiHeart, FiClock } from "react-icons/fi";
import StatusBadge from "../../components/StatusBadge";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ReceiverDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [recent, setRecent] = useState([]);
  const [availableCount, setAvailableCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqRes, donRes] = await Promise.all([
          axios.get(`${API}/api/requests/my?email=${user.email}`),
          axios.get(`${API}/api/donations/available`),
        ]);
        const requests = reqRes.data || [];
        setStats({
          total: requests.length,
          pending: requests.filter(r => r.status === "pending").length,
          completed: requests.filter(r => r.status === "completed").length,
        });
        setRecent(requests.slice(0, 5));
        setAvailableCount((donRes.data || []).length);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    if (user?.email) fetchData();
  }, [user]);

  const statCards = [
    { label: "My Requests", value: stats.total, icon: FiHeart, color: "from-teal-500 to-emerald-600" },
    { label: "Pending", value: stats.pending, icon: FiClock, color: "from-amber-500 to-yellow-600" },
    { label: "Completed", value: stats.completed, icon: FiHeart, color: "from-green-500 to-emerald-600" },
    { label: "Available Now", value: availableCount, icon: FiSearch, color: "from-blue-500 to-indigo-600" },
  ];

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-black text-gray-900">
            Welcome, {user?.name?.split(" ")[0] || "Receiver"}!
          </motion.h1>
          <p className="text-gray-500 text-sm mt-0.5">Find and request food near you</p>
        </div>
        <div className="flex gap-3">
          <Link to="/receiver/smart-match" className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-purple-500 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md shadow-violet-500/25 hover:-translate-y-0.5 transition-all">
            <FiZap className="w-4 h-4" /> Smart Match
          </Link>
          <Link to="/receiver/browse" className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md shadow-teal-500/25 hover:-translate-y-0.5 transition-all">
            <FiSearch className="w-4 h-4" /> Browse Food
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-md`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-black text-gray-900">{card.value}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </motion.div>
          );
        })}
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Recent Requests</h2>
          <Link to="/receiver/requests" className="text-sm font-semibold text-teal-600 hover:text-teal-500">View All</Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 font-medium mb-3">No requests yet</p>
            <Link to="/receiver/browse" className="inline-flex items-center gap-2 text-sm font-bold text-teal-600 bg-teal-50 px-4 py-2 rounded-xl hover:bg-teal-100 transition-colors">
              <FiSearch className="w-4 h-4" /> Browse Available Food
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((r) => (
              <div key={r._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center font-bold text-teal-700 text-sm flex-shrink-0">
                  {(r.donationName || "F").charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">{r.donationName}</p>
                  <p className="text-xs text-gray-500">From: {r.donorName} - {new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ReceiverDashboard;
