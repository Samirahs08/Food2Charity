import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import FoodCategoryIcon from "../../components/FoodCategoryIcon";
import EmptyState from "../../components/EmptyState";
import { FiZap, FiMapPin, FiClock, FiTrendingUp } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SmartMatch = () => {
  const { user } = useContext(AuthContext);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(null);
  const [userCoords, setUserCoords] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => console.warn("Location not available")
    );
  }, []);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const params = userCoords ? `?lat=${userCoords.lat}&lng=${userCoords.lng}` : "";
        const res = await axios.get(`${API}/api/donations/available${params}`);
        setDonations(res.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchMatches();
  }, [userCoords]);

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

  const getScoreColor = (score) => {
    if (score >= 70) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 40) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiZap className="text-violet-500" /> Smart Match</h1>
        <p className="text-gray-500 text-sm mt-0.5">AI-powered food matching based on proximity, urgency, and freshness</p>
      </motion.div>

      {!userCoords && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-5 py-3 text-sm font-medium flex items-center gap-2">
          <FiMapPin className="w-4 h-4" /> Enable location access for better proximity matching
        </div>
      )}

      {donations.length === 0 ? (
        <EmptyState type="search" actionLabel="Browse All Food" actionLink="/receiver/browse" />
      ) : (
        <div className="space-y-4">
          {donations.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <FoodCategoryIcon category={d.category} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{d.foodName}</h3>
                      <p className="text-sm text-gray-500">{d.category} - {d.quantity} {d.unit}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.matchScore != null && (
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getScoreColor(d.matchScore)}`}>
                          <FiTrendingUp className="inline w-3 h-3 mr-1" />{d.matchScore}% match
                        </span>
                      )}
                      {d.urgent && <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-600 border border-red-200">Urgent</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {d.pickupAddress || d.location || "Not specified"}</span>
                    {d.distance != null && <span>{d.distance.toFixed(1)} km away</span>}
                    <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {new Date(d.createdAt).toLocaleDateString()}</span>
                    <span>By: {d.donorName}</span>
                  </div>

                  <div className="mt-3">
                    <button onClick={() => handleRequest(d._id, d.foodName)} disabled={requesting === d._id}
                      className="bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-violet-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-50">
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

export default SmartMatch;
