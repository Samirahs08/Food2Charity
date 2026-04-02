import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import FoodCategoryIcon from "../components/FoodCategoryIcon";
import { FiSearch, FiClock, FiMapPin } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AvailableFoods = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");

  const fetchFoods = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (sort) params.set("sort", sort);
      const res = await axios.get(`${API}/foods?${params}`);
      setFoods(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFoods(); }, [sort]);

  const handleSearch = (e) => { e.preventDefault(); fetchFoods(); };

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <h1 className="text-4xl font-black text-gray-900 mb-2">Available Foods</h1>
          <p className="text-gray-500 text-lg">Find and request available food donations near you</p>
        </motion.div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3 mb-8">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for food..."
                className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            </div>
            <button type="submit" className="bg-emerald-500 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-emerald-600">Search</button>
          </form>
          <select value={sort} onChange={(e) => setSort(e.target.value)}
            className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium">
            <option value="">Sort by</option>
            <option value="asc">Expiry: Soonest</option>
            <option value="desc">Expiry: Latest</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" /></div>
        ) : foods.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiSearch className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-1">No food available</h3>
            <p className="text-sm text-gray-400">Check back later for new listings or try a different search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {foods.map((food, i) => (
              <motion.div key={food._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/food/${food._id}`}
                  className="block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                  {food.foodImage && (
                    <div className="h-48 overflow-hidden">
                      <img src={food.foodImage} alt={food.foodName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <FoodCategoryIcon category={food.category || food.foodCategory || "Other"} />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-emerald-600 transition-colors">{food.foodName}</h3>
                        <p className="text-sm text-gray-500">{food.foodQuantity || "N/A"}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                      {food.pickupLocation && <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {food.pickupLocation}</span>}
                      {food.expiredDateTime && <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {new Date(food.expiredDateTime).toLocaleDateString()}</span>}
                    </div>
                    {food.donator && (
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                        <img src={food.donator.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(food.donator.name || "D")}&background=059669&color=fff`}
                          alt="" className="w-6 h-6 rounded-full border border-emerald-200" />
                        <span className="text-xs text-gray-600 font-medium">{food.donator.name || food.donator.email}</span>
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AvailableFoods;
