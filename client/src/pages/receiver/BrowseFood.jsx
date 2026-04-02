import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import FoodCategoryIcon from "../../components/FoodCategoryIcon";
import EmptyState from "../../components/EmptyState";
import { FiSearch, FiMapPin, FiClock } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const categories = ["", "Cooked Food", "Raw Vegetables", "Packaged Food", "Beverages", "Dairy", "Grains", "Fruits", "Bakery", "Other"];

const BrowseFood = () => {
  const { user } = useContext(AuthContext);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [requesting, setRequesting] = useState(null);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      const res = await axios.get(`${API}/api/donations/available?${params}`);
      setDonations(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDonations(); }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDonations();
  };

  const handleRequest = async (donationId, foodName) => {
    setRequesting(donationId);
    try {
      await axios.post(`${API}/api/requests`, {
        donationId, receiverEmail: user.email, receiverName: user.name,
      });
      toast.success(`Requested "${foodName}" successfully!`);
      setDonations((prev) => prev.filter((d) => d._id !== donationId));
    } catch (err) { toast.error(err.response?.data?.message || "Failed to request"); }
    finally { setRequesting(null); }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">Browse Available Food</h1>
        <p className="text-gray-500 text-sm mt-0.5">Search and filter through available donations</p>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search food..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition-all" />
          </div>
          <button type="submit" className="bg-teal-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-teal-600 transition-colors">Search</button>
        </form>
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-400">
          <option value="">All Categories</option>
          {categories.filter(Boolean).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin" /></div>
      ) : donations.length === 0 ? (
        <EmptyState type="search" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {donations.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <FoodCategoryIcon category={d.category} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{d.foodName}</h3>
                  <p className="text-xs text-gray-500">{d.category} - {d.quantity} {d.unit}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {d.pickupAddress || "Not specified"}</span>
                    <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {new Date(d.createdAt).toLocaleDateString()}</span>
                  </div>
                  {d.urgent && <span className="inline-block mt-1.5 text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Urgent</span>}
                  <div className="mt-3">
                    <button onClick={() => handleRequest(d._id, d.foodName)} disabled={requesting === d._id}
                      className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50">
                      {requesting === d._id ? "Requesting..." : "Request This Food"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseFood;
