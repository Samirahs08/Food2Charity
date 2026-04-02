import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { SocketContext } from "../../providers/SocketProvider";
import { motion } from "framer-motion";
import axios from "axios";
import { FiUsers, FiPackage, FiCheckCircle, FiTrendingUp, FiActivity } from "react-icons/fi";
import LocationMap from "../../components/LocationMap";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const { events } = useContext(SocketContext);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          axios.get(`${API}/api/admin/stats`),
          axios.get(`${API}/api/admin/activity`),
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers || 0, icon: FiUsers, color: "from-violet-500 to-purple-600" },
    { label: "Total Donations", value: stats?.totalDonations || 0, icon: FiPackage, color: "from-emerald-500 to-green-600" },
    { label: "Fulfilled", value: stats?.fulfilledRequests || 0, icon: FiCheckCircle, color: "from-blue-500 to-indigo-600" },
    { label: "Food Saved (kg)", value: stats?.foodSavedKg || 0, icon: FiTrendingUp, color: "from-amber-500 to-yellow-600" },
  ];

  const activityTypeConfig = {
    donation: { bg: "bg-emerald-50", text: "text-emerald-600" },
    request:  { bg: "bg-blue-50",    text: "text-blue-600" },
    match:    { bg: "bg-violet-50",  text: "text-violet-600" },
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Platform-wide overview and monitoring</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-md`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-black text-gray-900">{card.value.toLocaleString()}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><FiActivity className="w-5 h-5 text-violet-500" /> Recent Activity</h2>
          {activity.length === 0 ? (
            <p className="py-8 text-center text-gray-400 text-sm">No recent activity</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {activity.slice(0, 15).map((a, i) => {
                const config = activityTypeConfig[a.type] || activityTypeConfig.donation;
                return (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                      <div className={`w-2 h-2 rounded-full ${config.text === "text-emerald-600" ? "bg-emerald-500" : config.text === "text-blue-600" ? "bg-blue-500" : "bg-violet-500"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{a.title}</p>
                      <p className="text-xs text-gray-500">{a.user} - {new Date(a.time).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs font-semibold capitalize ${config.text}`}>{a.type}</span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Live Events ({events.length})</h2>
          {events.length === 0 ? (
            <p className="py-8 text-center text-gray-400 text-sm">Waiting for real-time events...</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {events.slice(0, 15).map((ev, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-violet-50/50">
                  <span className="w-2 h-2 bg-violet-500 rounded-full animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800">{ev.type}</p>
                    <p className="text-xs text-gray-500 truncate">{ev.data?.foodName || ev.data?.donationName || "Event"}</p>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(ev.time).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <LocationMap />
    </div>
  );
};

export default AdminDashboard;
