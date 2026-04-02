import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import EmptyState from "../../components/EmptyState";
import ConfirmModal from "../../components/ConfirmModal";
import { FiSearch, FiUsers, FiUserCheck, FiUserX, FiTrash2 } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await axios.get(`${API}/api/admin/users?${params}`);
      setUsers(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter, statusFilter]);

  const handleSuspend = async (userId) => {
    try {
      const res = await axios.patch(`${API}/api/admin/users/${userId}/suspend`);
      toast.success(res.data.suspended ? "User suspended" : "User unsuspended");
      fetchUsers();
    } catch (err) { toast.error("Failed to update user"); }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await axios.delete(`${API}/api/admin/users/${deleteTarget}`);
      toast.success("User deleted.");
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) { toast.error("Failed to delete user"); }
    finally { setActionLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); fetchUsers(); };

  if (loading) {
    return <div className="flex justify-center py-40"><div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2"><FiUsers className="text-violet-500" /> User Management</h1>
        <p className="text-gray-500 text-sm mt-0.5">View and manage all platform users</p>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </div>
          <button type="submit" className="bg-violet-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-violet-600">Search</button>
        </form>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium">
          <option value="">All Roles</option>
          <option value="donor">Donors</option>
          <option value="receiver">Receivers</option>
          <option value="admin">Admins</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="text-sm text-gray-500 font-medium">{users.length} users found</div>

      {users.length === 0 ? (
        <EmptyState type="user" />
      ) : (
        <div className="space-y-3">
          {users.map((u, i) => (
            <motion.div key={u._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className={`bg-white rounded-2xl border shadow-sm p-5 hover:shadow-md transition-shadow ${u.suspended ? "border-red-200 bg-red-50/30" : "border-gray-100"}`}>
              <div className="flex items-center gap-4">
                <img src={u.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "U")}&background=7c3aed&color=fff`}
                  alt={u.name} className="w-12 h-12 rounded-xl border-2 border-gray-200 object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900">{u.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${u.role === "admin" ? "bg-violet-100 text-violet-700" : u.role === "donor" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>{u.role}</span>
                    {u.suspended && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Suspended</span>}
                  </div>
                  <p className="text-sm text-gray-500">{u.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Joined: {new Date(u.createdAt).toLocaleDateString()}{u.location ? ` | Location: ${u.location}` : ""}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {u.role !== "admin" && (
                    <>
                      <button onClick={() => handleSuspend(u._id)} title={u.suspended ? "Unsuspend" : "Suspend"}
                        className={`p-2.5 rounded-xl transition-colors ${u.suspended ? "bg-green-100 text-green-600 hover:bg-green-200" : "bg-amber-100 text-amber-600 hover:bg-amber-200"}`}>
                        {u.suspended ? <FiUserCheck className="w-4 h-4" /> : <FiUserX className="w-4 h-4" />}
                      </button>
                      <button onClick={() => setDeleteTarget(u._id)} title="Delete user"
                        className="p-2.5 rounded-xl bg-red-100 text-red-500 hover:bg-red-200 transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ConfirmModal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete User?" message="This will permanently remove this user and all their data. This action cannot be undone."
        confirmLabel="Yes, Delete" variant="danger" loading={actionLoading} />
    </div>
  );
};

export default UserManagement;
