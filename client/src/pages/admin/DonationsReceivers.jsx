import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { FiSearch, FiClipboard } from "react-icons/fi";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DonationsReceivers = () => {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchData = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      const res = await axios.get(`${API}/api/admin/donations-receivers?${params}`);
      setRecords(res.data.records || []);
      setStats(res.data.stats || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);
  const handleSearch = (e) => { e.preventDefault(); fetchData(); };

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiClipboard className="text-violet-500" /> Donations & Receivers</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track donation-to-receiver matching across the platform</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: stats.total || 0, color: "text-violet-600 bg-violet-50" },
          { label: "Completed", value: stats.completed || 0, color: "text-green-600 bg-green-50" },
          { label: "In Progress", value: stats.inProgress || 0, color: "text-blue-600 bg-blue-50" },
          { label: "Avg Rating", value: stats.avgRating || "N/A", color: "text-amber-600 bg-amber-50" },
        ].map((s, i) => (
          <div key={i} className={`rounded-2xl p-4 ${s.color}`}>
            <div className="text-2xl font-black">{s.value}</div>
            <div className="text-xs font-medium opacity-75">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by food, donor, or receiver..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <button type="submit" className="bg-violet-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl">Search</button>
        </form>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {records.length === 0 ? (
        <EmptyState type="data" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs font-semibold uppercase border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left">Food</th>
                <th className="px-5 py-3 text-left">Donor</th>
                <th className="px-5 py-3 text-left">Receiver</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="font-bold text-gray-800">{r.foodName}</div>
                    <div className="text-xs text-gray-500">{r.category} - {r.quantity} {r.unit}</div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-800">{r.donorName}</div>
                    <div className="text-xs text-gray-500">{r.donorEmail}</div>
                  </td>
                  <td className="px-5 py-3">
                    {r.receiverName ? (
                      <><div className="font-medium text-gray-800">{r.receiverName}</div><div className="text-xs text-gray-500">{r.receiverEmail}</div></>
                    ) : <span className="text-gray-400 text-xs">Not matched</span>}
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={r.donationStatus} /></td>
                  <td className="px-5 py-3 text-xs text-gray-500">{new Date(r.donatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DonationsReceivers;
