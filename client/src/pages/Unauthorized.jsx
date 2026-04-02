import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLock } from "react-icons/fi";

const Unauthorized = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
      <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
        className="w-24 h-24 bg-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
        <FiLock className="w-12 h-12 text-red-500" />
      </motion.div>
      <h1 className="text-4xl font-black text-gray-900 mb-2">Access Denied</h1>
      <p className="text-gray-500 mb-8">You don't have permission to access this page. Please log in with an authorized account.</p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link to="/login" className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold px-6 py-3 rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          Log In
        </Link>
        <Link to="/" className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition-all">
          Home
        </Link>
      </div>
    </motion.div>
  </div>
);

export default Unauthorized;
