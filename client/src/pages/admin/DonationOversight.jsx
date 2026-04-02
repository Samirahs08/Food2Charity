import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import StatusBadge from "../../components/StatusBadge";
import FoodCategoryIcon from "../../components/FoodCategoryIcon";
import EmptyState from "../../components/EmptyState";
import { FiSearch, FiPackage } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DonationOversight = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const fetchDonations = async () => {
    try {
      const params = new URLSearchParams();
      if (filter) params.set("status", filter);
      if (search) params.set("search", search);
      const res = await axios.get(`${API}/api/admin/donations?${params}`);
      setDonations(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDonations(); }, [filter]);

  const handleForce = async (id, action) => {
    setActionLoading(id);
    try {
      await axios.patch(`${API}/api/admin/donations/${id}/force`, { action });
      toast.success(`Donation ${action === "complete" ? "completed" : "cancelled"} by admin.`);
      fetchDonations();
    } catch (err) { toast.error("Failed to force action"); }
    finally { setActionLoading(null); }
  };

  const handleSearch = (e) => { e.preventDefault(); fetchDonations(); };
  const filters = ["", "pending", "accepted", "completed", "cancelled"];

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiPackage className="text-violet-500" /> Donation Oversight</h1>
        <p className="text-gray-500 text-sm mt-0.5">Monitor and manage all donations on the platform</p>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search donations..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <button type="submit" className="bg-violet-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl">Search</button>
        </form>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium">
          <option value="">All Statuses</option>
          {filters.filter(Boolean).map((f) => <option key={f} value={f} className="capitalize">{f}</option>)}
        </select>
      </div>

      {donations.length === 0 ? (
        <EmptyState type="donation" />
      ) : (
        <div className="space-y-3">
          {donations.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <FoodCategoryIcon category={d.category} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-bold text-gray-900">{d.foodName}</h3>
                      <p className="text-sm text-gray-500">{d.category} - {d.quantity} {d.unit}</p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
                    <span>Donor: {d.donorName} ({d.donorEmail})</span>
                    <span>Listed: {new Date(d.createdAt).toLocaleDateString()}</span>
                    {d.urgent && <span className="text-red-600 font-semibold">Urgent</span>}
                  </div>
                  {(d.status === "pending" || d.status === "accepted") && (
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => handleForce(d._id, "complete")} disabled={actionLoading === d._id}
                        className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 disabled:opacity-50">
                        Force Complete
                      </button>
                      <button onClick={() => handleForce(d._id, "cancel")} disabled={actionLoading === d._id}
                        className="text-xs font-semibold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 disabled:opacity-50">
                        Force Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DonationOversight;
