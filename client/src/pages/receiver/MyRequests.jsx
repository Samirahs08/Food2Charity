import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MyRequests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`${API}/api/requests/my?email=${user.email}`);
      setRequests(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.email) fetchRequests(); }, [user]);

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await axios.patch(`${API}/api/requests/${cancelTarget}/cancel`);
      toast.success("Request cancelled.");
      setCancelTarget(null);
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to cancel"); }
    finally { setActionLoading(false); }
  };

  const handleRate = async () => {
    setActionLoading(true);
    try {
      await axios.post(`${API}/api/requests/${ratingTarget}/rate`, { rating, comment });
      toast.success("Thank you for your feedback!");
      setRatingTarget(null); setRating(5); setComment("");
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to submit rating"); }
    finally { setActionLoading(false); }
  };

  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);
  const filters = ["all", "pending", "accepted", "completed", "cancelled"];

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">My Requests</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track the status of your food requests</p>
      </motion.div>

      <div className="flex gap-1.5 bg-gray-100 rounded-xl p-1 flex-wrap">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${filter === f ? "bg-white text-teal-600 shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
            {f} ({f === "all" ? requests.length : requests.filter((r) => r.status === f).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState type="request" actionLabel="Browse Food" actionLink="/receiver/browse" />
      ) : (
        <div className="space-y-3">
          {filtered.map((r, i) => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{r.donationName}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">From: {r.donorName} ({r.donorEmail})</p>
                  <p className="text-xs text-gray-400 mt-1">Requested: {new Date(r.createdAt).toLocaleDateString()}</p>
                  {r.note && <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2">Note: {r.note}</p>}
                  {r.rating && <p className="text-xs text-amber-600 font-semibold mt-2">Rating: {r.rating}/5</p>}
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-3 flex gap-2">
                {r.status === "pending" && (
                  <button onClick={() => setCancelTarget(r._id)} className="text-xs font-semibold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors">Cancel</button>
                )}
                {r.status === "completed" && !r.rating && (
                  <button onClick={() => setRatingTarget(r._id)} className="text-xs font-semibold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors">Rate Donor</button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ConfirmModal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={handleCancel}
        title="Cancel Request?" message="This will release the donation for other receivers." confirmLabel="Yes, Cancel" variant="danger" loading={actionLoading} />

      {/* Rating Modal */}
      {ratingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setRatingTarget(null)}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Rate Your Experience</h3>
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)}
                  className={`w-10 h-10 rounded-lg text-lg font-bold transition-colors ${star <= rating ? "bg-amber-400 text-white" : "bg-gray-100 text-gray-400"}`}>
                  {star}
                </button>
              ))}
            </div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Leave a comment (optional)"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setRatingTarget(null)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleRate} disabled={actionLoading} className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 disabled:opacity-50">
                {actionLoading ? "Submitting..." : "Submit Rating"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MyRequests;
