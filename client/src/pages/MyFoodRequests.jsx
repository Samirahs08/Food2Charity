import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import { FiClock, FiTrash2 } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MyFoodRequests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`${API}/requests/${user.email}`);
      setRequests(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.email) fetchRequests(); }, [user]);

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await axios.delete(`${API}/requests/${cancelTarget}`);
      toast.success("Request cancelled.");
      setCancelTarget(null);
      fetchRequests();
    } catch (err) { toast.error("Failed to cancel request"); }
    finally { setActionLoading(false); }
  };

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center pt-28"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">My Food Requests</h1>
          <p className="text-gray-500 mt-1">Track food you've requested from donors</p>
        </motion.div>

        {requests.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 font-medium">You haven't made any requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req, i) => (
              <motion.div key={req._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex">
                  {req.foodDetails?.foodImage && (
                    <img src={req.foodDetails.foodImage} alt={req.foodDetails.foodName} className="w-32 h-32 object-cover hidden sm:block" />
                  )}
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{req.foodDetails?.foodName || "Food Item"}</h3>
                        <p className="text-sm text-gray-500">Donor: {req.foodDetails?.donator?.name || req.foodDetails?.donator?.email || "Unknown"}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${req.foodDetails?.status === "available" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {req.foodDetails?.status || "requested"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                      {req.foodDetails?.pickupLocation && <span>{req.foodDetails.pickupLocation}</span>}
                      <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> Requested: {new Date(req.requestDate).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-3">
                      <button onClick={() => setCancelTarget(req._id)}
                        className="text-xs font-semibold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 flex items-center gap-1">
                        <FiTrash2 className="w-3 h-3" /> Cancel Request
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <ConfirmModal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={handleCancel}
          title="Cancel Request?" message="This will release the food for other users." confirmLabel="Yes, Cancel" variant="danger" loading={actionLoading} />
      </div>
    </div>
  );
};

export default MyFoodRequests;
