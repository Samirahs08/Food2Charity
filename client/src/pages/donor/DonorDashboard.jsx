import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { FiPlus, FiPackage, FiTrendingUp, FiClock } from "react-icons/fi";
import StatusBadge from "../../components/StatusBadge";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DonorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, active: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API}/api/donations/my?email=${user.email}`);
        const donations = res.data || [];
        setStats({
          total: donations.length,
          pending: donations.filter(d => d.status === "pending").length,
          completed: donations.filter(d => d.status === "completed").length,
          active: donations.filter(d => d.status === "accepted").length,
        });
        setRecent(donations.slice(0, 5));
      } catch (err) { console.error("Failed to fetch donor data:", err); }
      finally { setLoading(false); }
    };
    if (user?.email) fetchData();
  }, [user]);

  const statCards = [
    { label: "Total Donations", value: stats.total, icon: FiPackage, color: "from-emerald-500 to-green-600" },
    { label: "Pending", value: stats.pending, icon: FiClock, color: "from-amber-500 to-yellow-600" },
    { label: "Active", value: stats.active, icon: FiTrendingUp, color: "from-blue-500 to-indigo-600" },
    { label: "Completed", value: stats.completed, icon: FiPackage, color: "from-green-500 to-emerald-600" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-black text-gray-900">
            Welcome back, {user?.name?.split(" ")[0] || "Donor"}!
          </motion.h1>
          <p className="text-gray-500 text-sm mt-0.5">Here's your donation overview</p>
        </div>
        <Link to="/donor/add" className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <FiPlus className="w-4 h-4" /> New Donation
        </Link>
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
          <h2 className="text-lg font-bold text-gray-900">Recent Donations</h2>
          <Link to="/donor/donations" className="text-sm font-semibold text-emerald-600 hover:text-emerald-500">View All</Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 font-medium mb-3">You haven't made any donations yet</p>
            <Link to="/donor/add" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors">
              <FiPlus className="w-4 h-4" /> Add Your First Donation
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((d) => (
              <div key={d._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center font-bold text-emerald-700 text-xs flex-shrink-0">
                  {(d.category || "Food").substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">{d.foodName}</p>
                  <p className="text-xs text-gray-500">{d.quantity} {d.unit} - {new Date(d.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={d.status} />
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DonorDashboard;
