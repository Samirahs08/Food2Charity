import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../providers/AuthProvider";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import FoodCategoryIcon from "../components/FoodCategoryIcon";
import ConfirmModal from "../components/ConfirmModal";
import { FiPlus, FiEdit2, FiTrash2, FiClock, FiMapPin } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ManageMyFoods = () => {
  const { user } = useContext(AuthContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchFoods = async () => {
    try {
      const res = await axios.get(`${API}/foods/donor/${user.email}`);
      setFoods(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.email) fetchFoods(); }, [user]);

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await axios.delete(`${API}/foods/${deleteTarget}`);
      toast.success("Food deleted.");
      setDeleteTarget(null);
      fetchFoods();
    } catch (err) { toast.error("Failed to delete food"); }
    finally { setActionLoading(false); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const form = e.target;
    const foodData = {
      foodName: form.foodName.value,
      foodImage: form.foodImage.value,
      foodQuantity: form.foodQuantity.value,
      pickupLocation: form.pickupLocation.value,
      expiredDateTime: form.expiredDateTime.value,
      additionalNotes: form.additionalNotes.value,
      donator: { name: user.name, email: user.email, photoURL: user.photoURL },
    };
    setSubmitting(true);
    try {
      await axios.post(`${API}/foods`, foodData);
      toast.success("Food added successfully!");
      setShowAddForm(false);
      fetchFoods();
    } catch (err) { toast.error("Failed to add food"); }
    finally { setSubmitting(false); }
  };

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center pt-28"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900">My Food Listings</h1>
            <p className="text-gray-500 mt-1">Manage your food donations</p>
          </div>
          <button onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md hover:-translate-y-0.5 transition-all">
            <FiPlus className="w-4 h-4" /> Add Food
          </button>
        </motion.div>

        {showAddForm && (
          <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleAdd}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Add New Food</h2>
            <input name="foodName" required placeholder="Food name" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            <input name="foodImage" placeholder="Image URL" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            <div className="grid grid-cols-2 gap-4">
              <input name="foodQuantity" required placeholder="Quantity (e.g. 5 servings)" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
              <input name="pickupLocation" required placeholder="Pickup location" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            </div>
            <input name="expiredDateTime" type="datetime-local" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            <textarea name="additionalNotes" rows={2} placeholder="Additional notes..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={submitting} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 disabled:opacity-50">
                {submitting ? "Adding..." : "Add Food"}
              </button>
            </div>
          </motion.form>
        )}

        {foods.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 font-medium mb-4">You haven't listed any food yet</p>
            <button onClick={() => setShowAddForm(true)} className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-5 py-3 rounded-xl hover:bg-emerald-100">
              <FiPlus className="w-4 h-4" /> Add Your First Food
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {foods.map((food, i) => (
              <motion.div key={food._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex">
                  {food.foodImage && (
                    <img src={food.foodImage} alt={food.foodName} className="w-32 h-32 object-cover hidden sm:block" />
                  )}
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FoodCategoryIcon category={food.category || food.foodCategory || "Other"} />
                        <div>
                          <h3 className="font-bold text-gray-900">{food.foodName}</h3>
                          <p className="text-sm text-gray-500">{food.foodQuantity}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${food.status === "available" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {food.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                      {food.pickupLocation && <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {food.pickupLocation}</span>}
                      {food.expiredDateTime && <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {new Date(food.expiredDateTime).toLocaleDateString()}</span>}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => setDeleteTarget(food._id)} className="text-xs font-semibold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 flex items-center gap-1">
                        <FiTrash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <ConfirmModal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
          title="Delete Food?" message="This food listing will be permanently removed." confirmLabel="Yes, Delete" variant="danger" loading={actionLoading} />
      </div>
    </div>
  );
};

export default ManageMyFoods;
