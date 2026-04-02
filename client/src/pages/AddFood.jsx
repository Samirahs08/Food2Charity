import { useContext, useState } from "react";
import { AuthContext } from "../providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { FiMapPin } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AddFood = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const foodData = {
      foodName: form.foodName.value.trim(),
      foodImage: form.foodImage.value.trim(),
      foodQuantity: form.foodQuantity.value.trim(),
      pickupLocation: form.pickupLocation.value.trim(),
      expiredDateTime: form.expiredDateTime.value,
      additionalNotes: form.additionalNotes.value.trim(),
      donator: {
        name: user?.name || user?.email,
        email: user?.email,
        photoURL: user?.photoURL,
      },
    };

    setSubmitting(true);
    try {
      await axios.post(`${API}/foods`, foodData);
      toast.success("Food added successfully!");
      navigate("/manage-foods");
    } catch (err) {
      toast.error("Failed to add food");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all";

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">Donate Food</h1>
          <p className="text-gray-500 mt-1">Share your surplus food with those in need</p>
        </motion.div>

        <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-5">

          <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Food Name *</label>
            <input name="foodName" type="text" required placeholder="e.g. Biryani, Rice..." className={inputClass} /></div>

          <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Food Image URL</label>
            <input name="foodImage" type="url" placeholder="https://example.com/food.jpg" className={inputClass} /></div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity *</label>
              <input name="foodQuantity" type="text" required placeholder="5 servings" className={inputClass} /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Pickup Location *</label>
              <input name="pickupLocation" type="text" required placeholder="123 Main St" className={inputClass} /></div>
          </div>

          <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Expiry Date & Time *</label>
            <input name="expiredDateTime" type="datetime-local" required className={inputClass} /></div>

          <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Additional Notes</label>
            <textarea name="additionalNotes" rows={3} placeholder="Allergens, special instructions..." className={inputClass} /></div>

          <button type="submit" disabled={submitting}
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 text-base">
            {submitting ? "Submitting..." : "Donate Food"}
          </button>
        </motion.form>
      </div>
    </div>
  );
};

export default AddFood;
