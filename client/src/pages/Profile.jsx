import { useContext, useState } from "react";
import { AuthContext } from "../providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { FiLock, FiAlertTriangle, FiTrash2 } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Profile = () => {
  const { user, getAuthHeader, logOut } = useContext(AuthContext);
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [location, setLocation] = useState(user?.location || "");
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required");
    setSaving(true);
    try {
      await axios.patch(`${API}/api/auth/profile`, { name, phone, location }, { headers: getAuthHeader() });
      toast.success("Profile updated successfully!");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to update profile"); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return toast.error("All password fields are required");
    if (newPassword.length < 6) return toast.error("New password must be at least 6 characters");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match");
    setChangingPw(true);
    try {
      await axios.patch(`${API}/api/auth/password`, { currentPassword, newPassword }, { headers: getAuthHeader() });
      toast.success("Password changed successfully!");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to change password"); }
    finally { setChangingPw(false); }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${API}/api/auth/account`, { headers: getAuthHeader() });
      toast.success("Account deleted.");
      await logOut();
      navigate("/");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to delete account"); }
    finally { setDeleting(false); setShowDeleteModal(false); }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-1.5";

  return (
    <div className="space-y-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account information and security</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="flex items-center gap-5 mb-6">
          <img src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=059669&color=fff&size=128`}
            alt={user?.name} className="w-20 h-20 rounded-2xl border-4 border-emerald-100 object-cover shadow-md" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.name || "User"}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-semibold capitalize">{user?.role}</span>
          </div>
        </div>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div><label className={labelClass}>Full Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="John Doe" /></div>
          <div><label className={labelClass}>Email</label><input type="email" value={user?.email || ""} disabled className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-500 font-medium cursor-not-allowed" /></div>
          <div><label className={labelClass}>Phone</label><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="+1 (555) 123-4567" /></div>
          <div><label className={labelClass}>Pickup/Delivery Address</label><input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} placeholder="123 Main St, City" /></div>
          <button type="submit" disabled={saving}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? (<span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</span>) : "Save Changes"}
          </button>
        </form>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><FiLock className="w-5 h-5" /> Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div><label className={labelClass}>Current Password</label><input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} placeholder="--------" /></div>
          <div><label className={labelClass}>New Password</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} placeholder="--------" /></div>
          <div><label className={labelClass}>Confirm New Password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass} placeholder="--------" /></div>
          <button type="submit" disabled={changingPw} className="w-full py-3 bg-gray-800 text-white font-bold rounded-xl shadow-md hover:bg-gray-900 transition-all disabled:opacity-50">
            {changingPw ? "Changing..." : "Change Password"}
          </button>
        </form>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-red-600 mb-2 flex items-center gap-2"><FiAlertTriangle className="w-5 h-5" /> Danger Zone</h3>
        <p className="text-sm text-gray-500 mb-4">Once you delete your account, there is no going back. All your data will be permanently removed.</p>
        <button onClick={() => setShowDeleteModal(true)} className="px-6 py-2.5 bg-red-500 text-white font-bold text-sm rounded-xl hover:bg-red-600 shadow-md shadow-red-500/25 transition-all">
          Delete My Account
        </button>
      </motion.div>

      <AnimatePresence>
        {showDeleteModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowDeleteModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <FiTrash2 className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Delete Account?</h3>
                <p className="text-sm text-gray-500 mt-2">This action is permanent and cannot be undone. All your donations, requests, and profile data will be erased.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={handleDeleteAccount} disabled={deleting} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-50">
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
