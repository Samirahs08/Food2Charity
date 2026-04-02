import { useContext } from "react";
import { Routes as R, Route, Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../providers/AuthProvider";
import PrivateRoute from "./PrivateRoute";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ErrorBoundary from "../components/ErrorBoundary";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AvailableFoods from "../pages/AvailableFoods";
import FoodDetails from "../pages/FoodDetails";
import ManageMyFoods from "../pages/ManageMyFoods";
import MyFoodRequests from "../pages/MyFoodRequests";
import NotFound from "../pages/NotFound";
import Unauthorized from "../pages/Unauthorized";
import Profile from "../pages/Profile";

import DonorLayout from "../layout/DonorLayout";
import DonorDashboard from "../pages/donor/DonorDashboard";
import AddDonation from "../pages/donor/AddDonation";
import MyDonations from "../pages/donor/MyDonations";
import DonorAnalytics from "../pages/donor/DonorAnalytics";

import ReceiverLayout from "../layout/ReceiverLayout";
import ReceiverDashboard from "../pages/receiver/ReceiverDashboard";
import SmartMatch from "../pages/receiver/SmartMatch";
import BrowseFood from "../pages/receiver/BrowseFood";
import MyRequests from "../pages/receiver/MyRequests";

import AdminLayout from "../layout/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import UserManagement from "../pages/admin/UserManagement";
import DonationOversight from "../pages/admin/DonationOversight";
import DonationsReceivers from "../pages/admin/DonationsReceivers";
import PendingMatches from "../pages/admin/PendingMatches";
import AdminAnalytics from "../pages/admin/AdminAnalytics";

const PublicLayout = () => (
  <>
    <Navbar />
    <ErrorBoundary>
      <Outlet />
    </ErrorBoundary>
    <Footer />
  </>
);

const Routes = () => {
  const { loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <R>
      {/* Public Layout (with Navbar + Footer) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/available-foods" element={<AvailableFoods />} />
        <Route path="/food/:id" element={<FoodDetails />} />
        <Route path="/add-food" element={<PrivateRoute roles={["donor"]}><ManageMyFoods /></PrivateRoute>} />
        <Route path="/manage-foods" element={<PrivateRoute roles={["donor"]}><ManageMyFoods /></PrivateRoute>} />
        <Route path="/my-requests" element={<PrivateRoute roles={["receiver"]}><MyFoodRequests /></PrivateRoute>} />
      </Route>

      {/* Donor Dashboard (sidebar layout, no public Navbar) */}
      <Route path="/donor" element={<PrivateRoute roles={["donor"]}><DonorLayout /></PrivateRoute>}>
        <Route index element={<DonorDashboard />} />
        <Route path="add" element={<AddDonation />} />
        <Route path="donations" element={<MyDonations />} />
        <Route path="analytics" element={<DonorAnalytics />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Receiver Dashboard (sidebar layout) */}
      <Route path="/receiver" element={<PrivateRoute roles={["receiver"]}><ReceiverLayout /></PrivateRoute>}>
        <Route index element={<ReceiverDashboard />} />
        <Route path="smart-match" element={<SmartMatch />} />
        <Route path="browse" element={<BrowseFood />} />
        <Route path="requests" element={<MyRequests />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Admin Dashboard (sidebar layout) */}
      <Route path="/admin" element={<PrivateRoute roles={["admin"]}><AdminLayout /></PrivateRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="donations" element={<DonationOversight />} />
        <Route path="donations-receivers" element={<DonationsReceivers />} />
        <Route path="matches" element={<PendingMatches />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Utility pages */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </R>
  );
};

export default Routes;
