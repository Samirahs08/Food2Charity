import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import FoodCategoryIcon from "../components/FoodCategoryIcon";
import StatusBadge from "../components/StatusBadge";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FoodDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const res = await axios.get(`${API}/foods/${id}`);
        setFood(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchFood();
  }, [id]);

  const handleRequest = async () => {
    if (!user) return navigate("/login");
    setRequesting(true);
    try {
      await axios.post(`${API}/requests`, {
        foodId: id,
        foodName: food.foodName,
        requesterEmail: user.email,
        requesterName: user.name || user.email,
        donatorEmail: food.donator?.email,
        requestDate: new Date(),
      });
      toast.success("Food requested successfully!");
      navigate("/my-requests");
    } catch (err) { toast.error("Failed to request food"); }
    finally { setRequesting(false); }
  };

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center pt-28"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>;
  }

  if (!food) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-28">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Food Not Found</h2>
        <Link to="/available-foods" className="text-emerald-600 font-semibold hover:underline">Browse Available Foods</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          {food.foodImage && (
            <img src={food.foodImage} alt={food.foodName} className="w-full h-64 md:h-80 object-cover" />
          )}
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <FoodCategoryIcon category={food.category || food.foodCategory || "Other"} size="lg" />
                <div>
                  <h1 className="text-3xl font-black text-gray-900">{food.foodName}</h1>
                  <p className="text-gray-500 mt-1">{food.category || food.foodCategory || "Other"}</p>
                </div>
              </div>
              <StatusBadge status={food.status} size="lg" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-50 rounded-xl p-4"><p className="text-xs text-gray-500 mb-1">Quantity</p><p className="font-bold text-gray-900">{food.foodQuantity || food.quantity || "N/A"}</p></div>
              <div className="bg-gray-50 rounded-xl p-4"><p className="text-xs text-gray-500 mb-1">Pickup Location</p><p className="font-bold text-gray-900 truncate">{food.pickupLocation || food.pickupAddress || "N/A"}</p></div>
              <div className="bg-gray-50 rounded-xl p-4"><p className="text-xs text-gray-500 mb-1">Expires</p><p className="font-bold text-gray-900">{food.expiredDateTime ? new Date(food.expiredDateTime).toLocaleString() : "N/A"}</p></div>
            </div>

            {food.additionalNotes && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Additional Notes</h3>
                <p className="text-gray-600 bg-gray-50 rounded-xl p-4">{food.additionalNotes}</p>
              </div>
            )}

            {food.donator && (
              <div className="mb-8 bg-emerald-50/50 rounded-xl p-4 flex items-center gap-4">
                <img src={food.donator.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(food.donator.name || "D")}&background=059669&color=fff`}
                  alt="Donor" className="w-12 h-12 rounded-xl border-2 border-emerald-200 object-cover" />
                <div>
                  <p className="font-bold text-gray-800">{food.donator.name || food.donator.email}</p>
                  <p className="text-xs text-gray-500">Donor</p>
                </div>
              </div>
            )}

            {food.status === "available" && (!user || user.email !== food.donator?.email) && (
              <button onClick={handleRequest} disabled={requesting}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 text-lg">
                {requesting ? "Requesting..." : "Request This Food"}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FoodDetails;
