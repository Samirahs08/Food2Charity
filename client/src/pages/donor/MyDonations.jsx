import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import StatusBadge from "../../components/StatusBadge";
import FoodCategoryIcon from "../../components/FoodCategoryIcon";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MyDonations = () => {
  const { user } = useContext(AuthContext);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDonations = async () => {
    try {
      const res = await axios.get(`${API}/api/donations/my?email=${user.email}`);
      setDonations(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.email) fetchDonations(); }, [user]);

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await axios.patch(`${API}/api/donations/${cancelTarget}/cancel`);
      toast.success("Donation cancelled.");
      setCancelTarget(null);
      fetchDonations();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to cancel"); }
    finally { setActionLoading(false); }
  };

  const handleConfirm = async () => {
    setActionLoading(true);
    try {
      await axios.patch(`${API}/api/donations/${confirmTarget}/confirm`);
      toast.success("Donation marked as completed!");
      setConfirmTarget(null);
      fetchDonations();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to confirm"); }
    finally { setActionLoading(false); }
  };

  const filtered = filter === "all" ? donations : donations.filter((d) => d.status === filter);
  const filters = ["all", "pending", "accepted", "completed", "cancelled"];

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">My Donations</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track and manage all your food donations</p>
      </motion.div>

      <div className="flex gap-1.5 bg-gray-100 rounded-xl p-1 flex-wrap">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${filter === f ? "bg-white text-emerald-600 shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
            {f} ({f === "all" ? donations.length : donations.filter((d) => d.status === f).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState type="donation" actionLabel="Add Donation" actionLink="/donor/add" />
      ) : (
        <div className="space-y-3">
          {filtered.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <FoodCategoryIcon category={d.category} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{d.foodName}</h3>
                      <p className="text-sm text-gray-500">{d.category} - {d.quantity} {d.unit}</p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
                    {d.pickupAddress && <span>Location: {d.pickupAddress}</span>}
                    <span>Listed: {new Date(d.createdAt).toLocaleDateString()}</span>
                    {d.expiredDateTime && <span>Expires: {new Date(d.expiredDateTime).toLocaleDateString()}</span>}
                    {d.urgent && <span className="text-red-600 font-semibold">Urgent</span>}
                  </div>
                  {d.matchedReceiverId && (
                    <p className="mt-2 text-xs text-blue-600 font-medium">Matched with: {d.matchedReceiverId}</p>
                  )}
                  <div className="mt-3 flex gap-2">
                    {d.status === "pending" && (
                      <button onClick={() => setCancelTarget(d._id)} className="text-xs font-semibold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                        Cancel
                      </button>
                    )}
                    {d.status === "accepted" && (
                      <button onClick={() => setConfirmTarget(d._id)} className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors">
                        Confirm Pickup Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ConfirmModal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={handleCancel}
        title="Cancel Donation?" message="This donation will be removed from listings. This action cannot be undone."
        confirmLabel="Yes, Cancel It" variant="danger" loading={actionLoading} />

      <ConfirmModal isOpen={!!confirmTarget} onClose={() => setConfirmTarget(null)} onConfirm={handleConfirm}
        title="Confirm Pickup Complete?" message="Mark this donation as successfully picked up by the receiver."
        confirmLabel="Yes, Confirm" variant="info" loading={actionLoading} />
    </div>
  );
};

export default MyDonations;
