import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { FiBarChart2, FiUsers, FiPackage, FiTrendingUp } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"];

const AdminAnalytics = () => {
  const [platform, setPlatform] = useState(null);
  const [demand, setDemand] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pRes, dRes] = await Promise.all([
          axios.get(`${API}/api/analytics/platform`),
          axios.get(`${API}/api/analytics/demand`),
        ]);
        setPlatform(pRes.data);
        setDemand(dRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  const overview = platform?.overview || {};
  const statCards = [
    { label: "Total Users", value: overview.totalUsers || 0, icon: FiUsers, color: "from-violet-500 to-purple-600" },
    { label: "Donors", value: overview.totalDonors || 0, icon: FiUsers, color: "from-emerald-500 to-green-600" },
    { label: "Receivers", value: overview.totalReceivers || 0, icon: FiUsers, color: "from-blue-500 to-indigo-600" },
    { label: "Donations", value: overview.totalDonations || 0, icon: FiPackage, color: "from-amber-500 to-yellow-600" },
  ];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiBarChart2 className="text-violet-500" /> Platform Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Comprehensive platform-wide insights and demand analytics</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-md`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-black text-gray-900">{card.value}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Donations vs Requests Over Time</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={platform?.donationsVsRequests || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="donations" stackId="1" stroke="#10b981" fill="#10b98130" strokeWidth={2} />
              <Area type="monotone" dataKey="requests" stackId="2" stroke="#3b82f6" fill="#3b82f630" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Fulfillment Rate</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={platform?.fulfillmentRate || []} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {(platform?.fulfillmentRate || []).map((entry, i) => <Cell key={i} fill={entry.fill || COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Category Demand vs Supply</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={demand?.categoryInsights || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="category" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="supply" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="demand" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Top Donors</h2>
          {(platform?.topDonors || []).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No donor data available</p>
          ) : (
            <div className="space-y-2">
              {(platform?.topDonors || []).map((d, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center text-xs font-black text-violet-600">{d.rank}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{d.name}</p>
                    <p className="text-xs text-gray-500">{d.count} donations - {d.kgTotal} kg</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
