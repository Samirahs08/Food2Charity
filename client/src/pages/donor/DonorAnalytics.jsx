import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { FiPackage, FiBarChart2, FiTrendingUp, FiAward } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"];

const DonorAnalytics = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get(`${API}/api/analytics/donor/${user.email}`);
        setData(res.data);
      } catch (err) { console.error("Failed to fetch analytics:", err); }
      finally { setLoading(false); }
    };
    if (user?.email) fetchAnalytics();
  }, [user]);

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>;
  }

  if (!data) {
    return <div className="text-center py-20"><p className="text-gray-500">No analytics data available yet. Start donating!</p></div>;
  }

  const statCards = [
    { label: "Total Donations", value: data.stats?.totalDonations || 0, icon: FiPackage, color: "from-emerald-500 to-green-600" },
    { label: "Kg Donated", value: data.stats?.totalKgDonated || 0, icon: FiBarChart2, color: "from-blue-500 to-indigo-600" },
    { label: "Meals Enabled", value: data.stats?.mealsEnabled || 0, icon: FiTrendingUp, color: "from-amber-500 to-yellow-600" },
    { label: "Top Category", value: data.stats?.topCategory || "N/A", icon: FiAward, color: "from-violet-500 to-purple-600", isText: true },
  ];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">My Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track your donation impact over time</p>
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
              <div className={`${card.isText ? "text-lg" : "text-2xl"} font-black text-gray-900`}>{card.value}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Donations Over Time</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.donationsOverTime || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Category Breakdown</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.categoryBreakdown || []} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {(data.categoryBreakdown || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Monthly Totals</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.monthlyTotals || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
};

export default DonorAnalytics;
