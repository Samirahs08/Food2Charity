import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import EmptyState from "../../components/EmptyState";
import { FiLink, FiCheckCircle, FiXCircle } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const PendingMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchMatches = async () => {
    try {
      const res = await axios.get(`${API}/api/match/all`);
      setMatches(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMatches(); }, []);

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      await axios.patch(`${API}/api/match/${id}/approve`);
      toast.success("Match approved!");
      fetchMatches();
    } catch (err) { toast.error("Failed to approve match"); }
    finally { setActionLoading(null); }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await axios.patch(`${API}/api/match/${id}/reject`);
      toast.success("Match rejected.");
      fetchMatches();
    } catch (err) { toast.error("Failed to reject match"); }
    finally { setActionLoading(null); }
  };

  const pendingMatches = matches.filter((m) => m.status === "pending");
  const resolvedMatches = matches.filter((m) => m.status !== "pending");

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiLink className="text-violet-500" /> Smart Matches</h1>
        <p className="text-gray-500 text-sm mt-0.5">Review and approve AI-generated donation matches</p>
      </motion.div>

      <h2 className="text-lg font-bold text-gray-800">Pending Approval ({pendingMatches.length})</h2>

      {pendingMatches.length === 0 ? (
        <EmptyState type="data" />
      ) : (
        <div className="space-y-4">
          {pendingMatches.map((m, i) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{m.donationName}</h3>
                  <p className="text-sm text-gray-500">Donor: {m.donorName} ({m.donorEmail})</p>
                  <div className="flex gap-2 mt-1.5">
                    {m.category && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">{m.category}</span>}
                    {m.urgent && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600">Urgent</span>}
                  </div>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700">Pending Review</span>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Top Matched Receivers:</h4>
                <div className="space-y-2">
                  {(m.suggestions || []).slice(0, 3).map((s, j) => (
                    <div key={j} className={`flex items-center justify-between p-3 rounded-xl border ${j === 0 ? "bg-violet-50 border-violet-200" : "bg-gray-50 border-gray-200"}`}>
                      <div>
                        <span className="text-sm font-bold text-gray-800">{s.receiverName}</span>
                        <span className="text-xs text-gray-500 ml-2">({s.receiverEmail})</span>
                        {s.receiverLocation && <span className="text-xs text-gray-400 ml-2">{s.receiverLocation}</span>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-black ${s.score >= 70 ? "text-green-600" : s.score >= 40 ? "text-amber-600" : "text-gray-500"}`}>
                          {s.score}/100
                        </span>
                        {j === 0 && <span className="text-xs bg-violet-500 text-white px-2 py-0.5 rounded-full font-semibold">Best Match</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => handleApprove(m._id)} disabled={actionLoading === m._id}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 text-white rounded-xl font-bold text-sm hover:bg-green-600 disabled:opacity-50 transition-colors shadow-md shadow-green-500/25">
                  <FiCheckCircle className="w-4 h-4" /> Approve Match
                </button>
                <button onClick={() => handleReject(m._id)} disabled={actionLoading === m._id}
                  className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors">
                  <FiXCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {resolvedMatches.length > 0 && (
        <>
          <h2 className="text-lg font-bold text-gray-800 mt-8">Resolved ({resolvedMatches.length})</h2>
          <div className="space-y-2">
            {resolvedMatches.slice(0, 10).map((m) => (
              <div key={m._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between">
                <div>
                  <span className="font-bold text-gray-800">{m.donationName}</span>
                  <span className="text-xs text-gray-500 ml-2">by {m.donorName}</span>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${m.status === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PendingMatches;
