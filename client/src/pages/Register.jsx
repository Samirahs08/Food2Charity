import { useContext, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../providers/AuthProvider";
import { motion, AnimatePresence } from "framer-motion";
import { FiEye, FiEyeOff, FiAlertTriangle, FiMapPin, FiArrowRight } from "react-icons/fi";

const Register = () => {
  const { registerUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get("role") || "donor");
  const [detecting, setDetecting] = useState(false);
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const detectLocation = () => {
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const city = data.address?.city || data.address?.town || data.address?.state || "Your Location";
          setLocation(`${city} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        } catch { setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`); }
        setDetecting(false);
      },
      () => { setDetecting(false); setError("Location access denied."); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;

    if (password !== confirm) return setError("Passwords do not match.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      await registerUser({ name, email, password, role, phone, location });
      if (role === "donor") navigate("/donor");
      else if (role === "receiver") navigate("/receiver");
      else navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-emerald-50/30 to-gray-100 py-12 px-4 pt-28">
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4 }}
        className="max-w-lg w-full bg-white rounded-3xl shadow-2xl shadow-emerald-500/10 border border-gray-100 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-emerald-500 via-green-400 to-teal-500" />
        <div className="p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center text-white font-black text-lg mx-auto mb-4 shadow-lg shadow-emerald-500/30">F2C</div>
            <h1 className="text-3xl font-black text-gray-900">Join Food2Charity</h1>
            <p className="text-gray-500 mt-1">Create your account and start making a difference</p>
          </div>

          <div className="mb-8">
            <p className="text-sm font-semibold text-gray-600 mb-3 text-center">I want to...</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "donor", label: "Donate Food", desc: "Share your surplus" },
                { value: "receiver", label: "Receive Food", desc: "Find food near you" },
              ].map((r) => (
                <button key={r.value} type="button" id={`role-${r.value}`} onClick={() => setRole(r.value)}
                  className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
                    role === r.value ? "border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-100" : "border-gray-200 hover:border-emerald-300 hover:bg-gray-50"
                  }`}>
                  <AnimatePresence>
                    {role === r.value && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                        className="absolute top-3 right-3 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <span className="font-bold text-gray-900 block text-sm">{r.label}</span>
                  <span className="text-xs text-gray-500">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <FiAlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <input name="name" type="text" required placeholder="Jane Smith" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <input name="email" type="email" required placeholder="jane@example.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
              <input name="phone" type="tel" placeholder="+1 555 000 0000" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location</label>
              <div className="flex gap-2">
                <input name="location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State or coordinates"
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
                <button type="button" onClick={detectLocation} disabled={detecting} title="Auto-detect location"
                  className="px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors disabled:opacity-50 font-medium text-sm whitespace-nowrap flex items-center gap-1">
                  <FiMapPin className="w-4 h-4" /> {detecting ? "Detecting..." : "Detect"}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input name="password" type={showPass ? "text" : "password"} required placeholder="Min. 6 characters"
                  className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input name="confirm" type={showConfirm ? "text" : "password"} required placeholder="Repeat password"
                  className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-1">
              <input id="terms" type="checkbox" required className="mt-1 accent-emerald-500 w-4 h-4" />
              <label htmlFor="terms" className="text-sm text-gray-500">
                I agree to the <a href="#" className="text-emerald-600 hover:underline font-medium">Terms of Service</a> and <a href="#" className="text-emerald-600 hover:underline font-medium">Privacy Policy</a>
              </label>
            </div>
            <button id="register-submit" type="submit" disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white font-bold rounded-xl text-base shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="30 60" /></svg>
                  Creating account...
                </span>
              ) : `Create ${role === "donor" ? "Donor" : "Receiver"} Account`}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-500">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
