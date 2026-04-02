import { useContext, useState } from "react";
import { AuthContext } from "../../providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { FiMapPin } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const categories = ["Cooked Food", "Raw Vegetables", "Packaged Food", "Beverages", "Dairy", "Grains", "Fruits", "Bakery", "Other"];

const AddDonation = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [pickupAddress, setPickupAddress] = useState(user?.location || "");
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);

  const detectLocation = () => {
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const city = data.address?.city || data.address?.town || data.address?.state || "Your Location";
          setPickupAddress(`${city} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        } catch { setPickupAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`); }
        setDetecting(false);
      },
      () => { setDetecting(false); toast.error("Location access denied."); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const foodName = form.foodName.value.trim();
    const category = form.category.value;
    const quantity = form.quantity.value;
    const unit = form.unit.value;
    const expiredDateTime = form.expiredDateTime.value;
    const photoURL = form.photoURL.value.trim();
    const notes = form.notes.value.trim();
    const urgent = form.urgent.checked;

    if (!foodName || !category || !quantity || !unit || !expiredDateTime) {
      return toast.error("Please fill in all required fields");
    }

    setLoading(true);
    try {
      const donation = {
        foodName, category, quantity, unit, expiredDateTime, photoURL,
        pickupAddress: pickupAddress || user?.location || "",
        lat, lng, notes, urgent,
        donorEmail: user.email, donorName: user.name,
        location: pickupAddress,
      };
      const res = await axios.post(`${API}/api/donations`, donation);

      // Trigger smart matching
      try {
        await axios.post(`${API}/api/match/run`, { donationId: res.data.insertedId });
      } catch (matchErr) { console.warn("Matching skipped:", matchErr); }

      toast.success("Donation listed successfully!");
      navigate("/donor/donations");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to create donation"); }
    finally { setLoading(false); }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all";

  return (
    <div className="max-w-2xl space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">Add New Donation</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details about the food you'd like to donate</p>
      </motion.div>

      <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-5">

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Food Name *</label>
          <input name="foodName" type="text" required placeholder="e.g. Biryani, Rice, Bread..." className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category *</label>
            <select name="category" required className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity *</label>
            <div className="flex gap-2">
              <input name="quantity" type="number" min="1" required placeholder="5" className={`${inputClass} flex-1`} />
              <select name="unit" required className={`${inputClass} w-32`}>
                <option value="servings">servings</option>
                <option value="kg">kg</option>
                <option value="boxes">boxes</option>
                <option value="liters">liters</option>
                <option value="pieces">pieces</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Best Before / Expiry *</label>
          <input name="expiredDateTime" type="datetime-local" required className={inputClass} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pickup Location</label>
          <div className="flex gap-2">
            <input name="pickupAddress" type="text" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="123 Main St, City" className={`${inputClass} flex-1`} />
            <button type="button" onClick={detectLocation} disabled={detecting}
              className="px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors disabled:opacity-50 font-medium text-sm whitespace-nowrap flex items-center gap-1">
              <FiMapPin className="w-4 h-4" /> {detecting ? "Detecting..." : "Detect"}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Photo URL (Optional)</label>
          <input name="photoURL" type="url" placeholder="https://example.com/food-photo.jpg" className={inputClass} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes (Optional)</label>
          <textarea name="notes" rows={3} placeholder="Special instructions, allergens, portions..." className={inputClass} />
        </div>

        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <input id="urgent" name="urgent" type="checkbox" className="w-4 h-4 accent-red-500" />
          <label htmlFor="urgent" className="text-sm font-semibold text-red-600 cursor-pointer">
            Mark as Urgent (expiring soon or time-sensitive)
          </label>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Listing Donation...
            </span>
          ) : "List Donation"}
        </button>
      </motion.form>
    </div>
  );
};

export default AddDonation;
